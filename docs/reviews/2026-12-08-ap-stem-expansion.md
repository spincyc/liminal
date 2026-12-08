# AP® STEM exam-prep expansion independent blind review — 2026-12-08

Independent blind spot-check and full-corpus programmatic quality audit of all **9 newly authored AP® STEM exam-prep courses** in Liminal, executed across two blind phases (`Phase 1`: Mathematics, Computer Science, and Physics; `Phase 2`: Biology, Chemistry, and Environmental Science), plus post-remediation re-verification of all Phase 1 blocking defects and key nits.

AP® and Advanced Placement® are trademarks registered by the College Board, which is not affiliated with, and does not endorse, this website.

---

## Executive summary (Combined 9-course expansion)

**Courses audited (9):** `precalculus`, `statistics`, `computer-science-principles`, `computer-science-a`, `physics-2`, `physics-c-em` (Phase 1); `biology`, `chemistry`, `environmental-science` (Phase 2).

**Combined expansion inventory (100% programmatically audited):**
- **146 assessments:** **2,371 MC** (`2,337` single-select + `34` CSP `select: 2`) and **302 FR** (`1,043` FR parts, `0` rubric point-sum errors).
- **136 guides** (`56 / 56` unit reviews strictly retrieval-first; `18` guides read directly across all 9 courses).
- **7 reference sheets** (all 7 read directly; `precalculus` and `environmental-science` intentionally carry no formula reference, matching official exam policy).
- **554 SVG figures** (`0` sanitizer errors, `0` invalid `viewBox` attributes).

**Top-line verdict:**
- **Release validator gate:** `node tools/check-ap.js --complete` passed across **all 13 AP® courses** (exit `0`: `246` assessments, `3,799` MC, `537` FR, `217` guides, `9` references), including **9 / 9** newly authored courses.
- **Combined strict blind-solve agreement:** **36 / 36 MC (100.0%)** exact key agreement (`24/24` Phase 1 + `12/12` Phase 2, including CSP `select: 2`) and **9 / 9 FR (100.0%)** full solution and rubric agreement (`32 / 32` sampled FR parts).
- **Blocking defects:** **4 found in Phase 1** (all 4 in `computer-science-principles` quantitative bar-chart SVGs lacking y-axis scales and bar labels) → **ALL 4 FIXED AND INDEPENDENTLY RE-VERIFIED**; **0 found in Phase 2** → **0 open blocking defects across all 9 courses**.
- **Cross-course anti-tell aggregates (9 courses combined):**
  - Key-letter balance: `22.2%–27.3%` per letter across every course (`biology` and `environmental-science` are exact `25.0%` each).
  - Pure-numeric MC (`n = 474`): **53.0% middle-2 / 47.0% extreme**.
  - Unit-tagged numeric MC (`n = 423`): **52.5% middle-2 / 47.5% extreme**.
  - Prose MC (`avg ≥ 4` words, `n = 1,250`): **18.9% unique-longest-is-key / 24.3% unique-shortest-is-key**.
  - `0` missing distractor notes, `0` stale or remaining hardcoded choice letters, `0` raw Markdown `**bold**` strings, `0` `week:N` refs, `0` AP 1–5 score conversion claims.

---

## Strict blind-solve protocol & integrity hashes

Each phase followed the identical read-only blind protocol:

1. A deterministic extractor sampled **4 MC + 1 FR per course** (`Phase 1`: `24 MC + 6 FR = 30` items, seed `"ap-stem-blind-p1-2026-12-08"`; `Phase 2`: `12 MC + 3 FR = 15` items, seed `"ap-stem-blind-p2-2026-12-08"`):
   - 1 MC from `unit-*` (preferring quantitative/code/figure items)
   - 2 MC from `practice-exam.json` (1 quantitative/figure/code/stimulus + 1 conceptual; for CSP, explicitly including a `select: 2` choose-two item)
   - 1 MC from `practice-exam-b.json`
   - 1 FR alternating between `practice-exam.json` and `fr-*.json` workshops
2. All `key`, `rationale`, `distractorNotes`, `answer`, `steps`, `rubric`, `topics`, and `answerFigureIds` fields were stripped and asserted absent before writing the blind packet.
3. Every sampled MC and FR part was solved independently from the stripped packet (using standalone Node calculation/trace scripts in `.scratch/review-ap-blind/`) and locked with SHA-256 **before** comparing against official keys or rubrics.

| Phase | Artifact | Path (scratch) | SHA-256 |
| :---: | --- | --- | --- |
| 1 | Stripped blind packet (`24 MC + 6 FR`) | `.scratch/review-ap-blind/blind-p1.json` | `c89d8171a5e8a993a0ba9bbdfa35c446cf33507cd1a09bd1e604f0ee9bd2d699` |
| 1 | Locked blind answers (`24 MC + 6 FR`) | `.scratch/review-ap-blind/answers-p1.json` | `2f09fb48fe73aa165e248057833c88a83fdb2ce042af2fe4975f648fa755dc4e` |
| 2 | Stripped blind packet (`12 MC + 3 FR`) | `.scratch/review-ap-blind/blind-p2.json` | `521fc3356e8d68b25f9b0d91a7b7b65930bac40469178080e6832c02fafe141c` |
| 2 | Locked blind answers (`12 MC + 3 FR`) | `.scratch/review-ap-blind/answers-p2.json` | `5e8b28cda606266a97b5e55e26fc9e2b6d6315fb288c651019c8f004130f1f9b` |

---

## Phase 1: Blind-solve results (6 courses — 24 / 24 MC, 6 / 6 FR)

### Phase 1 multiple-choice blind-solve table (24 / 24 exact key agreement)

| Course | Stratum | File | Item ID | Blind | Key | Agreement | Audit notes |
| --- | --- | --- | --- | :---: | :---: | :---: | --- |
| `precalculus` | `unit-mc` | `content/ap/assessments/precalculus/unit-3.json` | `pc-u3-mc08` | `D` | `D` | Match | Polar `r = 2 + 4sin θ` SVG (`pc-u3-f3.svg`) matches algebraically. |
| `precalculus` | `pe-mc-quant` | `content/ap/assessments/precalculus/practice-exam.json` | `pc-pe-mc25` | `C` | `C` | Match | Polar equivalence `(4, π/3) = (−4, 4π/3)`; unambiguous. |
| `precalculus` | `pe-mc-concept` | `content/ap/assessments/precalculus/practice-exam.json` | `pc-pe-mc05` | `C` | `C` | Match | Removable discontinuity at `(3, 2.5)`; minor SVG open-circle fill nit (`pc-pe-f2.svg`). |
| `precalculus` | `peb-mc` | `content/ap/assessments/precalculus/practice-exam-b.json` | `pc-peb-mc26` | `C` | `C` | Match | IVT + explicit degree-4 polynomial witness with 3 zeros in `(−2, 5)`. |
| `statistics` | `unit-mc` | `content/ap/assessments/statistics/unit-4.json` | `st-u4-mc10` | `A` | `A` | Match | Matched-pairs t-test with `df = 11`; clean distractors. |
| `statistics` | `pe-mc-quant` | `content/ap/assessments/statistics/practice-exam.json` | `st-pe-mc15` | `A` | `A` | Match | Within-person matched-pairs t-interval; unambiguous. |
| `statistics` | `pe-mc-concept` | `content/ap/assessments/statistics/practice-exam.json` | `st-pe-mc02` | `C` | `C` | Match | Boxplot `st-pe-f1.svg` quartiles, whiskers, and 1.5×IQR outliers exact. |
| `statistics` | `peb-mc` | `content/ap/assessments/statistics/practice-exam-b.json` | `st-peb-mc20` | `B` | `B` | Match | `b_0 = 29.40 − 0.115(180) = $8.70`; distractors capture classic errors. |
| `computer-science-principles` | `unit-mc` | `content/ap/assessments/computer-science-principles/unit-1.json` | `csp-u1-mc12` | `C` | `C` | Match | Precedence logic error (`a + b + c / 3`); clean code block. |
| `computer-science-principles` | `pe-mc-select2` | `content/ap/assessments/computer-science-principles/practice-exam.json` | `csp-pe-mc65` | `["B","C"]` | `["B","C"]` | Match | `select: 2` choose-two item; both distractors clearly false. |
| `computer-science-principles` | `pe-mc-quant` | `content/ap/assessments/computer-science-principles/practice-exam.json` | `csp-pe-mc15` | `D` | `D` | Match* | Initial blind audit caught missing y-axis/bar labels on `csp-pe-f2.svg`; **fixed & re-verified** (now displays `0..700` axis ticks and `640..120` bar labels). |
| `computer-science-principles` | `peb-mc` | `content/ap/assessments/computer-science-principles/practice-exam-b.json` | `csp-peb-mc53` | `A` | `A` | Match | Trojan horse definition; clean distractors. |
| `computer-science-a` | `unit-mc` | `content/ap/assessments/computer-science-a/unit-3.json` | `csa-u3-mc03` | `B` | `B` | Match | Implicit `toString()` via `String` concatenation. |
| `computer-science-a` | `pe-mc-quant` | `content/ap/assessments/computer-science-a/practice-exam.json` | `csa-pe-mc20` | `A` | `A` | Match | Column-major bottom-up 2D array traversal trace verified in code. |
| `computer-science-a` | `pe-mc-concept` | `content/ap/assessments/computer-science-a/practice-exam.json` | `csa-pe-mc16` | `B` | `B` | Match | `(int)(Math.random() * 11) + 15` for `[15, 25]` inclusive. |
| `computer-science-a` | `peb-mc` | `content/ap/assessments/computer-science-a/practice-exam-b.json` | `csa-peb-mc29` | `A` | `A` | Match | `Scanner` loop filtering `d > 0` excludes `0` and `-1` → size `4`. |
| `physics-2` | `unit-mc` | `content/ap/assessments/physics-2/unit-13.json` | `p2-u13-mc06` | `D` | `D` | Match | Snell's law `arcsin(0.5/1.5) = 19.5°`. |
| `physics-2` | `pe-mc-quant` | `content/ap/assessments/physics-2/practice-exam.json` | `p2-pe-mc05` | `B` | `B` | Match | `PV` parabola on linear `B→C` path; standalone wording nit **fixed & re-verified**. |
| `physics-2` | `pe-mc-concept` | `content/ap/assessments/physics-2/practice-exam.json` | `p2-pe-mc10` | `B` | `B` | Match | Equipotential spacing (`48 px` vs `94 px` per `10 V`) and direction exact. |
| `physics-2` | `peb-mc` | `content/ap/assessments/physics-2/practice-exam-b.json` | `p2-peb-mc39` | `D` | `D` | Match | `r ∝ √(m/q)` gives `r_α = √2 r_p`; distractors model standard traps. |
| `physics-c-em` | `unit-mc` | `content/ap/assessments/physics-c-em/unit-9.json` | `em-u9-mc03` | `D` | `D` | Match | `E_x = −dV/dx = 6.0x^2 − 12 = +12 V/m` at `x = 2.0 m`. |
| `physics-c-em` | `pe-mc-quant` | `content/ap/assessments/physics-c-em/practice-exam.json` | `em-pe-mc02` | `C` | `C` | Match | Continuous rod integral `k_e Q / [a(a + L)]`. |
| `physics-c-em` | `pe-mc-concept` | `content/ap/assessments/physics-c-em/practice-exam.json` | `em-pe-mc13` | `A` | `A` | Match | Conservative electrostatic field `∮ E·dr = 0` around closed loop. |
| `physics-c-em` | `peb-mc` | `content/ap/assessments/physics-c-em/practice-exam-b.json` | `em-peb-mc13` | `C` | `C` | Match | Uniform insulating sphere center potential `(3/2)k_e Q/R ≈ 810 V`. |

### Phase 1 free-response blind-solve table (6 / 6 full agreement, 20 / 20 parts)

| Course | File | Item ID | Type | Parts / Pts | Rubric sum | Disclaimer | Blind agreement & audit notes |
| --- | --- | --- | :---: | :---: | :---: | :---: | --- |
| `precalculus` | `content/ap/assessments/precalculus/practice-exam.json` | `pc-pe-fr4` | `SM` | `3 / 6` | Exact (`2+2+2`) | N/A | Full agreement: `(a) π/6, 5π/6, 3π/2`; `(b) x = 3` (domain `x > 1`); `(c) cos(x)` and `12/13`. |
| `statistics` | `content/ap/assessments/statistics/fr-multi-focus-synthesis.json` | `st-fr-multi-focus-synthesis-fr1` | `MF` | `4 / 10` | Exact (`2+2+3+3`) | N/A | Full agreement: bias/stratification, `P(p̂ ≥ 0.680) ≈ 0.0105`, 95% CI `(0.615, 0.745)`, `n = 1338` & `1537`. Part `(d)` intermediate `1337.7 → 1337.5` **fixed & verified**. |
| `computer-science-principles` | `content/ap/assessments/computer-science-principles/practice-exam.json` | `csp-pe-fr2` | `WR` | `3 / 6` | Exact (`2+2+2`) | Create PT present | Full agreement: trace outputs `2`, fix `≥`/`≤`, data vs procedural abstraction, boundary test calls. Raw `**bold**` **fixed & verified**. |
| `computer-science-a` | `content/ap/assessments/computer-science-a/fr-two-d-arrays.json` | `csa-fr-two-d-arrays-fr1` | `2DA` | `2 / 6` | Exact (`3+3`) | N/A | Full agreement: `isLocalPeak` bounds + strict `>=` rejection, `columnWithMostPeaks` column-major + tie-break; grid SVG (`csa-fr-two-d-arrays-f1.svg`) exact (`[1,0,1,2,1] → 3`). Raw `**bold**` **fixed & verified**. |
| `physics-2` | `content/ap/assessments/physics-2/fr-experimental-design.json` | `p2-fr-experimental-design-fr3` | `EDA` | `5 / 10` | Exact (`2+2+2+2+2`) | 25% lab present | Full agreement: Faraday derivation `slope = BL`, OLS `B = 0.350 T`, voltage-divider `B_app = 0.280 T`; answer plot `p2-fr-experimental-design-f8.svg` exact. |
| `physics-c-em` | `content/ap/assessments/physics-c-em/practice-exam.json` | `em-pe-fr3` | `EDA` | `4 / 10` | Exact (`3+3+2+2`) | 25% lab present | Full agreement: Ampère derivation, `μ_0 ≈ 1.26 × 10^−6 T·m/A`, `B_earth ≈ 0.05 mT`, `cos 15°` underestimation; key plot `em-pe-f10.svg` exact. Minor nit: part `(c)` step cites table endpoints rather than line points. |

---

## Phase 2: Biology, Chemistry, Environmental Science (3 courses — 12 / 12 MC, 3 / 3 FR)

### Phase 2 multiple-choice blind-solve table (12 / 12 exact key agreement)

| Course | Stratum | File | Item ID | Blind | Key | Agreement | Audit notes |
| --- | --- | --- | --- | :---: | :---: | :---: | --- |
| `biology` | `unit-mc` | `content/ap/assessments/biology/unit-5.json` | `bio-u5-mc11` | `D` | `D` | Match | Meiosis I nondisjunction yields `2 (n+1)` + `2 (n−1)`, zero normal `n` gametes; clean Meiosis II distractor. |
| `biology` | `pe-mc-quant` | `content/ap/assessments/biology/practice-exam.json` | `bio-pe-mc05` | `B` | `B` | Match | Celery osmolarity line graph `bio-pe-f1.svg` coordinates verified exact; 0% crossing at `0.25 M`. |
| `biology` | `pe-mc-concept` | `content/ap/assessments/biology/practice-exam.json` | `bio-pe-mc35` | `C` | `C` | Match | Tetrapod forelimb homology; cladogram `bio-pe-f4.svg` clear and matches `alt` text. |
| `biology` | `peb-mc` | `content/ap/assessments/biology/practice-exam-b.json` | `bio-peb-mc28` | `B` | `B` | Match | Directional selection on preexisting thicker-shell alleles; clean anti-Lamarckian distractors. |
| `chemistry` | `unit-mc` | `content/ap/assessments/chemistry/unit-8.json` | `ch-u8-mc10` | `A` | `A` | Match | Equal `25.0 mL` equivalence volume for `0.10 M` HCl vs `CH₃COOH`, higher initial & equivalence pH for weak acid. |
| `chemistry` | `pe-mc-quant` | `content/ap/assessments/chemistry/practice-exam.json` | `ch-pe-mc55` | `D` | `D` | Match | Galvanic Al/Sn cell `E°_cell = −0.14 − (−1.66) = +1.52 V`; `ch-pe-f6.svg` cell schematic clear and exact. |
| `chemistry` | `pe-mc-concept` | `content/ap/assessments/chemistry/practice-exam.json` | `ch-pe-mc02` | `A` | `A` | Match | PES `ch-pe-f1.svg` peaks `(2, 2, 6, 2)` → Mg; `5.31 MJ/mol` is inner-shell `2p` (less shielded than `3s`). |
| `chemistry` | `peb-mc` | `content/ap/assessments/chemistry/practice-exam-b.json` | `ch-peb-mc33` | `B` | `B` | Match | First-order decay `0.60 → 0.15 M` in `40.0 s` (2 half-lives, `t_{1/2} = 20.0 s`, `k = 0.0347 s⁻¹`). |
| `environmental-science` | `unit-mc` | `content/ap/assessments/environmental-science/unit-7.json` | `es-u7-mc04` | `D` | `D` | Match | Mountain-ringed valley thermal inversion; `es-u7-f2.svg` plot coordinates exact (minor title/y-label overlap nit). |
| `environmental-science` | `pe-mc-quant` | `content/ap/assessments/environmental-science/practice-exam.json` | `es-pe-mc60` | `C` | `C` | Match | Secondary biological aeration basins cut cannery BOD spike; `es-pe-f5.svg` has minor title overlap & `7.9` vs `8.6 mg/L` alt nit. |
| `environmental-science` | `pe-mc-concept` | `content/ap/assessments/environmental-science/practice-exam.json` | `es-pe-mc43` | `B` | `B` | Match | Solar PV `24%` capacity factor requires storage or fast-ramping backup; matches table cleanly. |
| `environmental-science` | `peb-mc` | `content/ap/assessments/environmental-science/practice-exam-b.json` | `es-peb-mc42` | `B` | `B` | Match | Cs-137 decay `800 g × (1/2)^3 = 100 g` after `90 yr`; `es-peb-f5.svg` curve points exact (minor title/y-label overlap nit). |

### Phase 2 free-response blind-solve table (3 / 3 full agreement, 12 / 12 parts)

| Course | File | Item ID | Type | Parts / Pts | Rubric sum | Disclaimer | Blind agreement & audit notes |
| --- | --- | --- | :---: | :---: | :---: | :---: | --- |
| `biology` | `content/ap/assessments/biology/practice-exam.json` | `bio-pe-fr1` | `LONG` | `4 / 9` | Exact (`2+3+2+2`) | 25% lab present | Full agreement: β-1,4 hydrolysis & stereospecificity, IV/DV/boiled-enzyme negative control, `55.0%` Inhib N drop, `±2 SE_x̄` competitive (M) vs noncompetitive (N) justification, allosteric Glu→Val mutation restoring `~60 μmol/min`. Bar heights & error bars in `bio-pe-f5.svg` exact (minor title/y-label overlap nit). |
| `chemistry` | `content/ap/assessments/chemistry/fr-structure-and-bonding.json` | `ch-fr-structure-and-bonding-fr1` | `LONG` | `4 / 10` | Exact (`3+2+3+2`) | 25% lab present | Full agreement: PES `(2,2,6,2,2)` → Si (`1s²2s²2p⁶3s²3p²`), `3s` penetration/less shielding, Mg mass `24.32 amu`, `SiO₂` covalent network vs `MgO` ionic conductivity, `MgO > CaS` lattice energy via smaller radii (`|q₁q₂| = 4`). Minor nit: part `(c)` names `"Solid 1 (SiO₂)"`, clueing part `(a)`. |
| `environmental-science` | `content/ap/assessments/environmental-science/practice-exam.json` | `es-pe-fr1` | `DI` | `4 / 10` | Exact (`3+2+2+3`) | 25% lab/field present | Full agreement: IV (buffer width), 2 DVs, `0 m` control, hypothesis supported by `18.4 → 3.4 mg/L` (`−81.5%`) nitrate / `310 → 42 mg/L` (`−86.5%`) sediment / `4.8 → 8.6 mg/L` DO, root assimilation + microbial denitrification, controlled-variable bias & multi-season snowmelt/dormancy follow-up. |

---

## Cross-course automated quality & anti-tell metrics (all 9 new courses, 100% of items)

All **9 newly authored courses** (and all **13 AP® courses** repo-wide) passed `node tools/check-ap.js --complete` with exit code `0` after Phase 1 remediations.

| Metric | Precalc | Stats | CSP | CSA | Phys 2 | Phys C: E&M | Biology | Chem | Env Sci | **9-Course Total / Range** |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `check-ap --complete` | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | **9 / 9 PASS** |
| Assessments / Guides / Refs | `14/12/0` | `15/14/1` | `15/14/1` | `14/13/1` | `17/16/1` | `16/15/1` | `18/17/1` | `19/18/1` | `18/17/0` | **`146 / 136 / 7`** |
| MC items (single / `select: 2`) | `192 (192/0)` | `204 (204/0)` | `300 (266/34)` | `192 (192/0)` | `228 (228/0)` | `216 (216/0)` | `320 (320/0)` | `335 (335/0)` | `384 (384/0)` | **`2,371 (2,337/34)`** |
| FR items (parts / rubric errs) | `28 (84/0)` | `31 (110/0)` | `21 (63/0)` | `28 (50/0)` | `38 (151/0)` | `36 (126/0)` | `43 (172/0)` | `44 (144/0)` | `33 (143/0)` | **`302 (1,043/0)`** |
| Key balance `A/B/C/D` (%) | `26/25/26/23` | `25/25/25/25` | `26/25/24/25` | `25/26/25/24` | `25/25/25/24` | `27/24/26/22` | `25/25/25/25` | `25/25/25/24` | `25/25/25/25` | **`22.2%–27.3%`** |
| Per-doc key-letter range | `20.0–26.7%` | `20.0–26.7%` | `22.2–27.8%` | `20.0–26.7%` | `20.0–26.7%` | `16.7–33.3%` | `20.0–26.7%` | `20.0–33.3%` | `25.0–25.0%` | **`16.7%–33.3%`** |
| Pure-numeric MC (`n`): mid-2% | `115`: `53.9%` | `79`: `54.4%` | `70`: `54.3%` | `85`: `54.1%` | `5`: `40.0%` | `10`: `60.0%` | `47`: `44.7%` | `46`: `43.5%` | `17`: `76.5%` | **`474`: `53.0%` mid-2** |
| Unit-numeric MC (`n`): mid-2% | `4`: `25.0%` | `21`: `52.4%` | `10`: `70.0%` | `1`: `100%` | `124`: `49.2%` | `91`: `54.9%` | `34`: `58.8%` | `94`: `55.3%` | `44`: `43.2%` | **`423`: `52.5%` mid-2** |
| All single-MC uniq-long / short | `9.9 / 2.6%` | `11.8 / 14.7%` | `24.4 / 25.6%` | `9.4 / 5.7%` | `7.0 / 7.9%` | `11.1 / 8.8%` | `13.1 / 29.7%` | `16.4 / 12.8%` | `9.4 / 19.5%` | **`7.0–24.4%` / `2.6–29.7%`** |
| Prose MC (`n`): uniq-long / short | `49`: `18/2%` | `101`: `21/30%` | `156`: `37/37%` | `66`: `24/9%` | `112`: `5/15%` | `93`: `16/14%` | `233`: `16/40%` | `173`: `30/21%` | `267`: `8/19%` | **`1,250`: `18.9 / 24.3%`** |
| Max single-doc longest=key | `19.0%` | `20.0%` | `38.9%` | `25.0%` | `16.7%` | `20.0%` | `33.3%` | `26.7%` | `20.0%` | **`38.9%` (`≤ 40%`)** |
| Distractor notes miss / min len | `0` / `21` | `0` / `44` | `0` / `22` | `0` / `22` | `0` / `31` | `0` / `19` | `0` / `28` | `0` / `43` | `0` / `42` | **`0` miss / `19–44` ch** |
| Hardcoded choice letters | `0` | `0` | `0` | `0` *(fixed)* | `0` | `0` | `0` | `0` | `0` | **`0`** |
| Code-block / `mathTokens` errs | `0` | `0` | `0` | `0` | `0` | `0` | `0` | `0` | `0` | **`0`** |
| Raw Markdown `**bold**` | `0` | `0` | `0` *(fixed)* | `0` *(fixed)* | `0` | `0` | `0` | `0` | `0` | **`0`** |
| SVGs: total / san errs / min font | `44/0/11px` | `59/0/11px` | `33/0/12px` | `12/0/10px` | `138/0/11px` | `68/0/11px` | `80/0/11px` | `66/0/7px*` | `54/0/11px` | **`554 / 0`** |
| Unlabeled quant chart SVGs | `0` | `0` | `0` *(4 fixed)* | `0` | `0` | `0` | `0` | `0` | `0` | **`0` open** |
| Unit reviews retrieval-first | `3/3` | `5/5` | `5/5` | `4/4` | `7/7` | `6/6` | `8/8` | `9/9` | `9/9` | **`56 / 56` (100%)** |
| `week:N` refs / 1–5 score claims | `0 / 0` | `0 / 0` | `0 / 0` | `0 / 0` | `0 / 0` | `0 / 0` | `0 / 0` | `0 / 0` | `0 / 0` | **`0 / 0`** |

*\*Chemistry SVG font note:* `ch-ref-f1.svg` (118-element Periodic Table, `12,167` bytes, `viewBox="0 0 682 424"`) intentionally uses `7px` atomic weights and `7.5px` atomic numbers to fit all 118 elements cleanly inside the 12 KB SVG budget while rendering all 118 element symbols at `12px` bold; all `65` other Chemistry assessment/guide SVGs use `font-size ≥ 10px`.

**CSP `select: 2` balance (`n = 34` items, `68` keyed slots):**
- Letter frequencies: `A = 15 (22.1%)`, `B = 18 (26.5%)`, `C = 15 (22.1%)`, `D = 20 (29.4%)`.
- Unordered pair counts: `AB = 6`, `AC = 2`, `AD = 7`, `BC = 6`, `BD = 6`, `CD = 7`.

**Lab-science & Create-PT disclaimers (100% of experimental/PT items):**
- `physics-2`: `10 / 10` EDA FRs; `physics-c-em`: `9 / 9` EDA FRs; `computer-science-principles`: `21 / 21` WR FRs.
- `biology`: `18 / 18` LONG FRs (plus `21 / 25` SHORT FRs; the 4 without are pure conceptual-model prompts without lab data).
- `chemistry`: `22 / 23` LONG FRs (the single exception, `ch-fr-structure-and-bonding-fr2`, is pure VSEPR/IMF theory with no lab data).
- `environmental-science`: `11 / 11` DI (Design an Investigation) FRs.

**Direct guides & references spot-check (18 guides + all 7 references):**
- Read `exam-format.json` + one unit review (`pc/u3`, `st/u4`, `csp/u3`, `csa/u4`, `p2/u12`, `em/u13`, `bio/u3`, `ch/u8`, `es/u8`) for every course: all 18 are clear, retrieval-first, dated `2026-12-08`, cite official May 2027 calculator/delivery rules accurately (including May 2027 scientific-only calculators for Biology and Environmental Science), and keep raw-points-only discipline.
- Read all **7 reference sheets** (`statistics`, `computer-science-principles`, `computer-science-a`, `physics-2`, `physics-c-em`, `biology`, `chemistry`):
  - `statistics.json`: `350 / 350` Standard Normal table cells verified against numerical integration (`|Δ| ≤ 0.00015`); `t`-table and `χ²`-table benchmark rows verified exact.
  - `biology.json`: all 8 `χ²` critical-value rows (`df = 1..8`, `p = 0.05` & `0.01`) verified exact; water-potential and population formulas accurate.
  - `chemistry.json` + `ch-ref-f1.svg`: all **118 atomic numbers (`1–118`)**, benchmark symbols (`H..Og`), and standard atomic weights verified present and accurate inside `12,167` bytes (`0` sanitizer losses).

---

## Blocking defects (4 found in Phase 1 — ALL 4 RESOLVED; 0 in Phase 2)

During Phase 1, the blind solve of `csp-pe-mc15` exposed a root-cause defect across `computer-science-principles`: four quantitative bar charts had been generated via `tools/lib/figure-kit.js`'s qualitative `barChart()` helper, producing SVGs with zero y-axis ticks, zero numeric scales, and zero bar value labels (making them visually unsolvable without `alt` text).

All four blocking defects (plus the qualitative 5th CSP bar chart `csp-u2-f1.svg`) were remediated and independently re-verified during Phase 2:

| # | Course | Assessment file | Item ID | Figure SVG | Status & verification |
| :-: | --- | --- | --- | --- | --- |
| 1 | `computer-science-principles` | `content/ap/assessments/computer-science-principles/practice-exam.json` | `csp-pe-mc15` | `content/ap/figures/computer-science-principles/csp-pe-f2.svg` | **RESOLVED & VERIFIED** — `viewBox="0 0 406 230"`, `minFont=12px`, `0` sanitizer errs; y-axis `0..700` + bar labels `640, 480, 320, 240, 120`. |
| 2 | `computer-science-principles` | `content/ap/assessments/computer-science-principles/practice-exam-b.json` | `csp-peb-mc15` | `content/ap/figures/computer-science-principles/csp-peb-f2.svg` | **RESOLVED & VERIFIED** — `viewBox="0 0 406 230"`, `minFont=12px`, `0` sanitizer errs; y-axis `0..500` + bar labels `310, 220, 270, 160, 440`. |
| 3 | `computer-science-principles` | `content/ap/assessments/computer-science-principles/mixed-4.json` | `csp-mixed-4-mc05` | `content/ap/figures/computer-science-principles/csp-mixed-4-f1.svg` | **RESOLVED & VERIFIED** — `viewBox="0 0 406 230"`, `minFont=12px`, `0` sanitizer errs; y-axis `0..300` + bar labels `120, 150, 210, 180, 240`. |
| 4 | `computer-science-principles` | `content/ap/assessments/computer-science-principles/unit-2.json` | `csp-u2-mc07` | `content/ap/figures/computer-science-principles/csp-u2-f2.svg` | **RESOLVED & VERIFIED** — `viewBox="0 0 366 230"`, `minFont=12px`, `0` sanitizer errs; y-axis `0..50` + bar labels `40, 26, 6`. |

**Open blocking defects across all 9 courses:** **0**.

---

## Non-blocking nits

### Phase 1 nits resolved & verified during Phase 2
- `csp-u2-mc11` (`csp-u2-f1.svg`): rebuilt with y-axis `0..500`, bar labels `420, 360, 190, 95, 40`, and title `"Average daily bike-lane riders by weather"` — **verified**.
- Raw Markdown `**bold**` asterisks across CSP & CSA (`16` CSP assess, `14` CSA assess, `2` CSA guide strings): stripped to `0` across all 9 courses — **verified**.
- `st-fr-multi-focus-synthesis-fr1` part `(d)`: intermediate `1337.7` corrected to `1337.5` in both answer and rubric — **verified**.
- `p2-pe-mc05`: standalone prompt rewritten cleanly (`"A monatomic ideal gas undergoes the clockwise cyclic process..."`) — **verified**.
- `csa-mixed-3-mc07.rationale`: hardcoded `"option D"` replaced with letter-free description — **verified**.

### Open non-blocking polish items (Phases 1 + 2)
1. **SVG chart-title / y-axis header overlap (`biology` 16 SVGs, `environmental-science` 36 SVGs):** On `figure-kit.js` graphs where a centered chart title sits at `y = 12`, it shares the top row with `figure-kit`'s horizontal `yName` label at `y = 10` (`text-anchor="middle"` near `x = 30–43`), causing visual overlap between the y-axis title and the left end of long chart titles (e.g., `bio-pe-f5.svg`, `es-u7-f2.svg`, `es-pe-f5.svg`, `es-peb-f5.svg`). All axes, ticks, curves, and data values remain readable and unobstructed, so solvability is unaffected; wrapping the plot in `<g transform="translate(0, 18)">` or placing `yName` rotated on the left would polish visual layout cleanly.
2. **Internal FR subpart clueing (`chemistry`):** `content/ap/assessments/chemistry/fr-structure-and-bonding.json` (`ch-fr-structure-and-bonding-fr1`) asks in part `(a)` to `"Identify element E from its PES spectrum"`, while part `(c)` names `"Solid 1 (SiO₂)"`, giving away `E = Si` to students reading ahead. Changing part `(c)` to `"Solid 1 (EO₂)"` removes the clue.
3. **Prose choice-length extreme concentration (`computer-science-principles`, `biology`):** Both courses pass `check-ap`'s `≤ 40%` unique-longest-is-key gate (`36.5%` CSP prose, `16.3%` Biology prose). However, CSP prose items (`n = 156`) sit at an extreme character length in `73.1%` of items (`36.5%` longest + `36.5%` shortest), and Biology prose items (`n = 233`) make the key uniquely shortest in `39.5%` (`92 / 233`). Rebalancing distractor lengths slightly in a future editorial pass would further harden against length heuristics.
4. **Minor `alt`-vs-curve precision (`environmental-science`):** `content/ap/figures/environmental-science/es-pe-f5.svg` (`es-pe-mc60`) states in `alt` that DO recovers `"to about 8.6 mg/L by 50–60 km"`, whereas the SVG polyline endpoint at `60 km` (`y = 102.6`) plots at `~7.9 mg/L`. No keyed item depends on that exact recovery value.
5. **Best-fit line vs table endpoints in worked step (`physics-c-em`):** `content/ap/assessments/physics-c-em/practice-exam.json` (`em-pe-fr3`, part `(c)` `steps[1]`) computes `(7.58 − 1.31)/(3.00 − 0.50)` using raw table endpoints rather than explicit best-fit-line coordinates (key figure `em-pe-f10.svg` properly circles two points on the fitted line, and both give `2.51 mT/A`).
6. **Open-circle fill over polyline (`precalculus`):** `content/ap/figures/precalculus/pc-pe-f2.svg` (`pc-pe-mc05`) draws the `fill="none"` open circle at `(3, 2.5)` directly atop the continuous curve polyline (prompt states `"an open circle at (3, 2.5)"`, so no ambiguity results).
7. **Periodic Table dense-table font size (`chemistry`):** `content/ap/figures/chemistry/ch-ref-f1.svg` uses `7px` atomic weights and `7.5px` atomic numbers (`12px` bold element symbols) to fit all 118 elements within the `682 × 424` / `12 KB` SVG limit; documented transparently as an intentional dense-reference exception to the `≥ 10px` guideline.

### Post-Phase-2 polish applied (2026-12-08)
- **Items 1, 2, and 4 resolved immediately after Phase 2:**
  - Lifted centered titles into a dedicated top header strip (`+20px` viewBox height, body wrapped in `<g transform="translate(0, 20)">`) across all `54` affected `biology` and `environmental-science` SVGs (`80/80` Biology and `54/54` Environmental Science SVGs re-verified admitted by `tools/figure-kit.js check`).
  - Changed `ch-fr-structure-and-bonding-fr1` part `(c)` from `"Solid 1 (SiO₂)"` to `"Solid 1 (EO₂)"` to eliminate the internal subpart clue.
  - Updated `es-pe-f5.svg` `alt` text in `content/ap/assessments/environmental-science/practice-exam.json` from `"about 8.6 mg/L by 50–60 km"` to `"about 7.9 mg/L by 60 km"` to match the plotted curve.
  - Re-verified `node tools/check-ap.js --complete` passes across all `13` courses (`0` problems).

---

## Honest limitations

- **Sampled independent agent audit, not human SME review:** This review documents an independent AI-agent blind spot-check of `45` stratified items (`36 MC + 9 FR`, ~`1.7%` of the `2,673` newly authored items across 9 courses), full-corpus programmatic checks across 100% of assessments/guides/references/SVGs, and direct inspection of `18` guides and all `7` reference sheets. It is **not** human subject-matter expert editorial approval.
- **No empirical exam calibration:** Raw point allocations, suggested times, and difficulty distributions are original Liminal practice conventions and have not been empirically calibrated against live student performance or College Board AP® 1–5 scores.
- **No browser/PDF visual screenshot pass:** SVG safety, `viewBox` bounds, font sizes, label collision estimates, and plotted coordinates were verified programmatically and via XML/geometry inspection rather than Chromium screenshot or printed PDF inspection.
