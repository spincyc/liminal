# Independent Cold Blind Review — PSAT/NMSQT & PSAT 10 and 13-Course AP® Expansion

- **Date:** 2026-12-09
- **Scope:**
  1. **PSAT/NMSQT® & PSAT™ 10** exam-prep integration (adaptive 98-question / 134-minute practice engine, moderated difficulty mixes, printable HTML & pure-ASCII LaTeX booklets, Learn guide + verified facts, official score & exact NMSC Selection Index `(2 × RW + Math) / 10` logging).
  2. **13 new AP® courses** (expanding Liminal from 13 STEM courses across 4 groups to **26 AP® courses across 7 discipline groups**): `macroeconomics`, `microeconomics`, `english-language`, `english-literature`, `psychology`, `cybersecurity`, `business-personal-finance`, `us-government`, `comparative-government`, `human-geography`, `us-history`, `world-history`, and `european-history` (**200 new assessments**, **3,757 new MC**, **322 new FR**, **186 new guides**, **438 new original SVGs**).
- **Method:** Four independent, read-only cold subagent blind reviews covering every new course and PSAT module:
  - **Review 1:** PSAT/NMSQT & PSAT 10 + 7 AP courses (`macroeconomics`, `microeconomics`, `english-language`, `english-literature`, `psychology`, `cybersecurity`, `business-personal-finance`) — blind-solve of 21 MC + 7 FR, 100%-item sweep, copyright audit, and 233-SVG geometry check.
  - **Review 2A:** 3 AP courses (`us-government`, `comparative-government`, `human-geography`) — blind-solve of 12 MC + 6 FR, 100%-item sweep, constitutional/copyright audit (explicitly confirming zero verbatim reproduction of MLK's *Letter from Birmingham Jail*), and 109-SVG geometry check.
  - **Review 2B:** 2 AP History courses (`us-history`, `world-history`) + independent re-audit of `cybersecurity` P0-1 remediation — blind-solve of 10 MC + 6 FR, 100%-item sweep, copyright audit, and 71-SVG geometry check.
  - **Review 2C:** `european-history` — blind-solve of 4 MC + 2 FR, 100%-item sweep, copyright & translation-date audit, and 40-SVG geometry + `rsvg-convert` PNG visual inspection.
- **Honest limits:** This review is an automated/AI independent blind audit plus static/browser verification, not human educator sign-off or empirical psychometric calibration on student samples. Liminal never converts practice accuracy to 320–1520 PSAT scores, 48–228 NMSC Selection Indexes, or 1–5 AP scores.

---

## 1. Blind-Solve Summary

All 47 MC items and 21 FR items (totaling 68 items across all 13 new AP courses) were stripped of `key`, `answer`, `steps`, `rationale`, `distractorNotes`, `rubric`, and `topics` before solving, committed blind, and then compared against the official keys and rubrics.

| Review Wave | Scope | Blind MC Match | Blind FR Alignment | Blocking (P0) Caught | Major (P1) Caught | Status After Remediation |
| --- | --- | :---: | :---: | :---: | :---: | --- |
| Review 1 | PSAT + `macroeconomics`, `microeconomics`, `english-language`, `english-literature`, `psychology`, `cybersecurity`, `business-personal-finance` | 21/21 (100%) | 6/7 *(1 blocked by P0-1 placeholder)* | 2 | 6 | **All fixed & verified** |
| Review 2A | `us-government`, `comparative-government`, `human-geography` | 12/12 (100%) | 6/6 (100%, 32/32 pts) | 1 | 5 | **All fixed & verified** |
| Review 2B | `us-history`, `world-history`, `cybersecurity` P0-1 re-audit | 10/10 (100%) | 6/6 (100%) | 0 | 4 | **All fixed & verified** |
| Review 2C | `european-history` | 4/4 (100%) | 2/2 (100%, 10/10 pts) | 4 | 4 | **All fixed & verified** |
| **Combined** | **PSAT + all 13 new AP courses** | **47/47 (100%)** | **20/21 → 21/21 post-fix** | **7 → 0** | **19 → 0** | **All P0, P1 & P2 closed** |

---

## 2. Blocking (P0) Defects Caught and Fixed

1. **`cybersecurity` — 952 literal `"<conceptual_placeholder>"` strings (Review 1 P0-1):**
   - *Finding:* All 825 MC `distractorNotes`, all 44 FR part `answer` fields, all 44 FR part `rubric` arrays, and 39 guide `check`/`example` answers contained `"<conceptual_placeholder>"`.
   - *Fix & Re-Audit:* Replaced all 952 strings with item-specific technical distractor notes (825/825 globally unique, 66–136 chars), full stimulus-correlated DSA model responses (44 parts), 132 atomic 1-pt rubric criteria, and 39 guide answers. Independently verified clean in Review 2B (`0` placeholders, `0` duplicates, `0` stimulus/rubric drift, 2/2 blind DSA FR match). Also hardened `tools/check-ap.js` (with unit tests in `test/ap-check.test.js`) to reject unresolved placeholders (`<...placeholder...>`, `TODO`, `TBD`, `FIXME`) and duplicate per-item `distractorNotes` across all 26 courses (differentiating 2 legacy duplicates in `ab-u4-mc07` and `csa-peb-mc39`).
2. **`business-personal-finance` — Official calculator policy mismatch (`"any"` vs. `"four-function"`, Review 1 P0-2):**
   - *Finding:* `content/ap.json` and all 13 assessments permitted `"any"` (scientific/graphing) calculator, whereas College Board's official AP® Business with Personal Finance policy permits a **four-function calculator only** (built-in Desmos 4-function in Bluebook; handheld scientific/graphing prohibited).
   - *Fix:* Updated `content/ap.json`, all 13 assessments, and BPF guides to `"four-function"` only, and added multi-entry compound-factor reference notes on the 7 multi-period compounding/APY MC items (`nt >= 10`) so every calculation is authentically solvable with a four-function calculator.
3. **`human-geography` — Off-canvas Demographic Transition Model SVG (Review 2A P0-1):**
   - *Finding:* `content/ap/figures/human-geography/hg-geographic-models-and-formulas-g1.svg` plotted stage coordinate `x = 62 + stage * 454` instead of `62 + (stage / 5) * 454`, clipping Stages 2–5 completely outside `viewBox="0 0 540 310"`.
   - *Fix:* Fixed the stage scaling divisor and regenerated all 58 Human Geography SVGs with zero overlaps/clips (`58 figures admitted`).
4. **`european-history` — Verbatim post-1930 copyrighted speech (Review 2C P0-1):**
   - *Finding:* `fr-document-based.json :: eh-fr-document-based-s2` Document 1 reproduced four sentences verbatim from Winston Churchill's 1946 Zurich address (still under copyright).
   - *Fix:* Converted Document 1 (Churchill 1946) and Document 5 (de Gaulle 1963) to crisp unquoted Liminal Historical Summaries and updated linked rubric/model commentary.
5. **`european-history` — 12 post-1930 copyrighted modern English translations (Review 2C P0-2):**
   - *Finding:* Twelve stimuli attributed to pre-1931 authors lifted post-1930 copyrighted translations (Griffin 1992, Forbes 1948 / Caponigri 1956, Battles 1960, Drake 1957, C. L. R. James 1938, Lawrence/Mayer 1958, Rosen 1978, Tooley 1955, Singleton 1959, Radice 1971, Smith/Nisbet 1970, Jacobs 1931).
   - *Fix:* Converted all 12 stimuli into clean unquoted Liminal Historical Summaries and scrubbed all translated snippets from linked prompts, rationales, and `distractorNotes`.
6. **`european-history` — 6 SVGs with hard clipping, swatch collisions, or misattributed data labels (Review 2C P0-3):**
   - *Finding:* Clipped legend swatch (`eh-peb-f4.svg`), clipped banners (`eh-fr-document-based-g1.svg`), legend/border collisions (`eh-fr-document-based-f1.svg`), mispositioned 1973 milestone marker (`eh-mixed-4-f1.svg`), colliding `"1929–30 Slump"` & x-axis labels (`eh-peb-f3.svg`), and Germany's `"18.9"` sitting atop Great Britain's unlabeled `21.5` circle (`eh-u6-f1.svg`).
   - *Fix:* Regenerated all 40 `european-history` SVGs (fixing all P0-3, P1-2, and P2-1 charts/maps/guides), verified `0` errors/warnings under exact DejaVu Sans metrics, and visually confirmed rendered PNGs via `rsvg-convert` (`40 figures admitted`).
7. **`european-history` — WWI "Berlin Blockade" anachronism & fabricated Betty Harris quote in DBQ rubric (Review 2C P0-4):**
   - *Finding:* `mixed-1.json :: eh-mixed-1-s6` titled a 1914–1918 WWI economic mobilization summary `"Decree of the Berlin Blockade"`; `practice-exam-b.json :: eh-peb-s22` Doc 3 appended an invented sentence (`"I wish Parliament would forbid women from working underground."`) to Betty Harris's 1842 testimony and cited it in `eh-peb-fr4`'s HIPP rubric.
   - *Fix:* Retitled `eh-mixed-1-s6` accurately as WWI Total-War Economic Mobilization; replaced `eh-peb-s22` Doc 3 with strictly verified verbatim 1842 Royal Commission testimony of Betty Harris and re-anchored `eh-peb-fr4`'s HIPP rubric/answer on her sworn testimony to Parliamentary sub-commissioners catalyzing the Mines Act of 1842.

---

## 3. Major (P1) and Minor (P2) Defects Caught and Fixed

- **PSAT/NMSQT & PSAT 10 (Review 1 P1-6, P2-2):** Added National Merit Scholarship Corporation and `PSAT/NMSQT®` / `PSAT™ 10` trademark disclaimers to `src/learn.html` and both HTML and pure-ASCII LaTeX covers in `src/lib/booklet.js`; added implied-section-range validation `[160, 760]` to `cleanPsatOfficialScore` in `src/lib/progress.js` with regression tests in `test/psat.test.js`.
- **Economics & BPF (Review 1 P1-1..P1-5, P2-1, P2-3):** Fixed all 75 clipped/overlapping SVGs across `microeconomics` (58), `macroeconomics` (12), `english-literature` (3), and `psychology` (2) (`0` remaining clips/overlaps; `168 figures admitted`); removed numerical spoilers from 7 Macro/Micro FR multi-part stems; fixed `mic-fr-cost-curves-and-market-structures-fr1(c)` to require `Q_2 < 80` rather than uncomputable `Q_2 = 50`; sorted 19 unordered pure-numeric MC items (10 Macro, 9 BPF) strictly ascending and rebalanced `business-personal-finance/unit-4.json`; tightened `bpf-peb-f2` alt text.
- **US Gov, Comp Gov & Human Geography (Review 2A P1-1..P1-5, P2-1..P2-5):** Fixed UNCLOS legend overlap (`hg-peb-f3.svg`), all 11 line-chart axis/tick collisions and 5 clipped titles in `human-geography`, `usgov-u1-f1.svg` Block Grants x-axis labels, `cgov-u2-f1.svg` arrow gap, `hg-u7-f2.svg` label spacing, linear NIR axis in `hg-review-u2-g1.svg`, and 100%-normalized pyramid archetypes in `hg-geographic-models-and-formulas-g2.svg`; fixed `hg-u2-f3` / `unit-2.json` working-age sum (`61.9%` → `61.5%`); added explicit `"6 percentage points wider"` comparative clause to `cgov-pe-fr2(b)`; aligned `"near-replacement TFR (2.0)"` and `"four equal-workforce regional quadrants"`; re-bracketed pure-numeric MC items in `human-geography` (extremes 65% → 35%) and `comparative-government` (`C=10, B=1` → `C=6, B=5`).
- **History & Cybersecurity (Review 2B P1-1..P1-4, P2-1..P2-5; Review 2C P1-1..P1-4, P2-1..P2-2):**
  - Fixed 16 SVGs across `us-history` (10), `world-history` (3), and `cybersecurity` (3) (`71 figures admitted`, 0 overlaps/out-of-bounds).
  - Fixed Bolívar Angostura title (`wh-fr-short-answer-s2`), Jules Ferry date (`1884` → `July 1885`), Bismarck date (`March 1884` → `May 1884`), post-1450 examples for `eh-u1-fr1(b)` / `eh-peb-fr5`, WWI defense-spending phrasing (`1.93×`/`2.00×`), Slovenia non-aligned Yugoslavia precision (`eh-peb-mc53`), Kipling 1899 Philippine-debate HIPP nuance (`eh-pe-fr4`), `ush-mixed-2-mc14` in-table agency pairs, 4 minor `cybersecurity` items (`cyb-peb-mc49`, `cyb-peb-mc37`, `cyb-u1-mc11`, `cyb-fr-hardening-and-policies-fr1(a)`), and 3 `european-history` workshop guide spoiler checks.
  - Properly labeled adapted public-domain excerpts in `us-history`, converted synthetic first-person quotes in `world-history` and `european-history` into unquoted Liminal Historical Summaries, stripped context-line answer giveaways, and replaced cartoonish/anachronistic distractors in `european-history`.
  - **Psychometric MC anti-tell calibration across all 3 AP History courses (975 MC items):**
    - `us-history`: `uniqueShortest` `46.0% → 23.5%` (max file `26.7%`), `uniqueLongest` `13.6% → 20.7%`, length ratio `0.999`, extreme-cue distractors `12.0% → 0.0%`.
    - `world-history`: `uniqueLongest` `4.6% → 20.3%`, `uniqueShortest` `18.2% → 22.5%`, length ratio `1.001`, extreme-cue distractors `17.6% → 0.0%`.
    - `european-history`: `uniqueShortest` `54.8% → 22.8%`, `uniqueLongest` `5.8% → 20.3%`, avg char rank `2.52`, length ratio `0.998`, extreme-cue distractors `15.9% → 0.0%`, zero-knowledge heuristic `59.7% → 24.2%`.

---

## 4. Verified Final Totals Across All 26 AP® Courses

| Metric | Prior 13 AP STEM | Added 13 AP Courses | All 26 AP® Courses |
| --- | ---: | ---: | ---: |
| Discipline groups | 4 | +3 (`english`, `economics-business`, `history-social`) | **7** |
| Assessments | 246 | +200 | **446** |
| Multiple-choice items | 3,799 | +3,757 | **7,556** |
| Free-response items | 537 | +322 | **859** |
| Exam-prep guides | 217 | +186 | **403** |
| Reference sheets | 9 | 0 (`reference: null` for all 13) | **9** |
| Original SVG figures | 1,040 | +438 | **1,478** |
| Sources / Standards in `content/ap.json` | 48 / 521 | +38 / +428 | **86 / 949** |
