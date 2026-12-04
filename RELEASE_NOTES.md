# Lifted States v1.0 RC2 — Visual & Functional Gauntlet
Baseline: supplied RC1 repository. Full replacement archive, no real user records bundled.

## Changes
- Stash list first, existing add form collapsible; section artwork, colored controls, responsive page sizing and home navigation.
- Optional audio for session saves (confirmation); active recording must stop first.
- V1 import preserves consumption mode and vape fields; edible records normalized.
- V2 full JSON backup encodes both audio blobs, includes existing photos and metadata; existing V1 export remains available. Import replaces records, not merges. Back up before import; replacement is not atomic across localStorage and IndexedDB. Large audio archives may exceed device memory or storage. No automatic migration across domains.
- Blend pair percentage denominator matches rounded allocated total; existing ranking logic otherwise unchanged.
- Privacy wording acknowledges browser speech recognition may use remote services.

## Verification
Run `python qa/check.py` with Node installed. Static HTML IDs, home targets, JS syntax, 4,995 isolated allocation cases, audio decoding and one synthetic edible normalization fixture passed. Chromium navigation blocked by administrator on file and localhost; no live UI, recording, storage roundtrip, or physical device certification. Visual changes are source-level, not screenshot verified. Full backup is new and unverified end-to-end. No payment integration or pricing changes.

## Operator acceptance
Use a separate test browser profile and preferably a staging origin. Verify home and all tabs at phone and desktop widths; add specimen with photo; save typed-only session; record and play both audio lanes; test edible timestamps; export V1 and V2; import V2 into clean test profile and compare records and audio; check ASK, patterns and blend display; reload; test wipe only on disposable data. Keep RC1 and original export. Deploy contents to existing GitHub repository only after acceptance. Do not migrate domain until backup/restore passes.
