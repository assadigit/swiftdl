//! Watches how fast each connection is and replaces the ones that crawl.
//!
//! Connections to the same server for the same file can differ a thousandfold:
//! each takes its own path through the network, and one on a lossy path stays
//! slow for as long as it lives. A new connection usually gets a better path.
//! A browser has a single connection and has to live with the one it got.

use crate::segment::Segment;
use std::collections::{HashMap, VecDeque};
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::{Arc, Mutex, OnceLock};
use std::time::{Duration, Instant};
use tokio_util::sync::CancellationToken;

/// Speeds are measured over this much time.
const WINDOW: Duration = Duration::from_secs(3);
/// A connection gets this long after its first data before it can be called
/// slow. Doubles each time the same worker replaces one, so a server that is
/// simply uneven is not pestered with new connections.
const PATIENCE: Duration = Duration::from_secs(2);
/// The same for one that has sent nothing yet; far servers need a while.
const PATIENCE_SILENT: Duration = Duration::from_secs(5);
const MAX_DOUBLINGS: u32 = 5;
/// Slow means under this part of the average connection.
const SLOW: f64 = 0.15;
/// A last piece that would take longer than `TAIL` gets a second connection,
/// once the first has had `TAIL_GRACE` to show its speed.
const TAIL: Duration = Duration::from_millis(500);
const TAIL_GRACE: Duration = Duration::from_secs(1);

/// One connection, from asking for its range until it hangs up.
pub struct Conn {
    pub segment: Arc<Segment>,
    worker: usize,
    opened: Instant,
    received: AtomicU64,
    first_data: OnceLock<Instant>,
    samples: Mutex<VecDeque<(Instant, u64)>>,
    replace: CancellationToken,
}

impl Conn {
    pub fn add(&self, bytes: usize) {
        self.first_data.get_or_init(Instant::now);
        self.received.fetch_add(bytes as u64, Ordering::Relaxed);
    }

    pub fn received(&self) -> u64 {
        self.received.load(Ordering::Relaxed)
    }

    /// Resolves when this connection should make way for a new one.
    pub async fn replaced(&self) {
        self.replace.cancelled().await;
    }

    /// Bytes per second over the last few seconds.
    fn speed(&self, now: Instant) -> f64 {
        let (since, before) = self.samples.lock().unwrap().front().copied().unwrap_or((self.opened, 0));
        (self.received() - before) as f64 / now.duration_since(since).as_secs_f64().max(0.001)
    }

    fn sample(&self, now: Instant) {
        let mut s = self.samples.lock().unwrap();
        s.push_back((now, self.received()));
        while s.len() > 1 && now.duration_since(s[1].0) >= WINDOW {
            s.pop_front();
        }
    }
}

#[derive(Default)]
pub struct Pace {
    conns: Mutex<Vec<Arc<Conn>>>,
    /// How many times each worker has replaced its connection.
    replaced: Mutex<HashMap<usize, u32>>,
}

impl Pace {
    pub fn open(&self, worker: usize, segment: Arc<Segment>) -> Arc<Conn> {
        let now = Instant::now();
        let conn = Arc::new(Conn {
            segment,
            worker,
            opened: now,
            received: AtomicU64::new(0),
            first_data: OnceLock::new(),
            samples: Mutex::new(VecDeque::from([(now, 0)])),
            replace: CancellationToken::new(),
        });
        self.conns.lock().unwrap().push(conn.clone());
        conn
    }

    pub fn close(&self, conn: &Arc<Conn>) {
        self.conns.lock().unwrap().retain(|c| !Arc::ptr_eq(c, conn));
    }

    /// Call a few times a second. Measures every connection and, when
    /// `replace` is on, drops the ones that crawl.
    pub fn tick(&self, replace: bool) {
        let now = Instant::now();
        let conns = self.conns.lock().unwrap();
        for c in conns.iter() {
            c.sample(now);
        }
        if !replace {
            return;
        }
        let mut replaced = self.replaced.lock().unwrap();
        let seen: Vec<_> = conns
            .iter()
            .map(|c| {
                let (since, patience) = c.first_data.get().map_or((c.opened, PATIENCE_SILENT), |t| (*t, PATIENCE));
                let times = 2u32.pow(replaced.get(&c.worker).copied().unwrap_or(0).min(MAX_DOUBLINGS));
                (c.speed(now), now.duration_since(since) >= patience * times)
            })
            .collect();
        for i in crawling(&seen) {
            conns[i].replace.cancel();
            *replaced.entry(conns[i].worker).or_default() += 1;
        }
    }

    /// Whether a segment too small to split would still take a while.
    pub fn needs_help(&self, segment: &Arc<Segment>) -> bool {
        let now = Instant::now();
        let conns = self.conns.lock().unwrap();
        let on_it: Vec<_> = conns.iter().filter(|c| Arc::ptr_eq(&c.segment, segment)).collect();
        // Two at a time, and each gets a moment to show its speed.
        if on_it.len() > 1 || on_it.iter().any(|c| now.duration_since(c.opened) < TAIL_GRACE) {
            return false;
        }
        let speed: f64 = on_it.iter().map(|c| c.speed(now)).sum();
        segment.remaining() as f64 > speed * TAIL.as_secs_f64()
    }
}

/// Picks the connections to replace from `(speed, old enough)` of each.
fn crawling(conns: &[(f64, bool)]) -> Vec<usize> {
    let average = conns.iter().map(|c| c.0).sum::<f64>() / conns.len().max(1) as f64;
    conns.iter().enumerate().filter(|(_, (speed, old))| *old && *speed < average * SLOW).map(|(i, _)| i).collect()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_crawling_connections_are_replaced() {
        // Measured on a Linux mirror, MB/s.
        let real = [9.97, 0.03, 0.05, 9.15, 4.77, 8.13, 12.35, 0.02].map(|s| (s, true));
        assert_eq!(crawling(&real), [1, 2, 7]);
        // Ordinary differences are left alone.
        assert!(crawling(&[8.6, 2.7, 2.8, 3.0, 3.9, 2.5, 2.5, 0.8].map(|s| (s, true))).is_empty());
        // So is a new one, a lone one, and a download where nothing arrives.
        assert!(crawling(&[(9.0, true), (0.0, false)]).is_empty());
        assert!(crawling(&[(0.01, true)]).is_empty());
        assert!(crawling(&[(0.0, true), (0.0, true)]).is_empty());
        assert!(crawling(&[]).is_empty());
    }

    #[test]
    fn a_piece_nobody_works_on_needs_help() {
        let pace = Pace::default();
        let seg = Arc::new(Segment::new(0, 100));
        assert!(pace.needs_help(&seg));
        let conn = pace.open(0, seg.clone());
        assert!(!pace.needs_help(&seg), "a new connection gets a moment first");
        pace.close(&conn);
        assert!(pace.needs_help(&seg));
    }
}
