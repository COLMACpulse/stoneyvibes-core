# LIFTED STATES — OBSERVED ASSOCIATION AUTHORITY v1
New mathematical instrument, added to Personal Calibration (combined Directional Map / Calibration package v2). NOT a recovery or replacement of the unrecovered signed calibration aggregation. No modification of production site.

## Verified inputs and new scope
- One session is the observational unit. Input V1 journal has stash and sessions arrays; session.mood[] contains explicit mood tags and session.terpenes[KEY] contains recorded category. Stable session ID deduplicates by rejecting duplicate IDs, not merging them. The inherited adapter generates local row IDs for missing IDs with warnings. A repeated specimen remains multiple sessions; do not claim independent replicates.
- Historical keys MYRCENE, CARYOPHYLLENE, LIMONENE, PINENE, LINALOOL, TERPINOLENE verified in older core. HUMULENE available in this new tool only if the imported session contains the exact uppercase key and valid category (no production field inference).
- Exact mood tags after trimming and uppercasing. CALM is CALM only, not MELLOW; both can be selected. Multiple tags may coexist. One session counts only once per subgroup per terpene/level query. Untagged sessions excluded from both groups, counted separately.
- Category values NOT_PRESENT, BACKGROUND, NOTICEABLE, DOMINANT, with trim/case normalization. NOT_PRESENT is explicit recorded zero category (a valid nonmatch for DOMINANT). Blanks/null/absent are missing; unrecognized nonblank values are invalid. Both excluded from rates, reported separately. No interpolation.
- Scope current stash / all stash / full history and inclusive UTC day range follow companion adapter. No association gating by directional map minimum. Date-limited windows exclude undated records. Current scope means current inventory snapshot, not historical inventory.

## Conditional frequency
For a chosen mood tag T, terpene j and recorded category L:
  Group A: mood-tagged sessions carrying exactly T.
  Group B: other mood-tagged sessions without T (not proof of absence of the mood).
  A and B are disjoint. Let n_A,n_B be counts with valid explicit observations of j.
  k_A,k_B count category L among valid observations.
  p_A=k_A/n_A, p_B=k_B/n_B. No denominator -> null, not zero.
  Coverage = n_A / total_A, independently for B.
  Rate contrast = 100*(p_A-p_B) percentage points when both defined.
  Four-category counts sum exactly to each valid observation denominator.
Example (synthetic, not the user's measured results):
  13 CALM-tagged sessions, 11 with valid recorded MYRCENE, 8 DOMINANT, 2 missing.
  “In sessions tagged CALM with a recorded Myrcene observation, Myrcene was DOMINANT in 8 of 11 (72.7%, approximately 73%).”
  If comparison group has 2 of 6 DOMINANT, difference = 39.4 percentage points (72.7% vs 33.3%).
  Do not say '73% of all CALM sessions' because missing observations exist.
  This direction is P(recorded level | tag, recorded terpene), NOT P(tag | terpene level); do not reverse the claim.

## Binary association (descriptive phi)
2x2 table rows = with T and other tagged sessions, columns = category L and other explicit categories.
a=k_A, b=n_A-k_A, c=k_B, d=n_B-k_B.
phi = (a*d-b*c) / sqrt((a+b)(c+d)(a+c)(b+d)).
Undefined if any marginal is zero; return null. Phi is a descriptive co-occurrence coefficient for observed complete pairs, bounded [-1,1]. IT IS NOT the existing personal calibration coefficient, an inference of effects or strength, a measure of confidence, or proof of biological sensitivity. Do not repurpose it as a recommendation engine. No p-values, significance ranking or causality.

## Three-capability calibration atlas
EVIDENCE: evidence-volume bar relative to maximum observed count, independent of signed ruler; raw four-category counts, per-cohort coverage, missing/invalid counts, session-level drilldown (IDs, mood, category, dates), distinct linked specimen counts, unlinked count.
CALIBRATION: retain separately declared existing signed ruler; never populate it from phi or the conditional percentage. Display observed association as independently labelled new math.
EVOLUTION: group actual dated mood-tagged sessions into non-overlapping UTC calendar months, same cohort and level logic per month. Exclude undated from timeline while reporting count. Display n and k for every period; no smoothing, no forecast, no reconstructed missing periods. Export timestamped aggregate snapshot manually; no automatic persistence, no silent rewriting or deletion of earlier exported files. The raw session source remains unchanged. No claim history of declared signed coefficients.

## Production gate
Confirm actual live journal schema and key rules, compare imported fixture and live source, verify ID semantics, timestamps, source of observed presence, and cross-tab denominators. Never merge older signed calibration logic with new association math. User-controlled descriptive observation only; no inference of chemistry, efficacy, suitability or consumption plan. Observational associations may reflect recording/missingness, repeated specimens, context changes or selective logging, not causation. Avoid ranking patterns by claimed confidence; inspect denominator and evidence.
