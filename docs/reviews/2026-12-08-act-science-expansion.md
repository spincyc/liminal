# ACT Science passage-set expansion independent review — 2026-12-08

Independent blind-solve review of the expanded active ACT Science bank (`act-science-0576` through `act-science-0695`) following the [2026-10-03 rebuild](2026-10-03-science-rebuild.md).

## Inventory summary

The active ACT Science inventory expanded from 80 questions across 14 passage sets to **120 original authored questions** across **21 shared passage sets** (three complete 7-passage ACT Science forms):

- **Passage types**: 6 `data-representation` (5 questions each = 30), 12 `research-summaries` (6 questions each = 72), and 3 `conflicting-viewpoints` (6 questions each = 18).
- **Content changes**:
  - Replaced `act-science-p005` (`0596`–`0601`) with an original yeast fermentation set (`wave2_sa2_science_research_a`).
  - Added seven new passage sets (`act-science-p015`–`p021`, IDs `0656`–`0695`): two Data Representation (`wave2_sa2_science_data_b`), four Research Summaries (`wave2_sa2_science_research_c`), and one Conflicting Viewpoints (`wave2_sa2_science_viewpoints_b`).
  - Upgraded SVG figures on existing passages (`p002`, `p006`, `p009`, `p010`, `p012`), bringing rendered-figure coverage to 15 of 21 passages (`p001`–`p006`, `p009`, `p010`, `p012`, `p015`–`p020`).
  - Revised three Hard items on retained passages (`act-science-0584`, `act-science-0607`, `act-science-0611`).
- **Domains**: Interpretation of Data (50), Scientific Investigation (34), Evaluating Scientific Arguments and Models with Evidence (36).
- **Authored difficulty tiers and answer-position balance**: 24 Easy (`[6, 6, 6, 6]`), 68 Medium (`[17, 17, 17, 17]`), 28 Hard (`[7, 7, 7, 7]`); total `[30, 30, 30, 30]`. ACT tiers remain uncalibrated and unavailable for practice filtering or readiness judgments.
- **Scientific contexts**: biology (35), chemistry (32), physics (32), earth-space-science (28).
- **Archive**: `content/archive/act-science.json` (`0001`–`0575`) remains byte-for-byte unchanged against its SHA-256 baseline.

## Independent blind-solve protocol and scope

A separate reviewer agent (`act-science-blind-reviewer-2026-12-08`, distinct from every author lane) reviewed all **115 active questions** whose SHA-256 source-bound fingerprint (`sha256-science-question-v1`) changed or was newly introduced during the expansion (including retained questions re-fingerprinted by passage figure additions or bank-wide answer-position reshuffling). The remaining **5 unchanged questions** (`act-science-0591`, `act-science-0609`, `act-science-0618`, `act-science-0636`, `act-science-0648`) matched their 2026-10-03 source-bound fingerprints and answer keys verbatim and retained their original independent review records.

Protocol executed strictly in order:

1. **Key-stripped extraction**: Extracted only displayed passage fields (`id`, `type`, `title`, `intro`, `content`, `figure`) and displayed question fields (`id`, `passageId`, `stem`, `choices`) for all 115 items, strictly omitting `correctAnswer`, `explanation`, `solutionSteps`, `distractorRationales`, `hint`, `trap`, `strategy`, and `principles`.
2. **Genuine blind solve**: Read every passage, table, SVG figure, stem, and choice across all 21 passages and locked all 115 answers before inspecting any key or teaching field.
3. **Key comparison**: Compared locked blind answers against `content/banks/act-science.json` keys and exact choice strings.
4. **Post-blind teaching-field and figure audit**: Inspected `hint`, `explanation`, `solutionSteps`, `distractorRationales`, `trap`, and `strategy` across all 58 new, replaced, revised, and Hard questions (`p005`, `p015`–`p021`, `0584`, `0607`, `0611`, plus remaining Hard items), and verified across all 120 questions that distractor rationale indices match shuffled wrong choices with no hardcoded A/B/C/D choice letters.

### Blind-solve results by author lane

| Author lane | Passages | Blind-solved (2026-12-08) | Unchanged preserved (2026-10-03) | First-pass key agreement |
| --- | --- | ---: | ---: | ---: |
| `science_data` | `p001`–`p004` | 19 | 1 (`0591`) | 19 / 19 (100%) |
| `wave2_sa2_science_research_a` | `p005` | 6 | 0 | 6 / 6 (100%) |
| `science_research_a` | `p006`–`p008` | 16 | 2 (`0609`, `0618`) | 16 / 16 (100%) |
| `science_research_b` | `p009`–`p012` | 23 | 1 (`0636`) | 23 / 23 (100%) |
| `science_viewpoints` | `p013`–`p014` | 11 | 1 (`0648`) | 11 / 11 (100%) |
| `wave2_sa2_science_data_b` | `p015`–`p016` | 10 | 0 | 10 / 10 (100%) |
| `wave2_sa2_science_research_c` | `p017`–`p020` | 24 | 0 | 24 / 24 (100%) |
| `wave2_sa2_science_viewpoints_b` | `p021` | 6 | 0 | 6 / 6 (100%) |
| **Total** | **`p001`–`p021`** | **115** | **5** | **115 / 115 (100%)** |

Zero key defects, zero ambiguous choices, zero answer-shuffle rationale misalignments, and zero factual contradictions were found across the 115 blind-solved questions.

## Figure, data, and editorial findings

Every plotted coordinate in all 15 SVG figures (`p001`–`p006`, `p009`, `p010`, `p012`, `p015`–`p020`) was verified algebraically against its passage table and axis scale:

- **Plotted graph accuracy**: All 14 data plots (line graphs, calibration curves, and the `p018` grouped bar chart) map table data to exact linear pixel coordinates with matching legends and alt text. `p003` is a labeled force schematic marked `notToScale: true`.
- **Non-blocking polish observations** (no key impact; recorded transparently for future editorial refinement):
  1. `act-science-p019` Figure 1 (left panel schematic): the gas delivery tube path (`M70 106 V78 H198 V215`) drops straight down through the top of the inverted graduated cylinder rectangle rather than routing beneath the cylinder's open mouth inside the water trough. None of `0678`–`0683` depends on tube routing, and the right-panel O₂ evolution plot is exact.
  2. Multi-panel schematics (`p010`, `p017`, `p019`, `p020`): each combines a qualitative apparatus/cross-section schematic (left) with a linearly scaled quantitative plot (right) and sets `notToScale: false`. The quantitative panels are strictly to scale, though the schematics are qualitative.
  3. `act-science-0657` (distractor): one wrong choice refers to `"across the four stations"` where Table 1 has five elevation stations (`0.0`–`4.0 km`). The option is unambiguously wrong on its numerical claim (`13.3°C`), and the key and rationale remain sound.
  4. `act-science-0601` (keyed choice phrasing): describes lactose's `0.5 mL` flat output as `"matched the 0.4 mL controls"`; `"essentially matched"` or `"remained within 0.1 mL of"` would be slightly tighter, though the item is unambiguous and the explanation clarifies the background baseline.

## Gate and test verification

`tools/check-science.js` was updated from the 80-question / 14-passage baseline to the 120-question / 21-passage inventory (`TYPE_COUNTS`, `DOMAIN_COUNTS`, active IDs `0576`–`0695`, and author mapping for replaced `p005` and new `p015`–`p021`) while preserving every structural, reproducibility, archive-hash, SVG-safety, answer-balance, and source-bound review check.

Verification commands run after updating `tools/check-science.js`, `content/science-reviews.json`, and this review record:

- `node tools/check-science.js`: passed with 0 errors (`120 authored questions, 21 passage sets, immutable archive and 120 source-bound independent agent reviews`).
- `node --test test/science-content.test.js test/science-runtime.test.js`: 17/17 tests passed (0 failures).
- `node tools/validate-content.js --complete`: passed (`Validated 3570 questions across 7 sections (complete mode)`).
- `node tools/audit-questions.js --strict`: passed (`5/5 sections pass diagnostic thresholds`; `act-science`: 0 exact duplicates, 0 near duplicates, 120 distinct question shapes across 120 families, longest choice = key 13.3%, shortest choice = key 11.7%, answerable without reading 23.3%, Easy `[6, 6, 6, 6]`, Medium `[17, 17, 17, 17]`, Hard `[7, 7, 7, 7]`).

## Honest limitations

- **Not human editorial approval**: This record documents independent AI-agent blind solving and mechanical/editorial verification only. All 120 active ACT Science questions retain `reviewStatus: "automated-verified"`; human editorial review remains outstanding across the inventory.
- **Not empirical difficulty calibration**: Authored `Easy` / `Medium` / `Hard` labels are uncalibrated estimates and remain excluded from ACT practice filtering and readiness scoring.
- **No browser/print visual rendering pass in this lane**: SVG coordinates and sanitizer safety were checked programmatically and by source geometry inspection rather than Chromium screenshot/PDF rendering.
