# Content Audit Log

Older commit hashes in this log refer to the project's earlier history, which
this repository does not include.

## ACT banks, Science expansion, and study guide upgrades — 2026-12-08

This pass upgraded all five active ACT practice banks, the shared question
auditor, and the ACT study guides while preserving stable question IDs,
`reviewStatus: "automated-verified"` honesty, and the immutable 575-item ACT
Science archive (`content/archive/act-science.json`).

**ACT Mathematics (575 items, `act-mathematics-0001`–`0575`).**
- Eliminated generator framing collisions that had produced 52/575 (9.0%) near-
  duplicates; `tools/audit-questions.js --strict` now passes with 7/575 (1.2%)
  near-duplicates (all 7 from fixed `tools/lib/math-graphs.js` pairs; 0
  non-graph near-duplicates).
- Repaired legacy mislabeled Hard items and `solutionSteps[0]` phrasing bugs
  (`0002`, `0003`, `0005`, and 9 upgraded Hard shapes), normalized 82 British
  spellings, and fixed article/punctuation slips.
- Added 30 new ACT-distinctive shapes covering previously missing official
  topics (Law of Sines & Law of Cosines, ellipses & hyperbolas, radians &
  unit-circle trigonometry, geometric sequences & infinite geometric series)
  plus expanded circle, matrix, vector, and plotted SVG figure items (SVG
  coverage raised from 24 [4.2%] to 63/575 [11.0%]; modeling tags added to
  173/575 [30.1%] contextual items).

**ACT Reading (575 items, 55 passages).**
- Eliminated the 44.0% uniquely-shortest character-length tell across authored
  choices, bringing uniquely-shortest down to 22.8% overall (24.0% Easy, 23.2%
  Medium, 20.7% Hard; 22.1–23.1% across all three domains) and blind score to
  22.9%.
- Added an automated `shortestChoiceIsKey` symmetry threshold (<= 38% on
  multi-word banks) to `tools/audit-questions.js` with unit coverage in
  `test/audit-questions.test.js`.
- Normalized 517 British spellings to US English across all 55 passages and
  expanded `Visual and Quantitative Information` from 2/575 to 20/575 (10
  table + 10 SVG graph items across 11 passages).

**ACT English (575 items, 40 passages).**
- Rebalanced `content/catalog.json`, `tools/check-passages.js`, and all 40
  passages to the enhanced ACT blueprint: Production of Writing 230 (40.0%),
  Knowledge of Language 115 (20.0%), Conventions of Standard English 230
  (40.0%), replacing legacy 175/92/308 targets.
- Balanced `NO CHANGE` rates across every domain (Conventions 24.8%, Knowledge
  of Language 26.1%, Production of Writing underlined 24.6%) and every
  difficulty tier (Easy 25.1%, Medium 25.4%, Hard 24.2%), eliminating the prior
  36.0% Easy-A skew (`[44, 44, 43, 44]`, top 25.1%) and lowering blind score
  from 32.2% to 20.4%.
- Added authentic `DELETE the underlined portion.` offerings (9/31 = 29.0% win
  rate) and balanced rhetorical `Deleted` winners (8/17 = 47.1%), strengthened
  starved subskills (`comparisons` 2→14, `dashes and parentheses` 3→15,
  `style and tone` 5→18, `organization` 7→25, `conclusions` 8→25), and
  normalized 141 British spellings to US English.

**ACT Science (expanded from 14 sets / 80 items to 21 sets / 120 items, IDs `0576`–`0695`).**
- Expanded to 3 non-overlapping full 7-passage ACT Science forms (6 Data
  Representation, 12 Research Summaries, 3 Conflicting Viewpoints; Domains:
  50 Interpretation of Data / 34 Scientific Investigation / 36 Evaluating
  Scientific Arguments and Models with Evidence).
- Replaced duplicate salt/seed passage `act-science-p005` with an original
  yeast-fermentation investigation, expanded sanitized SVG figure coverage from
  3/14 (21.4%) to 15/21 (71.4%) sets, and raised Hard depth from 4/80 (5.0%) to
  28/120 (23.3%; 0% longest-is-key on Hard, balanced `[6,6,6,6]` /
  `[17,17,17,17]` / `[7,7,7,7]` positions).
- **Pending independent blind review:** Existing reviews in
  `content/science-reviews.json` were not forged. Five unchanged question IDs
  retain valid reviews; 115 new/updated active Science question IDs await
  independent blind-solver verification (`reviewer !== author`) and coordinator
  update of `tools/check-science.js` constants from 14/80 to 21/120 (full
  manifest written to `.scratch/wave2-sa2/science-needs-review.json`).

**ACT Writing & Study Guides.**
- Expanded `act-writing` from 53 to 60 distinct prompt issues (preserving 575
  stable IDs) and added explicit 1–6 ACT Writing scoring rubric anchor
  descriptors (Scores 6, 4, and 2) across all four domains in `reviewCriteria`.
- Refreshed `content/study-guides/02-registration-and-test-day.md` date
  statuses as of `2026-12-08`, corrected remaining `"mechanical half"` slips
  and added `*Fails when:*` caveats to the semicolon=period heuristic in ACT
  English guides and `content/guides/answer-signs.js`, updated ACT Science
  overview counts to 120 items / 21 sets, and added original worked examples
  and self-check items across ACT English, Reading, Math Geometry, and Science
  guides.

No ACT bank record was promoted to `editorial-reviewed`; human editorial review
and empirical difficulty calibration remain outstanding across all banks.

## SAT Math tier realism and new question types — 2026-10-16

[Author notes](reviews/2026-10-16-sat-math-realism-changes.md) record two
passes.

**Pass 1.**
- Twelve official-Medium question types moved from Hard to Medium, two
  Medium types moved to Easy, and one Medium type moved to Hard.
- Seventeen templates were added: the missing official types (polynomial
  operations, parallel lines, non-projectile quadratic models, systems of
  inequalities from context, solution counts, rational equations, population
  density, line graphs, trig ratio from ratio) plus Hard refills.
- Independent reviewers, never the author, solved every changed template
  blind. They solved 495 samples, every one agreeing with its key, and
  rejected 5 templates for wrong explanations or ungrammatical draws, 3 of
  those defects predating the change.

**Pass 2.**
- All five rejected templates were fixed.
- Two Hard refills judged one band low were made genuinely Hard, or
  re-tiered with a new Hard design.
- A text test now catches plural, article and coefficient slips.
- Reviewers re-solved every template whose displayed question changed. For
  templates whose draws were identical, they confirmed that on hundreds of
  seeds before carrying their blind samples forward. They accepted all 147.

The evidence is in the [Algebra and Geometry](reviews/2026-10-16-sat-math-review-algebra-geometry.md),
[Advanced Math](reviews/2026-10-16-sat-math-review-advanced.md) and
[data](reviews/2026-10-16-sat-math-review-data.md) review files.

Accepted SAT inventory is now 218 Math templates (52 Easy / 119 Medium / 47
Hard) and 163 Reading and Writing templates, all with source-bound
independent agent reviews.

Pre-existing slips are recorded for a later pass, because fixing them would
put their whole files up for review again:
- five allowlisted in `test/sat-math-text.test.js`;
- cut-off decimals in two percentage templates;
- a repeated "so a > 0" in some `quadratic-must-be-true` rationales.

Tiers remain editorial judgments, not calibrated difficulty.

## SAT and ACT graphing review — 2026-10-03

The [graphing review](reviews/2026-10-03-graphing-review.md) records three new
SAT Math designs, renewed source-bound independent reviews of all 31 templates
in their defining files, 24 revised ACT Math items in 12 graph designs, and a
shared SVG replacing the ASCII plot for ACT Reading question 0173. Independent
reviewers solved 127 SAT samples and all 25 affected ACT questions before
seeing keys; final answers agreed after presentation and teaching repairs.

Accepted SAT inventory is now 200 Math templates and 163 Reading and Writing
templates. ACT inventory counts and statuses are unchanged: 24 Math records
were revised, not added; zero reviewed graph items remain rejected or blocked.
All 4,105 retained bank records still await independent human editorial review.
Neither agent review nor successful automated checks establish measured test
difficulty or complete coverage of graphing skills.

## ACT Science passage-set rebuild — 2026-10-03

The [rebuild record](reviews/2026-10-03-science-rebuild.md) supersedes the
Science availability statement in the earlier review below. The active bank
now has 80 explicitly authored questions in 14 original passage sets, with
shared tables, figures, experimental comparisons and competing viewpoints.
The original 575 Science records retain their exact bytes and IDs in the
archive; none are accepted for new practice.

Four author lanes and separate blind-solving reviewer lanes cover every new
question. The source-bound manifest records their final independent answers;
the full gate rejects stale or absent reviews and non-reproducible assembly.
Question-level availability guards preserve the archive boundary through
builders, Review and saved-session resumes. The linked record contains the
review findings and integrated verification evidence.

Accepted new inventory: 80. Archived Science inventory excluded from practice:
575. New items awaiting independent human editorial review: 80. All 4,105
retained bank records still await human review; 2,380 are in available ACT
banks. No new record is marked `editorial-reviewed`, and provisional Science
tiers do not affect practice, reports or mastery judgments.

## Whole-product cold review — 2026-10-02

Reviewed baseline: `25e176df1a812eba36083f9e45603d2907540f11`.
The [review record](reviews/2026-10-02-cold-review.md) supersedes older claims
about current quality. It records the screenshot's root cause, content and
application repairs, independent agent acceptance, validation and limitations.

Every active SAT template now requires source-bound sampled independent
review in `content/template-reviews.json`. Fixed ACT bank IDs and historical
outcomes are preserved. Science practice is disabled until its unsupported
standalone bank is replaced with reviewed passage sets. Other ACT banks were
repaired and remain exercise variants with unverified difficulty labels.

No bank review status was bulk-promoted. All 4,025 retained records still
await independent human editorial review; automated checks and independent
agent solving are reported separately from that requirement.

## Legacy bank audit — 2026-07-29

Source commit: `e5e3432`  
Records inspected: 45  
Accepted into canonical banks: 45  
Rejected: 0  
Pending human editorial review: 45

### Checks performed

- Recomputed the short arithmetic and algebra solutions.
- Checked each answer index against its displayed choice.
- Checked reading, writing, English, and science answers against the supplied
  text or experimental description.
- Mapped each item to the current official catalog taxonomy.
- Added stable IDs and every required instructional/metadata field.
- Ran schema, choice, answer-key, exact-duplicate, structural-duplicate, and
  near-duplicate validation.

### Findings

All 45 answer keys are defensible, and no exact or near duplicates were found.
The old schema lacked domains, skills, hints, step-by-step guides, individual
distractor rationales, timing, policy, provenance, and review metadata. The
migration supplies these fields without changing the original stem, choices,
answer, or concise explanation.

The bank is not representative of an official blueprint: it is small, SAT Math
has no hard item, several official domains are absent, and correct answer
positions are not balanced at section level. These are expected baseline gaps,
not accepted final distributions. Completion generation must hit the catalog
manifests exactly.

The migrated records are tagged `legacy-audited` and remain
`pending-editorial`. Automated validation confirms structure and internally
consistent keys; it is not a substitute for independent human copyediting.

## SAT Reading and Writing completion batch — 2026-07-29

Starting accepted records: 10  
New records accepted: 490  
Section total: 500  
Rejected provisional batches: 3 (repetitive generator output; not retained)  
Pending human editorial review: 500

The first provisional output failed exact, structural, and near-duplicate gates.
Two revisions also failed the near-duplicate threshold. None were accepted.
The final revision passes the schema, taxonomy, metadata, answer-key, exact
duplicate, structural duplicate, and 0.90 Jaccard near-duplicate checks.

Final manifest:

- Information and Ideas: 130
- Craft and Structure: 140
- Expression of Ideas: 100
- Standard English Conventions: 130
- Easy: 150; Medium: 225; Hard: 125
- Correct answer positions A/B/C/D: 125/125/125/125

A manual sample of 12 records spanning every domain and difficulty was checked
for a uniquely defensible answer, grammatical context, choice alignment, and
explanation accuracy. Template-level article and context defects found during
sampling were fixed before acceptance and the bank was regenerated. The 490 new
records are `automated-verified`; all 500 remain subject to independent human
editorial review.

## ACT English completion batch — 2026-07-29

Starting accepted records: 5  
New records accepted: 495  
Section total: 500  
Rejected provisional batches: 1 (23 near-duplicate pairs; not retained)  
Pending human editorial review: 500

Final manifest:

- Production of Writing: 205
- Knowledge of Language: 105
- Conventions of Standard English: 190
- Easy: 150; Medium: 225; Hard: 125
- Correct answer positions A/B/C/D: 125/125/125/125

The accepted bank passes schema, taxonomy, answer-key, explanation-metadata,
exact/structural/near-duplicate, distribution, and choice checks. A 12-record
manual sample covered all three reporting domains. Sampling found article and
outcome phrasing defects in the introduction family; the family was corrected,
the entire bank regenerated, and validation rerun. All records still require
independent human editorial review.

## ACT Reading completion batch — 2026-07-29

Starting accepted records: 5  
New records accepted: 495  
Section total: 500  
Rejected provisional batches: 2 (132, then 1 near-duplicate findings)  
Pending human editorial review: 500

Final manifest:

- Key Ideas and Details: 240
- Craft and Structure: 140
- Integration of Knowledge and Ideas: 120
- Easy: 150; Medium: 225; Hard: 125
- Correct answer positions A/B/C/D: 125/125/125/125

The accepted bank passes all schema, taxonomy, answer, metadata, duplicate, and
distribution gates. A 12-record sample spanning all reporting domains found
article handling, outcome-clause, and narrator-explanation defects. Those
families were repaired and regenerated before acceptance. Every passage is
invented; the records remain subject to independent human editorial review.

## ACT Writing completion batch — 2026-07-29

Starting accepted records: 0  
New records accepted: 500  
Section total: 500  
Rejected records: 0 (one accepted batch was revised after sample review)  
Pending human editorial review: 500

Final manifest:

- Ideas and Analysis primary focus: 125
- Development and Support primary focus: 125
- Organization primary focus: 125
- Language Use and Conventions primary focus: 125
- Easy: 150; Medium: 225; Hard: 125
- Response format: 500 open-ended essays

Every prompt addresses all four ACT writing domains; the primary domain records
the instructional emphasis. Each guide includes a qualified sample thesis,
five-part outline, four-domain review checklist, and a 40-minute pacing
strategy. A nine-prompt sample found an ungrammatical risk phrase and a
sentence-initial capitalization defect in perspective templates. Both were
fixed before regeneration. Automated checks do not score student prose, and all
prompts remain subject to independent human editorial review.

## SAT Math completion batch — 2026-07-29

Starting accepted records: 15

New records accepted: 485

Section total: 500

Rejected provisional batches: 2 (structural repetition, then 5 near duplicates)

Pending human editorial review: 500

Final manifest:

- Algebra: 175
- Advanced Math: 175
- Problem-Solving and Data Analysis: 75
- Geometry and Trigonometry: 75
- Easy: 150; Medium: 225; Hard: 125
- Multiple choice: 400; student-produced numeric response: 100
- Multiple-choice answer positions A/B/C/D: 100/100/100/100
- Records with independent parameter recomputation: 84

The accepted bank passes schema, taxonomy, answer, metadata, exact/structural/
near-duplicate, and distribution gates. A 12-record sample covered all domains
and both response formats. Sampling and count review exposed an incorrect
numeric-response selection cycle (194 instead of 100); the cycle was replaced
with a coprime deterministic sequence, producing the intended 100 numeric
items. The questions are not calibrated to official scaled scores and all
remain subject to independent human editorial review.

## ACT Mathematics completion batch — 2026-07-29

Starting accepted records: 5

New records accepted: 495

Section total: 500

Rejected provisional batches: 1 (one cross-test structural duplicate)

Pending human editorial review: 500

Final manifest:

- Number and Quantity: 55
- Algebra: 90
- Functions: 90
- Geometry: 90
- Statistics and Probability: 75
- Integrating Essential Skills: 100
- Easy: 150; Medium: 225; Hard: 125
- Correct answer positions A/B/C/D: 125/125/125/125
- Records with independent parameter recomputation: 203

The accepted bank passes all schema, taxonomy, answer, metadata, duplicate,
verification, and distribution gates. A 12-record manual sample spanned all
six primary domains and verified calculations, distractors, units, rounding,
and explanations. The bank uses the enhanced ACT's four-choice Math format.
The items are not calibrated to official scaled scores and all remain subject
to independent human editorial review.

## ACT Science completion batch — 2026-07-29

Starting accepted records: 5

New records accepted: 495

Section total: 500

Rejected provisional batches: 1 (206 duplicate-stimulus or duplicate-choice findings)

Pending human editorial review: 500

Final manifest:

- Interpretation of Data: 220
- Scientific Investigation: 130
- Evaluation of Models, Inferences, and Experimental Results: 150
- Easy: 150; Medium: 225; Hard: 125
- Correct answer positions A/B/C/D: 125/125/125/125
- Records with independent numeric recomputation: 27

The accepted bank passes complete-mode schema, taxonomy, answer, metadata,
duplicate, verification, and distribution gates. A 12-record sample spanned
all domains and included tables, experimental methods, models, conclusions, and
conflicting viewpoints. Sampling found that a decreasing numeric series could
become negative for quantities such as particle counts. The parameter bounds
were corrected, the bank regenerated, and an explicit scan confirmed zero
negative table values. All records remain subject to human editorial review.
