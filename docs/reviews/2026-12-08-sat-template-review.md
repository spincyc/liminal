# SAT Math and SAT Reading and Writing independent blind review, 2026-12-08

- **Reviewer:** `sat-blind-reviewer-2026-12-08`, an independent agent distinct from the author. It did not author or edit any template source file.
- **Author under review:** `wave2-sa3-author` (changes across 17 SAT family files under `src/lib/families/sat/`, tracked against `HEAD`).
- **Scope:** All **244** active templates requiring review after the Wave 2-SA3 edits (263 initial `tools/check-template-reviews.js` problem lines, representing 10 missing new templates and 234 stale existing templates, of which 19 extra problem lines were key/scene mismatches on modified templates):
  - **10 newly added templates** (8 SAT Math, 2 SAT Reading and Writing);
  - **23 directly modified templates** (5 SAT Math, 18 SAT Reading and Writing);
  - **211 conservative-fingerprint sibling templates** sharing modified family files (92 SAT Math, 119 SAT Reading and Writing), classified mechanically against `HEAD` into:
    - **4 behaviorally changed siblings** (2 SAT Math regressed by shared-helper name collisions; 2 SAT Reading and Writing benign meta-framing cleanups);
    - **207 behaviorally identical siblings** (90 SAT Math, 117 SAT Reading and Writing; 0 differences across all existing reviewed seeds plus 200 additional seeds each).
- **Untouched already-current templates:** **147** templates in unmodified files were left untouched in `content/template-reviews.json` (total active corpus: **391** templates).

> **Honest limits:** This is a **sampled independent agent review**. It is **not** human editorial approval, **not** an empirical measurement of student difficulty, and **not** a guarantee that unsampled seeds or rare generator branches are defect-free. Passing `tools/check-template-reviews.js` binds sampled editorial records to source fingerprints; it does not semantically prove prose quality or difficulty calibration.

## Outcome

| Category | In scope | Accepted | Rejected (withheld / left stale) | Blind solves | Blind-key agreement |
| --- | ---: | ---: | ---: | ---: | ---: |
| Directly added templates | 10 | 8 | **2** | 30 (10 × 3) | 30/30 |
| Directly modified templates | 23 | 23 | 0 | 69 (23 × 3) | 69/69 |
| Behaviorally changed siblings | 4 | 2 | **2** | 12 (4 × 3) | 12/12 |
| Spot-checked unchanged siblings | 14 | 14 | 0 | 42 (14 × 3) | 42/42 |
| Carried-forward unchanged siblings | 193 | 193 | 0 | — (prior samples verified identical to `HEAD`) | — |
| **Total reviewed (Wave 2-SA3 scope)** | **244** | **240** | **4** | **153** | **153/153** |

- **Accepted records in `content/template-reviews.json`:** **387 / 391** active templates (147 untouched + 240 accepted here).
- **Rejected templates blocking full admission (4):**
  1. `sat-math/volume-to-dimension` (unlisted regressed sibling — left stale)
  2. `sat-math/volume-unit-conversion` (unlisted regressed sibling — left stale)
  3. `sat-math/triangle-congruence-sufficient` (new template — withheld)
  4. `sat-math/composite-cutout-surface-area` (new template — withheld)

All 4 rejections reflect concrete, reproducible defects caught during blind solving and sibling equivalence testing; they were deliberately withheld from `"accepted"` status rather than masked.

## Method

1. **Blind packet generation (33 directly added/modified templates = 99 items).**
   - Instantiated 3 distinct seeds per template (`rv1208-math.<id>.<n>` / `rv1208-rw.<id>.<n>`) into `.scratch/review-sat-templates-blind/blind-33.json`, stripping `correctAnswer`, `explanation`, `solutionSteps`, `distractorRationales`, `hint`, `trap`, `difficulty`, and `rubric`.
   - Enforced 3 distinct displayed items per template, 3 distinct reading scenes for every Reading and Writing template, and distinct surface forms/response types for Math where present.
2. **Genuine blind solve (99 direct items) locked before inspecting keys or diffs.**
   - Solved all 99 displayed questions (39 Math, 60 RW) from displayed stimuli, SVG/alt figures, stems, and choices alone.
   - Locked answers into `.scratch/review-sat-templates-blind/my-answers-33.json` (SHA-256 `6db27ad0f8bb4e8bc35d4e71886fc8fd20a62afd76bf2ce34a7fe155fbd42969`) before reading any key, explanation, or `git diff`.
   - Raised blind flags on `triangle-congruence-sufficient` (dual-valid SSA distractor on seeds `.0` and `.2`) and `composite-cutout-surface-area` (comma formatting tell on seed `.2`) prior to viewing keys.
3. **Behavioral equivalence audit of all 211 conservative-fingerprint siblings against `HEAD`.**
   - Extracted `HEAD`'s `src/lib/families/` via `git archive HEAD` and compared every non-direct stale template against current source across all existing reviewed seeds plus 100 integer seeds and 100 runtime-shaped seeds (`reviewed + 200` draws per template) over displayed fields, keys, teaching text, and metadata (`difficulty`, `domain`, `skill`, `subskill`, `title`, `recognize`, `rubric`, `tricks`).
   - Confirmed **207 / 211** siblings (90 SAT Math, 117 SAT RW) had **0 differences** on every field across all tested seeds.
   - Discovered **4 / 211** siblings whose displayed output actually changed (`volume-to-dimension`, `volume-unit-conversion`, `central-idea-author-qualifies-source`, `tsp-function-prediction`).
4. **Blind solve of all 4 changed siblings + 14 spot-check unchanged siblings (54 items).**
   - Still before viewing any keys or `git diff`, generated 3 blind seeds each for all 4 changed siblings (preferring seeds whose displayed output changed vs `HEAD`) and 14 unchanged siblings spanning all modified Math and RW files.
   - Solved all 54 items blind and locked `.scratch/review-sat-templates-blind/my-answers-siblings.json` (SHA-256 `9c234891a474603f3b0536a197d77342d75ccb62993e0266d112cd5e31100ed3`).
   - Immediately caught the corrupted SVG labels, `alt="r"`, and answer leaks on `volume-to-dimension` and `volume-unit-conversion` during blind reading.
5. **Post-blind scoring, diff audit, 600-draw defect scans, and explanation/tier/figure review.**
   - Scored all 153 locked blind answers against rebuilt keys: **99/99** direct + **54/54** sibling = **153/153** agreement with intended keys.
   - Inspected `git diff HEAD -- src/lib/families/sat/`, full explanations, steps, distractor rationales, hints, traps, rubrics, and SVG geometry across all 33 directly changed/added templates and 4 changed siblings.
   - Ran 600-draw programmatic scans across all 37 templates (checking SSA longer-side validity, numeric comma consistency, SVG/alt integrity, text slips, brute-force `k = 1..1000` verification on `system-parametric-integer-solution`, and all 24 distinct scenes of the 2 new RW graph templates).

---

## Rejections (4 blocking defects)

### 1. `sat-math/volume-to-dimension` (Medium, v5 — unlisted regressed sibling)

- **Location:** `src/lib/families/sat/math/geometry-and-trigonometry/area-and-volume.js`
- **Root cause:** Adding `prism-cylinder-surface-area` introduced a second `function cylinderFigure(r, h, shortUnit, alt)` declaration at line 2729 inside the same IIFE scope as the existing `function cylinderFigure(r, h, heightText, radiusText, alt)` at line 101. JavaScript function hoisting silently overwrote the original helper.
- **Extent:** **232 / 600 draws (38.7%)** — every cylinder draw of `volume-to-dimension`.
- **Concrete evidence:**
  - `rv1208-sib-m.volume-to-dimension.3`: `figure.alt` is literally `"r"`; SVG text labels render as `["12 4", "4 4"]` (printing the hidden radius `12` beside height `4`).
  - `rv1208-sib-m.volume-to-dimension.5`: stem asks *"What is the radius, in meters, of the cylinder?"* (key = `5`), while `figure.alt` is `"r"` and the SVG **directly leaks the answer (`r = 5`, `h = 15`)** via garbled labels `["5 h", "15 h"]`!
  - Gate seed `"4"`: `HEAD` had `alt = "A right circular cylinder with height labeled 9 and a radius r drawn on its top base. The figure is drawn to scale."` and SVG text `["9"]`; current source emits `alt = "r"` and SVG texts `["6 9", "9 9"]`.
- **Required fix:** Rename the new helper at `area-and-volume.js:2729` (e.g. `saCylinderFigure`) and update its call at line 2846 so the original `cylinderFigure` at line 101 is restored untouched.

### 2. `sat-math/volume-unit-conversion` (Medium, v5 — unlisted regressed sibling)

- **Location:** `src/lib/families/sat/math/geometry-and-trigonometry/area-and-volume.js`
- **Root cause:** Same hoisting collision: a second `function prismFigure(l, w, h, shortUnit, alt)` at line 2701 silently overwrote `function prismFigure(l, w, h, texts, alt)` at line 1293. When `volume-unit-conversion` passes the array `texts` (e.g. `["3 m", "30 cm", "45 cm"]`) as the 4th argument, it is interpolated into every dimension label as `${l} ${shortUnit}`.
- **Extent:** **316 / 600 draws (52.7%)** — every draw of `volume-unit-conversion` that includes a figure.
- **Concrete evidence:**
  - `rv1208-sib-m.volume-unit-conversion.0`: SVG texts render as `["18 18 ft,9 ft,3 ft", "9 18 ft,9 ft,3 ft", "3 18 ft,9 ft,3 ft"]`.
  - Gate seed `"0"`: `HEAD` rendered `["3 m", "30 cm", "45 cm"]`; current source renders `["300 3 m,30 cm,45 cm", "30 3 m,30 cm,45 cm", "45 3 m,30 cm,45 cm"]`.
- **Required fix:** Rename the new helper at `area-and-volume.js:2701` (e.g. `saPrismFigure`) and update its call at line 2792 so the original `prismFigure` at line 1293 is restored untouched.

### 3. `sat-math/triangle-congruence-sufficient` (Medium, v1 — newly added)

- **Location:** `src/lib/families/sat/math/geometry-and-trigonometry/lines-angles-and-triangles.js`
- **Root cause (mathematical ambiguity / dual-valid distractor):** The template specifies concrete unequal side lengths `a` and `b` for two pairs of corresponding sides (`PQ = ST = a`, `QR = TU = b`) and offers SSA angle equalities (`∠P = ∠S` or `∠R = ∠U`) as distractors, claiming in the explanation and rationales that *"SSA is ambiguous"* / *"two different triangles can share PQ = ST, QR = TU, and ∠P = ∠S without being congruent."*
- **Why this is mathematically false when the angle is opposite the longer side (SsA theorem):** Given two sides `s_opp` (opposite the given angle `θ`) and `s_adj` (adjacent to `θ`), the Law of Cosines yields `x² − (2 s_adj cos θ)x + (s_adj² − s_opp²) = 0` for the third side `x`. Whenever **`s_opp ≥ s_adj`**, the constant term is `≤ 0`, so there is a **unique positive root** `x` for every `0° < θ < 180°` (equivalently, `∠opp(s_adj)` must be acute because `s_adj ≤ s_opp`). Therefore, the two triangles are **mathematically guaranteed to be congruent** — there is no ambiguous case, and the question has **two mathematically valid answers**!
- **Extent:** **264 / 600 draws (44.0%)** offer an SSA distractor opposite the longer of the two given sides.
- **Concrete evidence:**
  - `rv1208-math.triangle-congruence-sufficient.0`: `PQ = ST = 15`, `QR = TU = 9`. Key is `PR = SU` (SSS), **but distractor D (`∠R = ∠U`) is opposite `PQ = 15 > 9 = QR` and also guarantees `△PQR ≅ △STU`!**
  - `rv1208-math.triangle-congruence-sufficient.2`: `PQ = ST = 7`, `QR = TU = 11`. Key is `∠Q = ∠T` (SAS), **but distractor C (`∠P = ∠S`) is opposite `QR = 11 > 7 = PQ` and also guarantees `△PQR ≅ △STU`!** Its rationale explicitly makes the false claim that two non-congruent triangles exist.
  - Gate seed `"0"`: `AB = DE = 10`, `BC = EF = 13`; key `AC = DF`, dual-valid distractor `∠A = ∠D` (opposite `13 > 10`).
- **Required fix:** Either (a) keep concrete side lengths and enforce that every SSA distractor angle is strictly opposite the **shorter** given side (never opposite the longer side — e.g., enforce `a > b` and allow only `∠A = ∠D` as the SSA distractor, replacing the second SSA distractor on the SSS branch with a non-corresponding pair or perimeter/angle distractor), or (b) remove numeric side lengths (using only congruence tick marks / `PQ = ST` and `QR = TU`) so neither side is known to be longer than the other.

### 4. `sat-math/composite-cutout-surface-area` (Hard, v1 — newly added)

- **Location:** `src/lib/families/sat/math/geometry-and-trigonometry/area-and-volume.js`
- **Root cause (100% deterministic key-identifying formatting tell):** Multiple-choice draws format the key with `fmt(sa)` (adding a thousands comma for values `≥ 1,000`, e.g. `"1,054"`), while distractors are passed as raw numbers into `wrongFor(...)` and stringify without commas (`"1079"`, `"1104"`, `"1428"`).
- **Extent:** **155 / 600 draws (25.8% of all draws; 155 / 155 = 100.0% of MC draws containing any comma)** have the key as the **only** choice formatted with a comma.
- **Concrete evidence:**
  - `rv1208-math.composite-cutout-surface-area.2`: displayed choices are `["1079", "1104", "1428", "1,054"]`, key = `D ("1,054")`.
  - Gate seed `"1"`: displayed choices are `["1266", "1,518", "1014", "1680"]`, key = `B ("1,518")`.
- **Required fix:** Format both `correct` and all distractor values identically (e.g., format all numeric choices with `fmt(...)`, or pass unformatted strings consistently). (Minor non-blocking note on figures: stacked-cube SVG uses fixed schematic cube proportions even when edge ratio is `2:12` while setting `notToScale: false`; consider adding `notToScale` or scaling the top cube proportionally if touched.)

---

## Tier, prose, and figure observations (accepted templates)

### Newly added accepted templates (8)
- **`sat-math/triangle-congruence-not-to-scale` (Hard, v1):** Accepted. All 3 blind solves clean (`32`, `B`, `62`). Verified SVG visually scales one triangle by 1.5× relative to the congruent partner (e.g. `172.3` vs `114.8` px on seed `0`) and offers the eye-scaled value as a distractor with accurate `notToScale` rationale. Hard tier fits `docs/difficulty-calibration.md` (requires ASA proof + ignoring misleading figure + algebraic solve + non-`x` target).
- **`sat-math/prism-cylinder-surface-area` (Easy, v1):** Accepted. 3/3 blind solves clean (`C`, `42`, `B`); 600-draw mix covers prisms (`345`) and cylinders (`255`), MC (`366`) and numeric (`234`). Easy tier (rubric 3) is well calibrated. *Non-blocking nit:* in 10/600 prism MC draws, a 4-digit volume distractor (e.g. `1008`) prints without a comma while keys are always `< 1000` (no mixed-comma tell, since `mixedComma = 0`, but worth applying `fmt(...)` uniformly alongside the `area-and-volume.js` fixes).
- **`sat-math/right-triangle-altitude-trig` (Hard, v1):** Accepted. 3/3 blind solves clean (`5/13`, `25`, `D`). SVG places foot `M`/`S` near the hypotenuse midpoint to induce the 45°-45°-90° `notToScale` trap (`168` in seed `.2`), and explanations/steps/rationales match accurately. Hard tier fits well.
- **`sat-math/circle-general-inscribed-arc` (Hard, v1):** Accepted. 3/3 blind solves clean (`D`, `1`, `C`). Completing the square + inscribed-to-central doubling + arc/sector synthesis clearly earns Hard. SVG geometry verified accurate (chord endpoints lie on the circle at `r = 82` px with exact `2:1` central-to-inscribed angle).
- **`sat-math/system-parametric-integer-solution` (Hard, v1):** Accepted. 3/3 blind solves clean (`B`, `D`, `C`). Brute-force verification across all `k ∈ [1, 1000]` on all 311 divisor-form draws out of 600 found **0 mathematical mismatches**. Hard tier is well earned. *Non-blocking wording nits:* (1) on sum-form draws (e.g. `rv1208-math.system-parametric-integer-solution.1`), one rationale says `"Counts only positive divisors of −16..."` when the distractor `21` is a **sum** (`1+5+7+8`), not a count; (2) on count-form draws with even coefficient `14 − 2k` (e.g. `.2`), one rationale mentions `"±1 or ±30"` as omitted valid divisors even though `14 − 2k = ±1` yields non-integer `k` and `+30` yields `k = −8 < 0`.
- **`sat-math/data-linear-transform-spread` (Hard, v1):** Accepted. 3/3 blind solves clean (`D`, `32`, `C`). The symmetric `μ ± σ` preservation form (`.2`) is solidly Hard; the direct/inverse `y = ax + b` scaling forms (`.0`, `.1`) lean official Medium–Hard (one conceptual rule once recognized), so Hard overall is within one band and acceptable. Population SD is explicitly specified whenever `n` vs `n − 1` matters (`.2`).
- **`sat-reading-writing/quantitative-graph-claim-support` (Medium, v1):** Accepted. 3/3 blind solves clean (`B`, `D`, `C`), and all 12 distinct scenes audited post-blind: bar heights, alt texts, claims, keys, and distractors (true-but-not-satisfying, highest-bar trap, misread/swapped bar) are unambiguous and well calibrated to Medium.
- **`sat-reading-writing/quantitative-graph-trend-weaken` (Hard, v1):** Accepted. 3/3 blind solves clean (`C`, `D`, `D`), and all 12 distinct scenes (untreated-control parallel shift, pre-intervention trend, narrowing gap) audited post-blind. Hard tier fits well. *Non-blocking phrasing nit:* on untreated-control scenes where the control changes *more* than the treated group (e.g. `rv1208-rw.quantitative-graph-trend-weaken.2`, Bram `28→4` vs Alder `24→8`), the choice says `"matching"` while the explanation more accurately says `"matching or exceeding"`; the key remains clearly unambiguous.

### Directly modified templates (23 — all accepted)
- **Tier re-calibrations verified:**
  - `sat-math/data-change-median` (`Easy → Medium`, v7): Agree — frequency-table updates plus standard-deviation vs median comparison forms fit Medium cleanly.
  - `sat-math/inequality-percent-of-total` (`Hard → Medium`, v5): Agree — three-step linear inequality translation with rounding fits official Medium (matching the 2026-10-16 reviewer's assessment that it sat on the Medium–Hard border).
- **Other 3 modified Math templates** (`density-cube-edge` v8, `percent-change-between-values` v5, `system-two-constants` v5): All 9/9 blind solves agreed; distractor rebalancing and teaching-text updates verified clean.
- **All 18 modified RW templates** (2 SEC, 4 Central Ideas/Details, 1 WIC, 2 TSP, 2 Cross-Text, 2 Evidence, 5 Rhetorical Synthesis): All 54/54 blind solves agreed across 54 distinct scenes; explanations and distractor rationales verified accurate and unambiguous. (`evidence-discriminating-finding` produced 0 behavioral differences over 200 seeds vs `HEAD`; its 3 fresh blind solves passed cleanly.)

### Benign behaviorally changed siblings (2 — both accepted)
- **`sat-reading-writing/central-idea-author-qualifies-source` (Medium, v5):** Diff verified as removing meta-framing (`"In a fictional study of the invented medieval port of Veldhaven"` → `"In a study of the medieval port of Veldhaven"` in 20/200 draws). 3/3 blind solves agreed (`D`, `B`, `B`).
- **`sat-reading-writing/tsp-function-prediction` (Easy, v2):** Diff verified as removing meta-framing (`"In an invented pottery workshop"` → `"In a ceramics workshop in Brelton"`, `"In a fictional choir rehearsal"` → `"In a community choir rehearsal"`, etc.). 3/3 blind solves agreed (`D`, `A`, `B`). *Minor pre-existing nit:* seed `.2` choice B uses present `"expects"` for past-tense `"expected"` in the passage (non-blocking).

---

## Per-template review tables

### Newly added templates (10)

| Template | Tier | Ver | Blind answers (3 seeds) | Agree | Verdict | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| `sat-math/triangle-congruence-sufficient` | Medium | v1 | B, B, D | 3/3 | **Rejected** | Dual-valid SSA distractor opposite longer side in 264/600 draws (44%). |
| `sat-math/triangle-congruence-not-to-scale` | Hard | v1 | 32, B, 62 | 3/3 | Accepted | Clean `notToScale` visual distortion (1.5×) and matching distractor. |
| `sat-math/prism-cylinder-surface-area` | Easy | v1 | C, 42, B | 3/3 | Accepted | Both prism & cylinder forms verified; minor 4-digit volume comma nit (10/600). |
| `sat-math/composite-cutout-surface-area` | Hard | v1 | C, 2026, D | 3/3 | **Rejected** | 100% key-only comma tell (`"1,054"` vs `"1079"`) in 155/600 draws. |
| `sat-math/right-triangle-altitude-trig` | Hard | v1 | 5/13, 25, D | 3/3 | Accepted | Clean altitude-similarity & trig forms; valid `notToScale` midpoint trap. |
| `sat-math/circle-general-inscribed-arc` | Hard | v1 | D, 1, C | 3/3 | Accepted | Completing the square + inscribed angle + arc/sector; SVG geometry accurate. |
| `sat-math/system-parametric-integer-solution` | Hard | v1 | B, D, C | 3/3 | Accepted | 0/311 brute-force errors; minor rationale wording nits noted above. |
| `sat-math/data-linear-transform-spread` | Hard | v1 | D, 32, C | 3/3 | Accepted | Linear-scaling forms lean Medium–Hard; `μ ± σ` form solidly Hard. |
| `sat-reading-writing/quantitative-graph-claim-support` | Medium | v1 | B, D, C | 3/3 | Accepted | All 12 scenes audited; unambiguous bar comparisons. |
| `sat-reading-writing/quantitative-graph-trend-weaken` | Hard | v1 | C, D, D | 3/3 | Accepted | All 12 scenes audited; minor `"matching"` phrasing nit on control scenes. |

### Directly modified templates (23 — all accepted)

| Template | Tier | Ver | Blind answers (3 seeds) | Agree | Notes |
| --- | --- | --- | --- | --- | --- |
| `sat-math/density-cube-edge` | Hard | v8 | 30, 6144, A | 3/3 | Improved realistic distractors; clean explanations. |
| `sat-math/data-change-median` | Medium | v7 | 3, 5, B | 3/3 | Re-tiered Easy → Medium (agreed). |
| `sat-math/inequality-percent-of-total` | Medium | v5 | C, 4, B | 3/3 | Re-tiered Hard → Medium (agreed); improved rank balance. |
| `sat-math/percent-change-between-values` | Easy | v5 | 10, 5, 5 | 3/3 | Clean distractor/twin filtering updates. |
| `sat-math/system-two-constants` | Hard | v5 | B, -114, D | 3/3 | Teaching text only changed (36/200 draws); verified clean. |
| `sat-reading-writing/sec-exception-scope` | Hard | v2 | D, A, C | 3/3 | Meaning-governed boundary scope; all 3 scenes sharp and unambiguous. |
| `sat-reading-writing/sec-dangling-modifier` | Medium | v6 | D, D, A | 3/3 | Clean 2×2 subject × finiteness grid. |
| `sat-reading-writing/central-idea-literary-passage` | Medium | v6 | C, D, A | 3/3 | Natural prose and well-calibrated distractors. |
| `sat-reading-writing/central-idea-academic-argument` | Hard | v4 | D, A, D | 3/3 | Nuanced academic arguments; clean distractors. |
| `sat-reading-writing/detail-academic-finding` | Hard | v4 | D, C, D | 3/3 | Multi-detail synthesis accurately keyed. |
| `sat-reading-writing/central-idea-narrative-reassessment` | Hard | v3 | B, C, A | 3/3 | Subtle narrative shifts; unambiguous keys. |
| `sat-reading-writing/wic-separated-context-constraints` | Hard | v2 | D, D, D | 3/3 | Distinct constraints across passage; keys well supported. |
| `sat-reading-writing/tsp-function-concession` | Easy | v5 | B, C, A | 3/3 | Clear concession sentences; Easy tier appropriate. |
| `sat-reading-writing/tsp-function-evaluation-frame` | Hard | v2 | D, B, D | 3/3 | Strong evaluation-frame distinction; Hard tier appropriate. |
| `sat-reading-writing/cross-text-common-ground` | Hard | v6 | B, B, B | 3/3 | Shared premise cleanly isolated from one-text distractors. |
| `sat-reading-writing/cross-text-problem-solution` | Easy | v5 | B, A, D | 3/3 | Clean problem-solution transfer. |
| `sat-reading-writing/evidence-discriminating-finding` | Hard | v5 | A, B, B | 3/3 | 0/200 behavioral diff vs `HEAD`; verified clean. |
| `sat-reading-writing/evidence-mechanism-conditional-intervention` | Hard | v3 | A, C, A | 3/3 | Necessity/sufficiency intervention logic verified sound. |
| `sat-reading-writing/notes-shared-feature` | Easy | v5 | B, D, D | 3/3 | Grounded in notes; clear Easy synthesis. |
| `sat-reading-writing/notes-finding-and-significance` | Medium | v5 | B, A, B | 3/3 | Both finding and significance required; clear Medium synthesis. |
| `sat-reading-writing/notes-difference-on-named-feature` | Medium | v5 | A, C, A | 3/3 | Named-feature contrast cleanly isolates key. |
| `sat-reading-writing/notes-select-diagnostic-comparison` | Hard | v2 | C, A, B | 3/3 | Diagnostic baseline comparison; well-calibrated Hard synthesis. |
| `sat-reading-writing/notes-qualify-measure` | Hard | v2 | D, C, D | 3/3 | Methodological qualification tightly matched to student goal. |

### Behaviorally changed sibling templates (4)

| Template | Tier | Ver | Diff vs `HEAD` (/200+rev) | Blind answers | Agree | Verdict | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `sat-math/volume-to-dimension` | Medium | v5 | disp=69, rev=1 | B, D, C | 3/3 | **Rejected** | Hoisted `cylinderFigure` breaks `alt="r"` and leaks answer on SVG. |
| `sat-math/volume-unit-conversion` | Medium | v5 | disp=113, rev=1 | C, D, B | 3/3 | **Rejected** | Hoisted `prismFigure` prints `"18 18 ft,9 ft,3 ft"` array garbage. |
| `sat-reading-writing/central-idea-author-qualifies-source` | Medium | v5 | disp=20, rev=1 | D, B, B | 3/3 | Accepted | Meta-framing cleanup only (`"fictional study"` removed). |
| `sat-reading-writing/tsp-function-prediction` | Easy | v2 | disp=203, rev=3 | D, A, B | 3/3 | Accepted | Meta-framing cleanup only (`"invented"`/`"fictional"` removed). |

### Spot-checked unchanged sibling templates (14 — all accepted with fresh 2026-12-08 blind solves)

All 14 had 0 differences vs `HEAD` across reviewed seeds + 200 seeds and were additionally blind-solved on 3 fresh seeds each (`rv1208-sib-m.*` / `rv1208-sib-rw.*`) as an ongoing sanity check across the modified files:

| Template | Tier | Ver | Blind answers (3 seeds) | Agree |
| --- | --- | --- | --- | --- |
| `sat-math/system-from-context` | Easy | v4 | C, B, A | 3/3 |
| `sat-math/inequality-system-from-context` | Medium | v5 | B, B, A | 3/3 |
| `sat-math/average-rate-two-legs` | Medium | v8 | D, A, C | 3/3 |
| `sat-math/successive-percent-undo` | Medium | v4 | 18180, 800, C | 3/3 |
| `sat-math/inscribed-composite-solids` | Medium | v5 | 24, C, 9.5 | 3/3 |
| `sat-math/angle-chase-not-to-scale` | Medium | v4 | A, B, C | 3/3 |
| `sat-math/chord-arc-height` | Hard | v4 | 26, 15, 10 | 3/3 |
| `sat-reading-writing/central-idea-period-prose` | Medium | v5 | D, D, C | 3/3 |
| `sat-reading-writing/quantitative-graph-reconcile` | Hard | v5 | B, C, D | 3/3 |
| `sat-reading-writing/wic-latent-relationship` | Hard | v2 | C, C, C | 3/3 |
| `sat-reading-writing/cross-text-different-evaluation-standards` | Hard | v2 | C, B, B | 3/3 |
| `sat-reading-writing/notes-reconcile-findings` | Medium | v3 | C, A, C | 3/3 |
| `sat-reading-writing/sec-boundary-modifier-scope` | Hard | v2 | A, C, D | 3/3 |
| `sat-reading-writing/sec-nested-genitive-ownership` | Medium | v3 | C, D, C | 3/3 |

### Verified output-identical carried-forward siblings (193 — all accepted)

In addition to the 14 spot-checked unchanged siblings above, the remaining **193** stale sibling templates (**83** SAT Math + **110** SAT Reading and Writing; **207** total unchanged siblings including the 14 spot-checked) were verified against `HEAD` across every previously reviewed seed plus 200 additional seeds (`0` differences in displayed content, keys, teaching text, or metadata). Their source-bound `fingerprint` and `templateVersion` were updated in `content/template-reviews.json` while preserving their previously verified blind-solved `samples`.

---

## Remaining uncertainty and limits

- **Shared model family:** Although this review was performed by an independent agent in a strict blind-solve workflow before viewing keys or source code, the reviewer shares the same underlying model family as the author; shared blind spots cannot be ruled out.
- **Sampled coverage:** Direct review covered 3 blind seeds per template (plus 600-draw programmatic scans and all 24 scenes of the two new RW templates). Unsampled rare branches on the 193 carried-forward siblings beyond the `reviewed + 200` comparison seeds were not exhaustively enumerated, though `git diff` confirmed no duplicate function declarations outside `area-and-volume.js` and no edits to shared helpers in the other 16 files.
- **Figure rendering:** Geometry and graph SVGs were audited from their SVG element geometry, coordinate ratios, extracted text labels, and `alt` attributes rather than screenshot-rendered in a live browser.
- **Pass 2 required:** The 4 rejected templates (`volume-to-dimension`, `volume-unit-conversion`, `triangle-congruence-sufficient`, `composite-cutout-surface-area`) intentionally failed `tools/check-template-reviews.js` at the end of Pass 1 until fixed and re-reviewed in Pass 2 below.

---

## Pass 2 (after author fixes), 2026-12-08

- **Reviewer:** `sat-blind-reviewer-2026-12-08` (independent agent; no source edits made).
- **Author fixes under review:** `wave2-sa3-author` fixes in `src/lib/families/sat/math/geometry-and-trigonometry/area-and-volume.js` and `src/lib/families/sat/math/geometry-and-trigonometry/lines-angles-and-triangles.js`, followed by `tools/update-templates.js`.
- **Scope:** All **27** SAT Math templates re-fingerprinted or still missing after Pass 1 across those two files:
  - **5 fixed/updated templates** given fresh Pass 2 blind solves (16 items total):
    - `sat-math/volume-to-dimension` (v6, Medium — restored to original `cylinderFigure`)
    - `sat-math/volume-unit-conversion` (v6, Medium — restored to original `prismFigure`)
    - `sat-math/prism-cylinder-surface-area` (v2, Easy — uniform `fmt(...)` comma formatting on all MC choices)
    - `sat-math/composite-cutout-surface-area` (v2, Hard — uniform `fmt(...)` comma formatting on all MC choices)
    - `sat-math/triangle-congruence-sufficient` (v3, Medium — `s2 < s1 < 2*s2` strictly opposite shorter side, `AB = DF` replacing `∠C = ∠F` in SSS branch, `twoTrianglesFigure` drawn to scale)
  - **22 unchanged templates** whose `source-v1` fingerprint bumped conservatively:
    - 11 other existing siblings in `area-and-volume.js` (0/303 diffs vs `HEAD` each);
    - 10 existing siblings in `lines-angles-and-triangles.js` (0/303 diffs vs `HEAD` each);
    - `sat-math/triangle-congruence-not-to-scale` (v3, Hard — Pass 1 blind samples verified 100% identical on stem, choices, and SVG).

This remains a **sampled independent agent review**, not human editorial approval or empirical SAT difficulty calibration.

### Pass 2 outcome

| Category | In scope | Accepted | Rejected | Fresh Pass 2 blind solves | Blind-key agreement |
| --- | ---: | ---: | ---: | ---: | ---: |
| Fixed/updated templates | 5 | 5 | 0 | 16 (3 each + 4th SSS seed on `triangle-congruence-sufficient`) | 16/16 |
| Re-fingerprinted unchanged siblings (`area-and-volume.js` + `lines-angles-and-triangles.js`) | 22 | 22 | 0 | — (verified identical to `HEAD` / Pass 1; prior samples carried) | — |
| **Pass 2 total** | **27** | **27** | **0** | **16** | **16/16** |
| **Combined Pass 1 + Pass 2 (entire corpus)** | **391** | **391** | **0** | **169** (153 Pass 1 + 16 Pass 2) | **169/169** |

### Pass 2 method & locked blind evidence

1. **Fresh blind solves (16 items) locked before viewing keys or diffs.**
   - Generated displayed-only items (`rv1208p2-math.<id>.<n>`) into `.scratch/review-sat-templates-blind/blind-pass2.json`, specifically prioritizing seeds exercising the previously broken branches (figure draws for `volume-to-dimension` and `volume-unit-conversion`, 4-digit MC draws for `composite-cutout-surface-area`, and all three branches — SAS `.0`/`.2`, AAS/ASA `.1`, SSS `.4` — of `triangle-congruence-sufficient`).
   - Solved all 16 items blind and locked `.scratch/review-sat-templates-blind/my-answers-pass2.json` (SHA-256 `05d01a9d510bddc2d591254d53a89d47a724ae594a2abc7d4f761a7531967570`) prior to viewing keys or code.
   - Scored against rebuilt keys: **16/16 agreement**.
2. **Sibling restoration & equivalence verification (`git archive HEAD`).**
   - Confirmed **0 duplicate function declarations** remain in `area-and-volume.js` and `lines-angles-and-triangles.js`.
   - Compared all 23 existing templates across both files against `HEAD` on `reviewed + 300` seeds (150 integer + 150 runtime-shaped = **303 seeds each**): **0/303 differences** for every single one, including `volume-to-dimension` (`0/303`) and `volume-unit-conversion` (`0/303`).
   - Verified `triangle-congruence-not-to-scale`'s 3 Pass 1 blind seeds rebuild identically (stem, choices, figure SVG).
3. **Pass 1 defects confirmed fixed across 600 draws per template:**
   - **`sat-math/volume-to-dimension` (v6):** `0/600` short/corrupted `alt` attributes (`shortAlt = 0`), `0/600` garbled SVG labels (`badSvgText = 0`), `0/303` differences vs `HEAD`. Restored completely.
   - **`sat-math/volume-unit-conversion` (v6):** `0/600` garbled array-string SVG labels (`badSvgText = 0`), `0/303` differences vs `HEAD`. Restored completely.
   - **`sat-math/triangle-congruence-sufficient` (v3):** Across 600 draws (`sas = 229`, `sss = 162`, `aas = 209`): **`ssaLongerSide = 0`** (0 dual-valid SSA distractors), **`badSideOrder = 0`** (`s2 < s1 < 2*s2` holds on every two-side draw), **`badSvgRatio = 0`** (SVG side-length ratio matches `s1 : s2` within `0.05` on every draw). Audited full explanations and distractor rationales across SAS, AAS/ASA, and SSS draws (including the new `AB = DF` / `JK = MW` distractor rationale): all accurate and mathematically unambiguous.
   - **`sat-math/composite-cutout-surface-area` (v2):** Across 600 draws (`181` MC draws with 4-digit choices): **`mixedComma = 0`**, **`unformatted4Digit = 0`**. All 4-digit MC choices format uniformly with commas; rationales and explanations verified accurate.
   - **`sat-math/prism-cylinder-surface-area` (v2):** Across 600 draws (`20` MC draws with 4-digit volume distractors): **`mixedComma = 0`**, **`unformatted4Digit = 0`**. Pass 1 minor comma nit resolved cleanly.

### Pass 2 per-template blind solves (5 fixed/updated templates)

| Template | Tier | Ver | Pass 2 blind seeds & answers | Agree | Verdict |
| --- | --- | --- | --- | --- | --- |
| `sat-math/volume-to-dimension` | Medium | v6 | `.0` A (`8`), `.1` B (`6`), `.2` D (`7`) | 3/3 | Accepted |
| `sat-math/volume-unit-conversion` | Medium | v6 | `.0` `13`, `.2` A (`8`), `.4` `8.8` | 3/3 | Accepted |
| `sat-math/prism-cylinder-surface-area` | Easy | v2 | `.0` `724`, `.2` A (`200π`), `.3` B (`278`) | 3/3 | Accepted |
| `sat-math/composite-cutout-surface-area` | Hard | v2 | `.1` C (`1,536`), `.3` B (`1,334`), `.10` B (`928`) | 3/3 | Accepted |
| `sat-math/triangle-congruence-sufficient` | Medium | v3 | `.0` C (`∠B = ∠E`, SAS), `.1` C (`AC = DF`, AAS), `.2` B (`∠H = ∠N`, SAS), `.4` B (`JL = MW`, SSS) | 4/4 | Accepted |

### Final Pass 2 verification

- `/usr/bin/node tools/check-template-reviews.js`: **PASSED — 391/391 source-bound independent agent reviews (0 problems)**.
- `/usr/bin/node --test test/template-reviews.test.js`: **PASSED — 6/6**.

