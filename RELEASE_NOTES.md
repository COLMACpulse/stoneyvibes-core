# Lifted States v1.0 RC3 — Operator Experience
Baseline: RC2 full repository. No user records bundled.

## Changes
- Navigation resets section scroll for primary tabs, opens ancestor disclosure panels for instrument shortcuts, tracks accessible current tab, and attempts to retain tab position on resize.
- Voice capture visual emphasis, larger touch targets, responsive spacing, clear destructive action labels.
- Save blocks while either recorder is active or paused; save button locked during operation; transcript stopped after persistence. Save errors instruct operator to inspect history before retrying.
- Import rejects unknown versions and duplicate nonempty IDs; displays incoming record counts before replacement; disables file input during import; warns of partial replacement on failure. Wipe requires typing WIPE; clear sessions and wipe blocked during active recording. Import is still not atomic and concurrent operations across tabs are not prevented.
- Full backup download anchor attached to document for compatibility. Existing V1/V2 formats and engines retained.

## Verification
Run python qa/check.py with Node. Static syntax, IDs, navigation target existence, isolated allocation, audio decoding, edible normalization, recording guard and backup identity fixtures. Headless browser attempt did not produce a usable DOM within the test window. No live visual, physical device, microphone or storage roundtrip certification. No commercial activation.

## Operator acceptance (disposable browser profile)
1. Open on staging HTTPS origin; check home, all tabs and shortcuts at phone and desktop widths; rotate device.
2. Add specimen and photo; open detail and return. Save typed session; check history and reload.
3. Record both audio lanes; verify save is blocked while recording/paused; stop, save and play both recordings.
4. Check edible timestamps, ASK and patterns with synthetic records; verify existing blend display.
5. Export V1 and V2; restore into clean profile; compare records, photos and audio. Cancel import and wipe; verify records remain. Test duplicate IDs and unsupported version rejection.
6. Test destructive actions only on disposable records. Keep RC2 and original backup. Do not change domain until migration passes.

## RC4 — Visual reconciliation
- Local illustrated mountain and pine forest sunset artwork replaces simpler vector landscape.
- Darker palette, refined home action rows, two-line icon navigation, section banners, consistent panels, recording controls, edible timer, journal and pattern styling.
- Existing five-page architecture and six home shortcuts retained. No new analytics or fabricated records. Artwork is an approximation of the approved render, not pixel-identical.
- All application scripts unchanged versus RC3; static and isolated regression tests pass (see qa/results.txt).
- Browser navigation blocked by administrator; no actual screenshot or live visual certification. Physical devices, microphone, restore, commerce and atomic import remain outstanding.
- Deployment: extract repository at root, keep RC3 rollback. Test at existing origin before domain migration.

## RC5 — Instrument mastery (first pass)
- Prevent overlapping microphone requests and block session save/import/wipe during permission acquisition and asynchronous recorder finalization. Remove optimistic timeout-based ready status. Two recording lanes remain available sequentially.
- Protect active edible timeline from repeated start and milestone overwrite; confirm discard of active unsaved timeline. Existing timestamp and dose fields retained.
- Refine consumption panel, ASK prompt layout, blend panel, timer typography, journal readability and disclosure styling. No new analytics, commercial integration or storage schema changes.
- Existing isolated regression suite passes, including updated recording guard fixtures. No browser DOM obtained during Chromium attempt; physical microphone, timer interaction, actual backup restore, full ASK/fingerprint and visual certification remain open. Import is still not atomic. No populated user export supplied.
- Operator checks: deny microphone permission and retry; stop recording and immediately attempt save/start; verify both audio lanes sequentially; start edible timeline twice, mark each milestone twice, cancel discard, then save; verify history and reload. Review all existing RC4 acceptance checks on disposable data.
