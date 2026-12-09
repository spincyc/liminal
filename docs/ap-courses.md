# AP courses

Liminal's courses for AP® exams cover 26 AP® courses across seven discipline
groups: Mathematics (Precalculus, Calculus AB, Calculus BC, Statistics),
Computer Science & Cybersecurity (Computer Science Principles, Computer Science
A, Cybersecurity), Physics (Physics 1, Physics 2, Physics C: Mechanics, Physics
C: Electricity and Magnetism), Biology, Chemistry & Environmental Science
(Biology, Chemistry, Environmental Science), English (English Language, English
Literature), Economics & Business (Macroeconomics, Microeconomics, Business with
Personal Finance), and History & Social Sciences (Psychology, U.S. Government &
Politics, Comparative Government & Politics, Human Geography, U.S. History,
World History: Modern, European History). Every course carries a 36-week course
plan, unit tests, full-length printable practice exams, and an exam-preparation
layer; four courses (`calculus-ab`, `calculus-bc`, `physics-1`, and
`physics-c-mechanics`) also carry full 36-week weekly coursework. This document
is the content contract for both AP weekly coursework and the generalized AP
assessments, guides, references, and figures. The general weekly contract in
[weekly coursework](weekly-coursework.md) still applies. Unit tests, practice
exams, guides, and references use their own document types, documented in
[Assessments and the AP pages](#assessments-and-the-ap-pages).

AP® and Advanced Placement® are trademarks registered by the College Board, which is not affiliated with, and does not endorse, this website.

## Identity and files

| Item | Value |
| --- | --- |
| Track | `ap` (registry entry in `src/lib/weekly.js`, `NAMED_TRACKS.ap`) |
| Courses (26, in canonical order) | `precalculus` (`PC`/`pc`), `calculus-ab` (`AB`/`ab`), `calculus-bc` (`BC`/`bc`), `statistics` (`ST`/`st`), `computer-science-principles` (`CSP`/`csp`), `computer-science-a` (`CSA`/`csa`), `cybersecurity` (`CYB`/`cyb`), `physics-1` (`P1`/`p1`), `physics-2` (`P2`/`p2`), `physics-c-mechanics` (`CM`/`cm`), `physics-c-em` (`EM`/`em`), `biology` (`BIO`/`bio`), `chemistry` (`CH`/`ch`), `environmental-science` (`ES`/`es`), `english-language` (`ELANG`/`elang`), `english-literature` (`ELIT`/`elit`), `macroeconomics` (`MAC`/`mac`), `microeconomics` (`MIC`/`mic`), `business-personal-finance` (`BPF`/`bpf`), `psychology` (`PSY`/`psy`), `us-government` (`USGOV`/`usgov`), `comparative-government` (`CGOV`/`cgov`), `human-geography` (`HG`/`hg`), `us-history` (`USH`/`ush`), `world-history` (`WH`/`wh`), `european-history` (`EH`/`eh`) |
| Discipline groups (7) | `mathematics` (Precalculus, Calculus AB, Calculus BC, Statistics), `computer-science` (Computer Science & Cybersecurity: CSP, CSA, Cybersecurity), `physics` (Physics 1, Physics 2, Physics C: Mechanics, Physics C: E&M), `sciences` (Biology, Chemistry, Environmental Science), `english` (English Language, English Literature), `economics-business` (Macroeconomics, Microeconomics, Business with Personal Finance), `history-social` (Psychology, U.S. Government & Politics, Comparative Government & Politics, Human Geography, U.S. History, World History: Modern, European History) |
| Weekly courses (`hasWeekly: true`) | `calculus-ab`, `calculus-bc`, `physics-1`, `physics-c-mechanics` (`NAMED_TRACKS.ap.weeklyCourses`); the remaining 22 courses set `hasWeekly: false` |
| Plan | `content/ap.json`, built to `content/ap-plan.js` (`LIMINAL_AP_PLAN`) and `content/ap-plan.json` |
| Weekly course | `content/weekly/ap/<courseId>.json` (for `hasWeekly: true` courses): `trackId: "ap"`, `courseId`, no `grade` |
| Figures | Weekly: `content/weekly/figures/ap/<courseId>/<figureId>.svg`; Assessments/guides/references: `content/ap/figures/<courseId>/<figureId>.svg` |
| Routes | `weeks.html#ap/<courseId>/<week>` (when `hasWeekly: true`); year-plan and hub links go to `ap.html#group/<group>`, `ap.html#<courseId>`, and `ap.html#<courseId>/<unitId>` |
| Context line | "Prepares for the AP® exam · flexible placement" |
| IDs | items `<prefix>-<segment>-mcNN` / `-frN` (weekly: `<prefix>-wNN-aN`), figures `<prefix>-<segment>-fN` (guides: `-gN`; references: `<prefix>-ref-fN`) |

`content/ap.json` follows the named-plan contract shared with
`content/high-school-math.json`: `version: 1`; `track { id: "ap", title,
description, scopeNote }`; `sources` (each with `id`, `title`, `publisher`,
`edition`, `note`, an HTTPS `url` and an `accessed` date); `standards` (each
with `id`, `label`, `sourceId`, `locator`, `gradeBand`, and `kind` of
`content`, `editorial-objective`, `practice` or `extension`); and all 26
courses in canonical order. Each course declares metadata driving the engine,
UI, and validator: `group`, `topicPrefix` (2–5 uppercase characters),
`itemPrefix`, `topicStyle` (`"ced"` or `"editorial"`), `hasWeekly` (boolean),
optional `choiceCount` (`4` default or `5` for five-choice `A–E` exams:
`macroeconomics`, `microeconomics`, `human-geography`), `calculators` (allowed
calculator policy list, including `"four-function"`), `investigationMode`
(`"lab-science"`, `"performance-task"`, `"essay-self-scored"`, or `null`),
`sourceIds` (explicit list of cited source IDs rendered on the course page),
optional `extraUnitStandards` (for example, `CM.TOOLKIT` on
`physics-c-mechanics` Unit 1), optional `reference` (`{ id, label }` or
`null`), and optional `frTypes` (`{ [code]: { label, points, minutes } }`).
Each course also carries `title`, `scopeNote`, `nextStep`, `prerequisites`,
`outcomes`, and `units` totalling 36 weeks.

A content unit has `id` (`u<n>`), `unit` (`n`), `title`, `weeks`, `focus`,
`bridge`, `learning`, `standards`, `activities`, `evidence`, `mcWeight`,
and `test`. Content units need not start at Unit 1: Physics 2
uses `u9`–`u15` and Physics C: Electricity and Magnetism uses `u8`–`u13`
(consecutive integers matching College Board's numbering). A unit may also set
`assessed: false` and `mcWeight: null` when taught in the 36-week plan but not
assessed on the AP® exam (Precalculus Unit 4: Functions Involving Parameters,
Vectors, and Matrices; Business with Personal Finance Unit 5: Strategic
Decision-Making and Wealth Building); unassessed units keep their unit test
(`unit-4` / `unit-5`) and weeks, but are excluded from `practiceExam.mcByUnit`
and `prep.reviews`.

CED topics for Calculus AB, Physics 1, and Physics C: Mechanics use numeric IDs
with kind `content` (`AB.1.2`, `P1.8.4`, `CM.2.9`). Calculus BC and the 22
exam-prep courses use descriptive Liminal editorial checklists with kind
`editorial-objective` (`BC.10.ENDPOINT_TESTS`, `ST.1.EXPLORE_ONE_VAR`,
`CSA.4.ARRAYLIST_ALGS`, `BIO.6.GENE_REGULATION`, `ELANG.1.EXIGENCE_AUDIENCE_PURPOSE`,
`USH.3.REVOLUTION_INDEPENDENCE`, etc.) sourced strictly from
College Board's public HTML course and exam overview pages; they are not
official numbered CED topics. Review and synthesis/beyond objectives
(`<PREFIX>.REVIEW`, `<PREFIX>.BEYOND` / `<PREFIX>.SYNTHESIS`) describe the
editorial final unit and do not serve as assessment topic tags. Every standard
is mapped by some unit, and every week's `standards` lie within its unit.

The AP track is in the release inventory (`inventory: true`). `check-weekly
--complete` requires the four `weeklyCourses` (`calculus-ab`, `calculus-bc`,
`physics-1`, `physics-c-mechanics`), while `check-ap [--course <id>] [--complete]`
validates all 26 courses (or one targeted course).

BC is a complete first-calculus course with a precalculus prerequisite, not an
AB sequel. Its 30 instructional weeks include the AB foundation, additional
integration and differential-equation work, parametric/polar/vector functions,
and sequences and series. Two review weeks precede the week-33 practice exam;
remediation and investigations follow. Align this teaching sequence with the
learner's actual examination calendar. Selected original AB material is adapted
inside the separately authored BC course; no runtime fragment-hydration system
is introduced. The actual examination's AB subscore is not estimated from
Liminal points.

## Weekly fields used by AP courses

All are optional fields of the weekly contract; the
[field table](weekly-coursework.md#optional-fields) is canonical.

- **Figures:** declare each figure on its week as `{ id, alt, caption?,
  notToScale? }` and reference it from `figureIds` (given, shown to students),
  `answerFigureIds` (key only: completed sketches, free-body diagrams, graphs
  students draw) or the week's `explanationFigureIds`. Alt text describes what
  is drawn; for a given figure it must not reveal the answer.
- **Multiple choice:** exactly four `choices` and a `key` letter `A`–`D`;
  `answer` and `steps` still explain the correct choice. Distractors differ
  from the key by more than rounding.
- **Free response:** `points` and an original `rubric` of
  `{ points, criterion }` rows summing to `points`. Rubrics award points for
  reasoning, not only final answers. Students see the point value; the rubric
  appears only in keys.
- **Calculator policy:** every AP worksheet sets `calculator`. Calculus uses
  `none` or `graphing`, matching the exam's split. Physics uses `any`
  (four-function, scientific or graphing, as on the exam). `scientific` is
  available for sheets that need only that.
- **Suggested time:** `minutes` on each sheet, sized for the items and the
  exam's pace.
- **Tables:** data and value tables are pipe tables in item or explanation
  text (see the weekly contract).

Student views and exports never contain keys, rubrics, answers, steps or
answer-only figures; `test/weekly-ap.test.js` and `test/weekly-ui.test.js`
enforce this.

## Figures

Make figures with the figure kit (`tools/lib/figure-kit.js`, tooling only)
from a script in your scratch directory, and commit only the SVG files:

```js
const K = require("<repo>/tools/lib/figure-kit");
const G = K.graph({ xMin: 0, xMax: 6, yMin: -2, yMax: 8, xName: "t (s)", yName: "v (m/s)" });
K.save("content/weekly/figures/ap/physics-1/p1-w03-f1.svg",
  K.svg(G.width, G.height, G.grid(), G.axes(), G.piecewise([[0, 0], [2, 6], [6, 6]])));
```

Or put `module.exports = K => ({ "p1-w03-f1": … })` in a spec file and run
`node tools/figure-kit.js build <spec.js> content/weekly/figures/ap/physics-1`.
`node tools/figure-kit.js check <file|dir>` admits existing files, and
`node tools/figure-kit.js gallery <dir>` renders a sample of every primitive.

| Group | Kit functions |
| --- | --- |
| Graphs (data coordinates) | `graph()` returning `grid`, `axes`, `curve`, `piecewise`, `segment`, `point`, `label`, `vline`, `hline`, `arrow`, `tangent`, `area` (between curves), `riemann` (`left`, `right`, `mid`, `trap`), `slopeField`; `piText` for radian ticks; `timeGraph()` for position, velocity and acceleration against time; `numberLine()`; `blankGrid()` for student plots |
| Mechanics (pixels) | `block`, `incline` (returns block position and slope directions for forces), `spring`, `pulley`, `rope`, `pendulum`, `fbd`, `vector`, `components`, `circularMotion`, `disk`, `rod`, `curvedArrow` (torque, rotation), `angleArc`, `dimension`, `ground`, `ceiling`, `wall`, `hatch` |
| Fluids and energy | `container` (with a floating or submerged object), `pipe` (narrowing flow), `barChart` (energy or momentum bars, blank columns allowed) |
| Low level | `svg`, `line`, `polyline`, `polygon`, `circle`, `rect`, `path`, `text` (`F_N`, `v_{0x}`, `x^2` sub/superscripts), `arrow`, `head`, `group` |

Admission (`tools/lib/weekly-figures.js`, run by the build) requires a
loss-free round trip through the renderer's allow-list, `currentColor` paint,
a positive `viewBox`, at most 12 KB per file, and the reference rules in the
weekly contract. Keep labels at least 12 px, mark figures that are not to
scale with `notToScale`, and inspect every figure as rendered (light and dark,
and printed) before committing. A course file, with its figures inlined, stays
within 2.5 MB.

## Conventions

State these in sheet directions where they matter:

- **Units:** SI throughout; every numeric physics answer carries a unit.
- **Gravity:** g = 9.8 m/s², or 10 m/s² only when an item says so.
- **Signs:** every vector problem states its positive direction.
- **Significant figures:** givens carry 2–3 significant figures; answers carry
  the givens' precision; keys accept ±1 in the last digit.
- **Calculus:** angles in radians; exact answers in no-calculator work; three
  decimal places in calculator work.
- **Notation:** plain-text math per the weekly contract (Unicode minus,
  `x^2`, no LaTeX).
- **Physics C: Mechanics** assumes calculus is studied alongside it: week 1 is
  a calculus toolkit, and later weeks teach the calculus they need in physical
  context before AB covers it.

## Sources and claims

- Authors and reviewers receive only course/unit/topic scope metadata from
  `content/ap.json` and sourced HTML overview/exam-format facts. BC's detailed
  checklist remains explicitly editorial. Never give them,
  or quote, College Board course and exam description PDFs, released or
  sample questions, scoring guidelines, or equation sheets. College Board does
  not permit its copyrighted content to be used with generative AI.
- All items, data, contexts, rubrics and the physics formula references are
  original. No close paraphrases of released questions and no recognizable
  released free-response scenarios or data.
- No score predictions, no 1–5 conversions, and no "pass" or "5" promises.
  Practice materials report raw points only, labeled as practice.
- Never claim a Liminal course is an authorized AP course (that requires the
  AP Course Audit) or that it earns credit.
- **Lab-science requirement (`investigationMode: "lab-science"`):** Official AP®
  Physics (1, 2, C: Mechanics, C: E&M), Biology, Chemistry, and Environmental
  Science courses require 25% of instructional time in hands-on laboratory or
  field work. Liminal's paper investigations and experimental-design questions
  do not satisfy that requirement, the AP Course Audit, or college lab-credit
  evidence; say so wherever investigations or EDA items appear.
- **Performance tasks (`investigationMode: "performance-task"`):** For
  AP® Computer Science Principles (Create Performance Task) and AP® Business
  with Personal Finance (Business Canvas project and Business Canvas Validation),
  Liminal's sample references and practice prompts are standalone preparation
  only and do not replace a student's own original project or submission.
- **Self-scored analytical and essay rubrics (`investigationMode: "essay-self-scored"`):**
  For English Language, English Literature, Psychology, U.S. Government & Politics,
  Comparative Government & Politics, Human Geography, U.S. History, World
  History: Modern, and European History, analytical, SAQ, DBQ, LEQ, AAQ/EBQ, and
  essay rubrics are for self- or teacher-guided practice only, not official
  College Board readers, and give no score conversion or prediction. Course-level
  notices (`labNote` / `notice`) render on course plans, exam-prep pages, and
  student/key assessment headers.
- Use the marks only to refer to the exams: as adjectives, never possessive or
  plural, with ® on first use, smaller than the Liminal name, and titles that
  identify Liminal as the source ("Course for AP® Calculus AB"). Every page
  and export that uses the marks carries the exact disclaimer above. The
  weekly reader adds it to its footer whenever AP courses are listed, and
  every AP worksheet export carries it.

## Assessments and the AP pages

### Files

| Path | Holds |
| --- | --- |
| `content/ap.json` | Plan metadata for the `ap` track: sources, standards, and all 26 AP® courses in canonical order. Each course declares its engine/UI metadata (`group`, `topicPrefix`, `itemPrefix`, `topicStyle`, `hasWeekly`, optional `choiceCount`, `calculators`, `investigationMode`, `sourceIds`, optional `extraUnitStandards`, `reference`, `frTypes`), `units` (named-plan contract plus `unit`, `mcWeight`, `test`, optional `assessed: false`), a 36-entry `schedule` (`week`, `unitId`, `title`, `standards`, optional `assessment` and `investigation`), the `exam` block (May 2027 format, `sourceId`, `checked`, optional part `title`/`weight`/`frTypeCounts`), `blueprints`, and `prep` ([exam preparation](#exam-preparation)). The weekly build validates it as the named plan and writes `content/ap-plan.js` (`LIMINAL_AP_PLAN`) and `content/ap-plan.json`. |
| `content/ap/assessments/<course>/unit-<n>.json`, `practice-exam.json` | One unit test per content unit (using the course's real unit numbers, e.g. `unit-9`..`unit-15` for Physics 2, `unit-8`..`unit-13` for Physics C: E&M) and practice exam forms (`practice-exam.json`, `practice-exam-<b…>.json`), plus `mixed-<n>.json` and `fr-<archetype>.json`. |
| `content/ap/guides/<course>/<id>.json` | Exam-prep guides (`liminal-ap-guide` v1): strategy guides, unit reviews (`review-u<n>` for each assessed unit), and free-response workshop guides. |
| `content/ap/figures/<course>/<figureId>.svg` | Assessment, guide, and reference figures, admitted by `tools/lib/weekly-figures.js` (loss-free sanitizer round trip, `currentColor`, `viewBox`, 12 KB). Kept apart from weekly figures so each build's orphan check owns one directory. |
| `content/ap/references/<course>.json` | Original Liminal reference sheets (Physics formula sheets, Statistics formulas & distribution tables, CSP pseudocode reference, CSA Java Quick Reference, Biology equations & formulas, Chemistry equations/constants & periodic table). Supports legacy `{ relation, meaning, units }` groups, general `{ columns, rows }` tables, and optional `figures` (`<prefix>-ref-f<n>.svg`). |
| `src/lib/ap-assessment.js` | AP policy/model (`LiminalAp`): 26-course / 7-group registry, 4- and 5-choice MC helpers (`choiceCountFor`, `lettersFor`), `"four-function"` calculator policy, multi-part FR validation, projections, tallies, multi-select & stimulus support, blueprint and key checks, prep IDs and refs, guide checks, claims lint, routes. Ordering, projection mechanics and typed outcomes use the [shared assessment platform](assessment-platform.md). |
| `tools/check-ap.js` | Validator (`node tools/check-ap.js [--course <id>] [--complete]`); `tools/build-ap.js` writes `dist/content/ap.js` (`LIMINAL_AP`: index of assessments, guides and references) and `dist/content/ap/**` (with SVGs inlined into assessments, guides, and references). |
| `src/ap.html`, `src/app/ap.js`, `src/app/ap-render.js`, `src/styles/ap.css` | The page (7-group discipline hub, 7-`<optgroup>` `<select>` course bar, plan, prep, 4/5-choice booklet, FR source-packet stimuli, key, guide, reference). |

### Assessment contract (`liminal-ap-assessment` v1)

```
{ format, version: 1, courseId, id: "unit-<n>" | "practice-exam" | "practice-exam-<b…>" | "mixed-<n>" | "fr-<archetype>",
  kind: "unit-test" | "practice-exam" | "mixed-set" | "fr-set", unitId: "u<n>" (unit tests only),
  title, author, directions,
  figures?: [{ id, alt, caption?, notToScale? }],
  stimuli?: [{ id, title?, text, figureIds? }],
  sections: [{ id: "I" | "II", title, kind: "mc" | "fr",
    parts: [{ id: "A" | "B", title?, minutes, calculator, directions, items }] }] }
```

- **Multiple choice (4-choice `A–D`, 5-choice `A–E`, and multi-select):** `{ id, prompt, choices[4|5], select?: 1 | 2, key: "A"–"E" | ["A"–"D", "A"–"D"], rationale, distractorNotes?: { <each wrong letter>: text }, topics, stimulusId?, figureIds?, answerFigureIds? }`. Courses with `choiceCount: 5` (`macroeconomics`, `microeconomics`, `human-geography`) require 5 distinct choices (`A–E`), 4 wrong-letter `distractorNotes`, and `10–30%` key-letter balance; all other 23 courses use 4 choices (`A–D`), 3 wrong-letter `distractorNotes`, and `15–35%` balance. When `select: 2` (used for AP CSP choose-two items), `key` is an array of 2 distinct letters in ascending order; scoring awards 1 raw point for an exact unordered set match (0 otherwise).
- **Shared & FR-level stimuli:** Documents with set-based questions (Biology, Chemistry, Environmental Science, Statistics, CS, English, History, Business) or multi-source free-response prompts (7-document History DBQ packets, 6-source English Language Synthesis packets, Poetry/Prose passages, Cybersecurity log/firewall/policy packets, Business case studies) may declare `stimuli: [{ id, title?, text, figureIds? }]` and attach `stimulusId` on items referencing that block. The renderer prints `"Questions N–M refer to the following information."` (or `"Question N..."` for single/FR stimuli) above the item in student copies and right before the FR prompt in keys, using page-breakable prose print styling (`ap-stimulus-fr`) for long FR source packets. `studentCopy()` and `keyCopy()` automatically include figures referenced by `stimuli`.
- **Free response:** `{ id, prompt (shared stimulus), type?, context? (calculus: real-world context), topics, stimulusId?, figureIds?, answerFigureIds?, parts: [{ label: "a", "b", …, prompt, points, rubric: [{ points, criterion }], answer, steps[≥1], figureIds?, answerFigureIds? }] }`. Typed FR courses validate `item.type` and its point value against `course.frTypes` / `blueprint.frTypes`, and support `blueprint.frTypeCounts`, per-part `frTypeCounts` (e.g., May 2027 History Section II Part A `{ SAQ: 3 }` and Part B `{ DBQ: 1, LEQ: 1 }`, both `calculator: "none"`), and `frSet.singleType` (`true` for single-archetype workshops, `false` for mixed Long/Short sets). `frSetProblems` validates part calculator sequences as subsequences of the course's exam Section II parts, admitting both single-part workshops and multi-part shared-policy sets.
- **Shared item model:** `prompt`, `choices`, `key`, `points`, `rubric`, `answer`, `steps`, `figureIds` and `answerFigureIds` mean what they mean on weekly worksheet items. Multiple choice is worth 1 point (including `select: 2`); a free-response item is worth the sum of its parts.
- **IDs:** items `<prefix>-<segment>-mcNN` / `-frN`, numbered as printed (multiple choice 1…n across Section I, free response 1…m across Section II); shared stimuli `<prefix>-<segment>-sN`; figures `<prefix>-<segment>-fN` (guide figures `<prefix>-<guideId>-gN`; reference figures `<prefix>-ref-fN`). The segment is `u<n>` for unit tests and `pe` for the practice exam; the [exam-preparation kinds](#assessment-kinds-and-ids) add theirs.
- **Calculator:** allowed policies come from `course.calculators` (`none`, `four-function`, `scientific`, `graphing`, `any`).
- **Plain text & safe code blocks:** text contains no HTML/SVG markup or LaTeX delimiters and renders through `LiminalRender.renderText` with math typesetting. Fenced code blocks (` ``` ` … ` ``` `) and inline code spans (`` `...` ``) render strictly via `textContent` (`<pre class="lm-code"><code>` / `<code class="lm-code-inline">`), bypassing math tokenization so Java generics (`ArrayList<String>`), division operators (`a / b`), and CSP pseudocode (`a MOD b`, `x <- y`) never turn into stacked fractions. The plain-text validator admits Java/generic type syntax (`ArrayList<String>`, `Comparable<T>`) while strictly rejecting HTML/SVG tags (`<div>`, `<script>`, `<a href=...>`, `<img ...>`, `<svg>`, `<!--`, `<!doctype`).
- **Primary topic:** the first topic of an item is its primary topic and decides the unit in blueprints and tallies.

### Validator rules (`node tools/check-ap.js [--course <id>] [--complete]`)

Always:

- **Plan:** all 26 courses in canonical order (`LiminalAp.COURSES`); consecutive content units (`u1…`, or `u9…u15` for Physics 2 and `u8…u13` for Physics C: E&M) plus the editorial review unit totalling 36 weeks; each content unit's standards match its unit objectives (plus any `extraUnitStandards`, e.g., `CM.TOOLKIT` on `physics-c-mechanics` u1); every standard is mapped; every source in `sources` is cited by at least one course's `sourceIds` or standard (no orphan sources); each schedule week's standards belong to its unit; every content objective appears in a week; each unit's test sits in its last week and the practice exam in week 33; `lab-science` units each have an investigation week and carry the 25% lab disclaimer; `performance-task` (CSP, Business with Personal Finance) carries its project disclaimer; `essay-self-scored` courses carry the self-/teacher-scored rubric disclaimer; optional `choiceCount` matches `LiminalAp.choiceCountFor(course.id)`; courses with a `reference` declare `{ id, label }`; course titles read "Course for AP® …"; `notice` is the exact disclaimer; sources have HTTPS URLs and accessed dates; `practiceExam.mcByUnit` covers only `assessed !== false` units, totals the exam's MC count, and satisfies each unit's framework weighting (strict `[ceil(lo·MC/100), floor(hi·MC/100)]` whenever feasible, relaxing by at most 1 integer bound only when integer rounding prevents the strict bounds from summing to `MC`, as in Physics 2 and Chemistry).
- **Each assessment:** format, path-matching `courseId`/`id`, kind and `unitId`; IDs as above; four or five distinct choices matching `choiceCountFor(course)`; valid single or `select: 2` key; rationale; distractor notes covering exactly the wrong letters (`A–D` or `A–E`); valid `stimuli` and `stimulusId` links; topics matching the course's `topicPrefix` and `topicStyle` (`ced` or `editorial`); typed FR codes and points; parts labeled a, b, c…; rubric rows sum to each part's points; `lab-science` EDA items carry a paper-simulation lab disclaimer; figures declared once, used, present on disk and admissible; given and answer-only figure sets disjoint; alt text does not contain the keyed choice; plain text (Java generics allowed, HTML/SVG tags rejected).
- **Blueprint (`LiminalAp.blueprintProblems`):** validates section/part counts, calculators, timing, `multiSelectCount`, `frPoints` / `frTypes` / `frTypeCounts` (both section-wide and per-part) / `distinctFrTypes` / `oneOfEachFrType` / `singleType`, `minContextFr`, unit-test topic bounds, and practice-exam `mcByUnit`.
- **Key balance (`LiminalAp.keyBalance`):** each letter keys 15–35% of 4-choice (or 10–30% of 5-choice) multiple-choice key slots; among single-select items, the key is the unique longest choice in at most 40%.
- **Duplicates:** no displayed item (normalized prompt, choices in any order, figure drawings, FR part prompts) repeats across a course's assessments, guides, or weekly items, and no non-figure MC prompt (≥30 normalized characters) repeats verbatim across assessments of the same course.
- **References:** flexible reference sheets accept legacy `{ relation, meaning, units }` groups or `{ columns, rows }` tables, plus optional `figures` (`<prefix>-ref-f<n>.svg`) validated for disk presence and SVG admission.
- **Claims lint & disclaimer:** unchanged strict enforcement across `content/ap.json`, assessments, guides, references, AP weekly files, and page copy (`src/` or `--pages dist`); `"Create Performance Task"` is permitted alongside `"College Board"` / `"Bluebook"` when stating official exam structure.

With `--complete` (or `--course <id> --complete`): every unit test, practice exam, prep assessment, guide, and declared reference for the checked course(s) exists; every content objective appears in at least one item of the course's unit tests or practice exam A (and in at least one weekly week for `hasWeekly: true` courses; skipped when `hasWeekly: false`, which also forbids `week:N` plan refs); any `minTypeUsesAcrossUnitTests` threshold is satisfied.

### Projections and scoring

- `LiminalAp.studentCopy(doc)` keeps prompts, choices, points and given figures only (allowlists), plus the answer-sheet model and section maxima. `LiminalAp.keyCopy(doc)` adds keys, rationales, distractor notes, topics, FR types and context, answers, steps, rubrics, answer-only figures, and maxima by unit.
- `LiminalAp.tally(doc)` gives maximum raw points by section and by unit; `rawPoints(doc, responses)` sums earned raw points. There is no score conversion, no weighting into a composite, and no 1–5 estimate anywhere.

### Page behaviour (`ap.html`)

- **Routes:** `#` all 26 courses grouped into seven disciplines; `#group/<mathematics|computer-science|physics|sciences|english|economics-business|history-social>` hub filtered to one discipline; `#<course>` plan; `#<course>/u<n>` plan with that unit open; `#<course>/test/<id>` student copy; `#<course>/test/<id>/key` answer key; `#<course>/reference` (for courses declaring `reference`); `#<course>/prep` exam preparation; and `#<course>/guide/<id>` a guide. Unknown links fall back with a status message. Weekly work lives at `weeks.html#ap/<course>/<week>` for courses with `hasWeekly: true`; courses with `hasWeekly: false` omit the weekly-in-preparation notice and surface a direct `Exam prep →` primary CTA instead.
- **Course switcher (`#apCourses`):** compact `.ap-course-bar` containing `← All AP courses`, a native `<select>` grouped with seven `<optgroup>` sections by discipline (keyboard-accessible, ≥44 px touch target, full-width on narrow phones), and in-course tabs (`Course plan`, `Exam prep`, `<Reference label>` when present, and `Weekly work` when present).
- **Plan:** reuses the high-school plan pattern (`LiminalHighSchool.pacedUnits`, `high-school.css`): units with goals, coursework, a week list (investigation and test marks), objectives, `"Not assessed on the AP® exam"` for `unit.assessed === false` units, and unit test links (`in preparation` until the file exists); exam format with source and date; lab-science, performance-task, or essay-self-scored notice when applicable; raw-points note pointing to College Board's Bluebook practice; scope; starting points with links to prerequisite plans; and explicit `course.sourceIds` citations.
- **Student copy & key:** shared and FR-level `stimuli` blocks render above their items in student booklets (`ap-stimulus-fr` with page-breakable print layout for long source packets) and before FR prompts in keys; course-level `labNote` / `notice` renders cleanly in assessment headers; 5-choice courses render `A–E` options and 5-bubble rows (`ap-bubbles-5`); `select: 2` items carry `"Select two answers."` and multi-select answer-sheet bubbles; `tallySheet` derives its two-section weight sentence dynamically from `course.exam.sections` (omitting it on 1-section mixed/FR sets); MC keys over 24 questions lay out in a compact multi-column `.ap-key-grid`; and reference tables use `data-label` attributes (`content: attr(data-label) ": "`) plus optional inlined figures (such as the Chemistry Periodic Table).
- **Print & responsive:** print layout, phone width (320–390 px, ≥44 px controls), dark mode, and disclaimer rules remain unchanged; fenced code blocks print at 8.5 pt with `break-inside: avoid`.

### Limits

Answer keys ship to the browser in the assessment files, as weekly keys do; separation is by route and printout, not secrecy. Physics paper investigations do not replace the hands-on lab work the AP physics courses require and do not satisfy the AP Course Audit. Automated checks do not establish that items are correct, unambiguous or AP-like; blind review does that, and agent review is not human editorial approval.

## Exam preparation

A course may carry an exam-preparation layer for the weeks before the exam,
after its units are taught. All four courses have one: Calculus BC since
2026-10-22, and Calculus AB, Physics 1 and Physics C: Mechanics since a later
pass the same day. It lives on `ap.html#<course>/prep` and is built from three
things the AP page already knows how to show, plus one new document type:

| Piece | Kind | Where |
| --- | --- | --- |
| Practice exams B, C, D | `practice-exam` assessments, the same blueprint as form A (the course's week-33 exam) | `content/ap/assessments/<course>/practice-exam-<b…>.json` |
| Mixed sets | `mixed-set` assessments: one timed Section I mixing every unit | `content/ap/assessments/<course>/mixed-<n>.json` |
| Free-response workshop | `fr-set` assessments, one per question archetype, paired with an `fr-archetype` guide of the same ID | `content/ap/assessments/<course>/fr-<archetype>.json` and `content/ap/guides/<course>/fr-<archetype>.json` |
| Unit reviews | `unit-review` guides, one per content unit | `content/ap/guides/<course>/review-u<n>.json` |
| Strategy guides | `strategy` guides | `content/ap/guides/<course>/<slug>.json` |
| Review plans | data in the course's `prep` block | `content/ap.json` |

### Why it is shaped this way

The layer follows the evidence on preparing for a cumulative, timed
mathematics exam, as summarized for this work on 2026-10-22:

- **Retrieval before rereading.** Practice testing beats restudy (Rowland
  2014; Adesope, Trevisan & Sundararajan 2017), so unit reviews open with
  checks whose answers stay hidden, and only then summarize. A missed check
  names the section to study: a worked example when one models its
  procedure (van Gog & Sweller 2015), otherwise the rules or model
  justifications.
- **Spacing.** The best gap between visits grows with the time left (Cepeda
  et al. 2008), so plans bring each unit back at least three times and put
  full practice exams about 8, 5 and 3 weeks and 10 days before the exam,
  with none in the last four days.
- **Interleaving.** Mixed mathematics practice outperforms blocked practice
  at a delay (Rohrer, Dedrick & Stershic 2015; Rohrer et al. 2020). Mixed
  sets mix units and are built around easily confused choices (which
  integration technique, which series test, which volume method, parametric
  or polar or vector motion; in physics, which conservation law applies,
  force or torque, energy or momentum, differentiate or integrate). Workshop
  sets are blocked by archetype, for learning the archetype; plans pair them
  with mixed work. The physics evidence base is thinner than the
  mathematics one, so these physics choices are applied by analogy.
- **Error analysis that leads to action.** A reflection form alone changes
  nothing (Soicher & Gurung 2017). The practice-exam method guide has the
  student mark confidence, predict a raw total before scoring, redo misses
  cold before reading solutions (Metcalfe 2017), and route each error cause
  to a specific next task.
- **Communication.** Strong students lose free-response points to setups,
  justifications, units and false equalities more than to content. The
  free-response guide and every archetype guide teach those conventions
  with model sentences, and workshop rubrics award them explicitly.

These are design commitments, not measured outcomes for Liminal's
materials.

### The `prep` block

```
prep: { title, summary, steps: [text],
  exams: [{ id: "practice-exam" | "practice-exam-<b…>", label, note }],   // form A first
  mixed: ["mixed-1", "mixed-2", …],
  strategy: [<slug>],                     // not starting review- or fr-
  reviews: ["review-u1", …],              // exactly one per content unit, in order
  workshop: ["fr-<archetype>", …],        // each is a guide and a set
  plans: [{ id, title, summary, sessions: [{ label, title, tasks: [{ text, ref? }] }] }] }
```

A `ref` names a page of the same course: `test:<assessment>` (student
copy), `key:<assessment>`, `guide:<guide>`, `unit:u<n>` (plan with the unit
open) or `week:<1–36>` (weekly coursework). `LiminalAp.refHref` turns it
into a link; the validator requires it to name something the plan lists.
The course's `blueprints` gain `mixedSet` (`parts` of `{ id, questions,
minutes, calculator }` and `minUnits`) and `frSet`. A calculus `frSet` has
`frPoints`, `minutesPerQuestion` and `questions: [least, most]`; a physics
`frSet` has `frTypes` (equal to the practice exam's), `minutesByType` and
`questions`, and each physics set practises one question type.

| Course | Mixed set | Free-response set |
| --- | --- | --- |
| Calculus AB, BC | 10 no-calculator questions in 21 minutes, then 5 graphing-calculator questions in 15 minutes (the exam's per-question pace); primary topics from at least 6 (AB) or 7 (BC) units | 3–4 nine-point questions at 15 minutes each, in parts ordered graphing calculator then none |
| Physics 1, Physics C: Mechanics | 15 questions in 30 minutes with a calculator (the exam's 85 minutes for 42); primary topics from at least 6 (Physics 1) or 5 (C: Mechanics) units | 3–4 questions of one type, paced MR 22, TBR 28, EDA 27 and QQT 18 minutes: inside the suggested times the practice exams print, and summing to the exam's 95 |

The physics pacing and point values are Liminal practice conventions:
College Board's exam pages, checked 2026-10-22, give only the section's 95
minutes and name the four types.

### Assessment kinds and IDs

| Kind | IDs | Item and figure segment | Blueprint |
| --- | --- | --- | --- |
| `unit-test` | `unit-<n>` | `u<n>` | `blueprints.unitTest` |
| `practice-exam` | `practice-exam`, `practice-exam-b`, … | `pe`, `peb`, … | the `exam` block |
| `mixed-set` | `mixed-<n>` | `mixed-<n>` | `blueprints.mixedSet` |
| `fr-set` | `fr-<archetype>` | `fr-<archetype>` | `blueprints.frSet` |

Items are `<prefix>-<segment>-mcNN` or `-frN` (so `bc-peb-mc07`,
`bc-mixed-3-mc12`, `bc-fr-polar-fr2`) and figures `<prefix>-<segment>-fN`.
Only unit tests carry `unitId` and the unit-topic restriction; other kinds
may tag any of the course's unit objectives. Key balance, duplicates,
plain text, claims and figure rules apply to every kind.

### Guide contract (`liminal-ap-guide` v1)

```
{ format: "liminal-ap-guide", version: 1, courseId, id,
  kind: "strategy" | "unit-review" | "fr-archetype", unitId? (unit reviews: u<n>),
  title, author, summary, minutes,
  figures?: [{ id: "<prefix>-<guide id>-g<n>", alt, caption?, notToScale? }],
  sections: [{ id: <slug>, title, blocks: [block] }] }
```

| Block | Fields | Shows |
| --- | --- | --- |
| `text` | `text` | A paragraph |
| `list` | `items`, `ordered?` | A list |
| `table` | `caption?`, `head`, `rows` | A table; every row has one cell per column |
| `rule` | `title`, `text`, `conditions?` | A result to know, with its hypotheses |
| `trap` | `text`, `fix` | A common error and its repair |
| `model` | `prompt?`, `text` | Model wording for a written answer ("Write it like this") |
| `example` | `prompt`, `answer`, `steps`, `figureIds?` | A worked example, shown in full |
| `check` | `id`, `prompt`, `hint?`, `answer`, `steps`, `figureIds?`, `see?` | A self-check: answer hidden behind a button on screen, printed with every other check's answer at the end. `see` names the section of the same guide to study when the check is missed; every unit-review check has one |
| `figure` | `id` | A figure |
| `links` | `items: [{ label, ref }]` | Links to other pages of the course |

Text is plain, as in assessments. Check IDs run `<prefix>-<guide id>-c1`,
`-c2`, … in reading order. Guide figures are `-g<n>` rather than `-f<n>`, so
an archetype's guide and its set, which share one ID, never name the same
figure. A block may carry only its own fields. Guide
examples and checks join the duplicate check, so a review cannot reuse a
test or worksheet item. A unit review has at least four checks and opens
with a section of checks (with text only) before any summary.

### Authoring standards

- **Unit reviews.** Open with recall checks (state a theorem with its
  hypotheses, a formula, a test's conditions) and then four to seven mixed
  problems, including at least one that requires choosing a method; every
  check names, with `see`, the section to study when it is missed. Then
  summarize: rules with hypotheses, traps with fixes, model justifications,
  and one to three worked examples for the procedures the checks test. End
  with links to the weeks and the unit test. Hints give a first step, not
  the method's name when choosing the method is the point.
- **Archetype guides.** What the archetype asks and in which calculator
  part it usually appears, the usual part pattern, what earns each kind of
  point in Liminal's own rubric language (setup, answer, justification,
  units, consistency with earlier parts), model sentences, traps, and a
  short worked model. They describe the archetype generically; they never
  describe or imitate a released question. Calculus archetypes are recurring
  kinds of task (accumulation, tables, motion, …); the physics archetypes are
  the four question types, each guide paired with a four-question set whose
  questions come from four different units, done two at a sitting.
- **Sets and exams.** The weekly and assessment standards above apply: four
  distinct choices with explained distractors, nine-point free response
  with original rubrics that credit reasoning and accept valid alternative
  methods, calculator items that genuinely need the calculator, exact
  values in no-calculator work, three-decimal answers in calculator work.
  Across practice exams A–D every archetype appears at least once; in BC the
  last free-response question of each form is on series. Physics forms keep
  one question of each type in the order MR, TBR, EDA, QQT, and B–D place
  each type on different units from form A and from each other.
- **Strategy guides.** Facts about the exam cite College Board's HTML pages
  with the date checked and are kept to format and policy. Pacing and
  method advice states when it fails. No score prediction, conversion or
  promise; raw points only.

### Exam-prep validator rules

`check-ap` validates the `prep` block (form A first; review guides exactly
one per content unit; distinct guide IDs; mixed sets numbered in order;
blueprints present, with a physics `frSet`'s types and points equal to the
practice exam's and whole minutes for every type; every plan task's `ref`
resolving), every assessment
the block names against its kind's blueprint, and every guide against the
contract above, with figures, duplicates, plain text and the claims lint.
With `--complete`, every assessment and guide the block names must exist.
