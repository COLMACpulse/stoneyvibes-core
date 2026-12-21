# Verify the round-trip against your real backups

Durable procedure. Produces a certification artifact you can commit.

## Why

The in-page pair check committed as `certifications/ROUNDTRIP_V1_LIVE_PAIR_CHECK.json`
uses a synthetic fixture. To certify against real records, use the standalone
EXPORT_PAIR_CHECK.html tool from the Round-Trip Certification Gauntlet.

## Prerequisites

- A device with the live LIFTED STATES build at `cfa3d99` or later deployed
- `EXPORT_PAIR_CHECK.html` from the CHEEBS Round-Trip Certification Gauntlet
- Your real stash + sessions (no edits during the test window)

## Procedure

1. Open the live app on your Mac/desktop. Sign past the age gate.
2. Click **Backup V1** and save the downloaded JSON somewhere you'll remember.
3. Immediately click **Backup V2** and save it too. Do NOT edit any records
   between the two exports.
4. Open `EXPORT_PAIR_CHECK.html` in any desktop browser.
5. Drop the V1 JSON into the First Backup slot. Drop the V2 JSON into the
   Second Backup slot.
6. Click **Compare**.

## Pass criteria

Expected verdict: **PASS · Context matches**

Expected numbers:
- Session context field differences: 0 of N × 8
- Edible context field differences: 0 of M × 3
- Selected observation field differences: 0
- Shared session IDs: equal to the lower of V1 and V2 session counts
- Sessions in only one format: 0

## If PASS

1. Click **Save aggregate report**. The file downloads as
   `LIFTED_STATES_EXPORT_PAIR_AGGREGATES.json`.
2. Rename it to `ROUNDTRIP_REAL_YYYYMMDD.json`.
3. Commit it to `certifications/` in the repo.

## If HOLD or DIFFERENCE_FOUND

1. Do NOT silently repair. The audit exists to identify, not conceal.
2. Capture the aggregate report regardless.
3. Open an issue against the repo describing what differed.
4. The pair check output will tell you which field(s) and how many records
   differed — that's your starting point for investigation.

## Privacy

The pair check runs entirely in browser memory. No upload. No persistence.
Original record IDs, labels, mood values, photos, audio and transcripts
never appear in the aggregate output. The saved JSON contains only field
counts and category sums — safe to commit publicly.
