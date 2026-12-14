# SwiftDL+ Notification Sounds — Bundle B v1

## Purpose
Original, short notification cues for SwiftDL+. The five sounds were designed specifically for this project using additive synthesis and shaped amplitude envelopes. They are not copied from macOS/Apple or another notification library.

## Technical format
- Container: WAV (RIFF)
- Encoding: uncompressed linear PCM, signed 16-bit
- Sample rate: 48,000 Hz
- Channels: mono (1)
- No lossy encoding
- Natural shaped attack/release; no intentional leading or trailing silence
- Measured final PCM peaks are below -3 dBFS.

## Event mapping

| Event ID | File | Character |
|---|---|---|
| `download_started` | `sounds/download-started.wav` | Very quiet, rounded upward cue; intentionally the softest event. |
| `download_paused` | `sounds/download-paused.wav` | Muted, warm descending interval; short and unobtrusive. |
| `download_resumed` | `sounds/download-resumed.wav` | Gentle rising two-note cue, more perceptible than started. |
| `download_completed` | `sounds/download-completed.wav` | Pleasant two-note confirmation with restrained bell-like partials. |
| `download_failed` | `sounds/download-failed.wav` | Low descending warning interval; distinctive without a harsh buzzer. |

## Measured file properties

| File | Duration (s) | Sample rate | Bit depth | Channels | Peak (dBFS) | RMS (dBFS) |
|---|---:|---:|---:|---:|---:|---:|
| `download-started.wav` | 0.275 | 48,000 Hz | 16-bit PCM | Mono (1) | -4.00 | -11.70 |
| `download-paused.wav` | 0.315 | 48,000 Hz | 16-bit PCM | Mono (1) | -4.00 | -11.40 |
| `download-resumed.wav` | 0.325 | 48,000 Hz | 16-bit PCM | Mono (1) | -4.00 | -11.35 |
| `download-completed.wav` | 0.525 | 48,000 Hz | 16-bit PCM | Mono (1) | -4.00 | -10.94 |
| `download-failed.wav` | 0.465 | 48,000 Hz | 16-bit PCM | Mono (1) | -4.00 | -11.50 |

## Playback guidance
- Completed is a concise, pleasant two-note confirmation.
- Failed is a lower descending warning, not an alarm or buzzer.
- Paused is a short muted descending cue.
- Resumed is gently rising and clearly distinguishable from Started.
- Started is intentionally quiet.
- Respect the application master sound toggle, OS mute behavior and any existing audio-focus policy.
- Emit sounds on genuine state transitions only; do not replay due to repeated polling or duplicate state snapshots.
- Do not runtime-normalize individual files in a way that erases their intended loudness hierarchy.

## Licensing and provenance
These are original synthesized sound effects created for SwiftDL+. No third-party audio samples, musical recordings, or copied operating-system notification sounds are included.

## Integration identifier note
The semantic event keys listed above are descriptive mapping keys. During Session 9.2, reconcile them against the exact event IDs in `NOTIFICATIONS-SPEC.md` and the repository's §16 sound contract. If the code uses a different canonical spelling, adjust the manifest/event mapping to match the repository exactly. Keep the five WAV filenames unchanged.
