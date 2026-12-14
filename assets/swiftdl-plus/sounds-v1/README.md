# SWIFTDL-PLUS-NOTIFICATION-SOUNDS-v1

Bundle B for SwiftDL+ Phase 9.2.

Contains `manifest.md` and five original synthesized notification sounds in `sounds/`. All WAV files are uncompressed 48 kHz, mono, signed 16-bit PCM. Validate the manifest against the actual file headers and measured samples before integrating. Do not convert these assets to lossy audio.

## Integration contract check
The manifest uses semantic event keys `download_started`, `download_paused`, `download_resumed`, `download_completed`, and `download_failed`. Before wiring playback, compare these keys to the exact identifiers required by `NOTIFICATIONS-SPEC.md` and the current sound-event contract/tests. If the repository uses different enum/string identifiers, update the manifest mapping and implementation mapping to the repository's exact identifiers; do not rename or substitute the supplied WAV files.
