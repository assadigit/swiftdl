//! Session 5 (queue-control pack, QUEUE-STATE-AND-POWER-ACTION-MODEL §8
//! "Platform safety"): the power boundary. One injectable adapter with
//! typed actions and fixed argument lists — nothing a user typed is ever
//! interpolated into a command line, and no test can power off the
//! machine it runs on: the unit tests ride `FakePower`, which records
//! every ask and powers nothing. `OsPower` is the real adapter and keeps
//! exactly the platform commands the old `power()` ran (audit §2.2), now
//! surfaced as `Result`s so a refusal or a missing binary is reported
//! instead of only logged: an OS failure leaves downloads safely paused
//! and shows an actionable error (model doc §8.10).

use std::sync::Mutex;

/// A typed power action. Each action maps to one fixed platform command;
/// there is no string form to build, so no user data can reach a shell.
#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum PowerAction {
    /// Suspend the machine.
    Sleep,
    /// Power the machine off.
    Shutdown,
}

impl PowerAction {
    /// The honest word for logs and error surfaces.
    pub fn word(&self) -> &'static str {
        match self {
            PowerAction::Sleep => "sleep",
            PowerAction::Shutdown => "shut down",
        }
    }
}

/// The power boundary every power path in the manager goes through.
pub trait PowerAdapter: Send + Sync {
    /// Suspend the machine. `Err` means the OS refused or the helper was
    /// missing — the caller keeps every download safely paused and
    /// reports the error; nothing is retried on its own.
    fn sleep(&self) -> Result<(), String>;
    /// Power the machine off. The Windows arm keeps its own 60-second OS
    /// grace (`shutdown /a` cancels it) — the app's countdown is the
    /// primary, cancellable surface and this is the last, typed word.
    fn shutdown(&self) -> Result<(), String>;

    /// One entry point so call sites stay uniform: run `action`.
    fn invoke(&self, action: PowerAction) -> Result<(), String> {
        match action {
            PowerAction::Sleep => self.sleep(),
            PowerAction::Shutdown => self.shutdown(),
        }
    }
}

/// The real adapter: the exact per-platform commands `power()` always
/// ran, unchanged in program and arguments, now waiting on the helper's
/// exit so a refusal is a real `Err` instead of a silent spawn.
pub struct OsPower;

impl OsPower {
    /// Run one fixed-argument command and report its exit honestly.
    fn run(mut cmd: std::process::Command) -> Result<(), String> {
        #[cfg(windows)]
        {
            use std::os::windows::process::CommandExt;
            cmd.creation_flags(0x0800_0000); // no console window, as before
        }
        match cmd.status() {
            Ok(status) if status.success() => Ok(()),
            Ok(status) => Err(format!("the system {} (exit {:?})", if status.code().is_some() { "refused the request" } else { "was interrupted" }, status.code())),
            Err(e) => Err(e.to_string()),
        }
    }
}

impl PowerAdapter for OsPower {
    fn sleep(&self) -> Result<(), String> {
        #[cfg(windows)]
        {
            let mut c = std::process::Command::new("rundll32.exe");
            c.args(["powrprof.dll,SetSuspendState", "0,1,0"]);
            Self::run(c)
        }
        #[cfg(target_os = "macos")]
        {
            let mut c = std::process::Command::new("pmset");
            c.arg("sleepnow");
            Self::run(c)
        }
        #[cfg(all(unix, not(target_os = "macos")))]
        {
            let mut c = std::process::Command::new("systemctl");
            c.arg("suspend");
            Self::run(c)
        }
    }

    fn shutdown(&self) -> Result<(), String> {
        #[cfg(windows)]
        {
            let mut c = std::process::Command::new("shutdown");
            c.args(["/s", "/t", "60"]);
            Self::run(c)
        }
        #[cfg(target_os = "macos")]
        {
            let mut c = std::process::Command::new("osascript");
            c.args(["-e", "tell app \"System Events\" to shut down"]);
            Self::run(c)
        }
        #[cfg(all(unix, not(target_os = "macos")))]
        {
            let mut c = std::process::Command::new("systemctl");
            c.arg("poweroff");
            Self::run(c)
        }
    }
}

/// The test adapter: records every ask in order and powers nothing.
/// `answer` decides what each ask reports, so failure paths are tested
/// without any real power action ever running.
#[derive(Default)]
pub struct FakePower {
    pub asks: Mutex<Vec<PowerAction>>,
    /// When set, every ask fails with this message (an OS refusal).
    pub answer: Option<String>,
}

impl FakePower {
    /// An adapter whose every ask succeeds.
    pub fn ok() -> Self {
        Self::default()
    }

    /// An adapter whose every ask is refused with `reason` — the
    /// "OS power call failure" path.
    pub fn refusing(reason: &str) -> Self {
        Self { asks: Mutex::new(vec![]), answer: Some(reason.to_string()) }
    }
}

impl PowerAdapter for FakePower {
    fn sleep(&self) -> Result<(), String> {
        self.asks.lock().unwrap().push(PowerAction::Sleep);
        self.answer.clone().map_or(Ok(()), Err)
    }

    fn shutdown(&self) -> Result<(), String> {
        self.asks.lock().unwrap().push(PowerAction::Shutdown);
        self.answer.clone().map_or(Ok(()), Err)
    }
}

impl FakePower {
    /// Every ask so far, in order.
    pub fn asked(&self) -> Vec<PowerAction> {
        self.asks.lock().unwrap().clone()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_fake_records_asks_and_powers_nothing() {
        let power = FakePower::ok();
        assert_eq!(power.invoke(PowerAction::Shutdown), Ok(()));
        assert_eq!(power.invoke(PowerAction::Sleep), Ok(()));
        // Exactly one typed ask each, in order — and nothing else exists
        // to run: the fake is the whole adapter.
        assert_eq!(power.asked(), vec![PowerAction::Shutdown, PowerAction::Sleep]);
    }

    #[test]
    fn the_fake_reports_a_refusal_without_powering() {
        let power = FakePower::refusing("not authorized");
        assert_eq!(power.invoke(PowerAction::Shutdown), Err("not authorized".into()));
        // The refusal was still recorded — the ask happened, the machine
        // did nothing.
        assert_eq!(power.asked(), vec![PowerAction::Shutdown]);
    }

    #[test]
    fn the_typed_actions_carry_no_string_to_build() {
        // The action is an enum: there is no command string a caller
        // could interpolate user data into. The trait method takes the
        // typed action, and the real adapter's argument lists are fixed
        // literals in OsPower — pinned by the §21 source contract.
        let action = PowerAction::Shutdown;
        assert_eq!(action.word(), "shut down");
        assert_eq!(PowerAction::Sleep.word(), "sleep");
    }
}
