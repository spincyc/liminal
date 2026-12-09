# Roadmap

## PSAT/NMSQT & PSAT 10 and 13-course AP® expansion (26 AP courses total) — 2026-12-09

- **PSAT/NMSQT® & PSAT™ 10 exam preparation:** Added full `PSAT` support across
  `practice.html`, `print.html`, `learn.html`, and `index.html` (`SAT | PSAT |
  ACT` switch), implementing the official 98-question / 134-minute adaptive
  structure (27+27 RW in 32+32 min, 10-minute break, 22+22 Math in 35+35 min)
  with moderated PSAT difficulty mixes, isolated `psat-` form codes, printable
  HTML and pure-ASCII LaTeX booklets, a verified Learn guide
  (`content/learn/sat/general/psat-nmsqt-and-psat-10.md`), and official score
  logging (320–1520 total / 160–760 sections, plus exact NMSC Selection Index
  `(2 × RW + Math) / 10` displayed exclusively for PSAT/NMSQT, never PSAT 10,
  and never predicted from Liminal practice accuracy).
- **26-course AP® platform & 13 new AP® courses:** Extended the AP platform to
  **7 discipline groups** (adding English, Economics & Business, and History &
  Social Sciences alongside Mathematics, Computer Science & Cybersecurity,
  Physics, and Sciences) with optional 5-choice A–E sheets, four-function-only
  calculator policy, multi-part History Section II (Part A 3 mandatory SAQs +
  Part B 7-document DBQ & broad mandatory LEQ), and FR-level stimuli. Added 13
  complete May 2027 exam-prep suites: Macroeconomics, Microeconomics, English
  Language and Composition, English Literature and Composition, Psychology,
  Cybersecurity (inaugural May 2027), Business with Personal Finance (inaugural
  May 2027, Unit 5 optional enrichment), U.S. Government and Politics,
  Comparative Government and Politics, Human Geography, U.S. History, World
  History: Modern, and European History (`+200` assessments, `+3,757` MC,
  `+322` FR, `+186` guides, `+438` original SVGs → **446 assessments**,
  **7,556 MC**, **859 FR**, **403 guides**, **9 references**, **1,478 SVGs**
  across all 26 courses). Hardened `tools/check-ap.js` against placeholder
  strings and duplicate per-item `distractorNotes`.
- **Independent cold blind audits:** Four read-only cold subagent reviews
  (`47/47` blind MC match, `21/21` FR alignment post-remediation) caught and
  drove full remediation of 7 blocking (P0) and 19 major (P1) defects across
  copyright/translations, calculator policies, SVG geometry, placeholders, and
  History MC psychometrics, recorded in
  [`reviews/2026-12-09-psat-and-ap-expansion.md`](reviews/2026-12-09-psat-and-ap-expansion.md).

## Cold review, Daily Reading overhaul, SAT/ACT upgrades, and 13-course AP® STEM expansion — 2026-12-08

A project-wide cold review ([`reviews/2026-12-08-cold-review.md`](reviews/2026-12-08-cold-review.md))
drove five coordinated improvements across the site:

- **Core site fixes:** centralized skip-link focus handling in
  `src/app/navigation.js`, repaired `lessons.html` route query stripping,
  hardened `tools/serve.js`, repaired Library pagination/anchor focus and print
  layout, and resolved Reading Level reset focus, print disclaimers, and token
  drift.
- **Daily Reading UI & corpus upgrade:** redesigned desktop, mobile (390px /
  320px), dark-mode, calendar, holiday-week, and print surfaces (per-question
  lazy `Help` toggles, separated holiday vs span-start markers, visual calendar
  legend, compact 2-column printable year log), repaired calendar layout bugs
  (backward chapter inversions `250 → 0`, unlinked same-work runs `1,600 → 6`),
  upgraded discussion questions and facilitator notes across all 13 grades
  K–12, expanded literary/drama/nonfiction breadth, and rebuilt holiday weeks
  (`0` month contradictions, `0` cross-holiday duplicates, max concentration
  `4/7`).
- **SAT & ACT prep upgrades:** fixed the ACT Skill Map accuracy column, added
  ACT passage-grouped drills, a 40-minute ACT Writing timer with 1–6 self-review
  rubric, official ACT score tracking, and a budgeted two-track SAT Reading &
  Writing learning plan; added 10 new SAT templates (`226` Math / `165` RW),
  expanded Desmos routes to `102/226` (`79` drill) with explicit `drill`
  eligibility, upgraded all 10 SAT RW Learn pages with `Try it.` problems and
  Hard worked examples, rebalanced ACT English to `40%/20%/40%`, eliminated
  ACT Reading length tells and ACT Math near-duplicates, expanded ACT Science
  from `14` sets (`80` items) to `21` original sets (`120` items), and completed
  independent blind reviews for both ACT Science
  ([`reviews/2026-12-08-act-science-expansion.md`](reviews/2026-12-08-act-science-expansion.md))
  and all changed SAT templates
  ([`reviews/2026-12-08-sat-template-review.md`](reviews/2026-12-08-sat-template-review.md)).
- **Existing AP prep refinement:** removed pure-numeric middle-2 distractor
  bias across Calculus AB, Calculus BC, Physics 1, and Physics C: Mechanics
  (`69%–84% → 48%–51%`), trimmed Physics prose-length tells, added missing lab
  disclaimers on Physics 1 EDA items, and mirrored the Calculus BC Week 1–2
  teaching fixes into Calculus AB (`3,442` weekly worked examples).
- **AP® STEM expansion (all 13 STEM exams):** generalized the AP platform,
  renderer, validator, and discipline-grouped hub for all 13 May 2027 AP® STEM
  exams, adding complete exam-preparation suites for Precalculus, Statistics,
  Computer Science Principles, Computer Science A, Physics 2, Physics C: E&M,
  Biology, Chemistry, and Environmental Science (`246` assessments with `3,799`
  MC and `537` FR, `217` guides, `9` original references, and `1,040` figures),
  audited in [`reviews/2026-12-08-ap-stem-expansion.md`](reviews/2026-12-08-ap-stem-expansion.md).

## Physics exam preparation — 2026-10-22

The Courses for AP® Physics 1 and AP® Physics C: Mechanics gain the
exam-preparation layer at `ap.html#physics-1/prep` and
`ap.html#physics-c-mechanics/prep`, so all four AP courses now have one. The
free-response workshop is organized by the four question types, with sets
paced per type. The [review record](reviews/2026-10-22-physics-exam-prep.md)
gives the verification and its limits.

## Calculus AB exam preparation — 2026-10-22

The Course for AP® Calculus AB gains the exam-preparation layer BC has, at
`ap.html#calculus-ab/prep`: three more practice exams, six mixed sets, an
eight-archetype free-response workshop, retrieval-first unit reviews, five
strategy guides and spaced review plans. The
[review record](reviews/2026-10-22-ab-exam-prep.md) gives the verification
and its limits.

## Calculus BC exam preparation — 2026-10-22

The Course for AP® Calculus BC gains an exam-preparation layer at
`ap.html#calculus-bc/prep`:

- three more full practice exams in the May 2027 format;
- six interleaved mixed sets;
- a free-response workshop of eleven archetypes, each with a guide and a
  three-question set;
- retrieval-first unit reviews;
- five strategy guides;
- review plans spaced by the evidence on retrieval, spacing and interleaving.

The 36-week coursework was blind-solved in full, and its teaching gaps were
repaired: 35 new worked examples and 132 new figures. The
[review record](reviews/2026-10-22-bc-exam-prep.md) gives the verification
and its limits.

Next:

- Mirror the week 1–2 teaching fixes into Calculus AB, which shares that text.
- Calibrate timing and difficulty against consented student results.

## SAT Math learning loop — 2026-10-16

A student's retake after the September repairs still placed SAT Math in the
low 500s. An outcome review found the question content sound: 360 blind
solves, every key right, mostly SAT-realistic. The loop around it was the
problem:
- It drilled one skill at a time behind a 24-of-30 gate, so a moderate
  learner in simulation never reached Advanced Math in 12 weeks.
- It never offered timed or mixed practice.
- It put official-Medium question types at Liminal Hard and locked Hard.
- It did not train Desmos.
- It taught by reading only.
- It let Review crowd out new work.
- It gave no off-track signal.

The changes, recorded in the [author notes](reviews/2026-10-16-sat-math-realism-changes.md)
and the dated independent template reviews:

- **The plan runs two tracks.**
  - One skill from stages 1–2 and one from stages 3–4 are in flight at
    once. Each has a budget of 20 answers from its own drills (two drills).
  - Skills that fall short are flagged and prompted for an official check,
    then come back in a second pass, or sooner after a low check.
  - A rotation adds a mixed set after each drill, a timed Module 1 about
    weekly, and a Desmos drill weekly at first, then every 14 days.
  - Hard mixes into drills once Medium is routine.
  - Review leads once a day with up to six questions. Misses on skills not
    yet reached are parked until the skill comes up.
  - Simulated, a moderate learner starts Advanced Math on day 1, every skill
    is drilled by about week 9, the first pass ends in week 10, and Review
    falls from 55% to 22% of questions.
- **Tiers moved toward official bands, and new question types were added.**
  Twelve official-Medium types moved from Hard to Medium. The new types
  include polynomial operations, parallel lines, non-projectile quadratic
  models, systems of inequalities from context, solution counts, rational
  equations, population density, line graphs and trig ratio from ratio.
- **Desmos routes.** Routes cover the templates where Desmos genuinely
  solves or checks a question, and are shown after answering. The site has
  no calculator of its own; students open desmos.com/calculator themselves.
- **Learn has practice.** Every SAT Math lesson puts a Try it problem after
  each worked example, opens with prerequisite checks linked to Grade 6–8
  and high-school lessons, and puts core material before Harder versions.
- **Progress adds a weekly report** (print or copy for a parent, in plain
  English) with an On track / Needs attention signal, and official
  question-bank checks per skill. The signal flags practice that isn't
  turning into learning, not only missed effort. A small plan ledger keeps
  the plan intact when old answers are trimmed from storage.

Known limits:
- Tiers are still editorial, not calibrated.
- The simulation's learning rates are assumptions.
- Two drills per skill per pass trades depth for breadth before a test
  7–20 weeks away.
- The Review backlog still grows slowly with a six-question daily set,
  about 10 questions a month for a moderate learner. It is shown calmly and
  never by itself marks the week Needs attention.
- Desmos is not embedded, and its routes were confirmed on desmos.com, not
  in Bluebook.

Three cold reviews followed (code, the student experience in a browser, and
content); their findings and dispositions are recorded in the
[cold review](reviews/2026-10-16-sat-math-cold-review.md).

The ACT carry-over is decided below.

## Common Core grade expansions — 2026-10-08

The detailed Grade 8 lessons are now an expansion of Common Core mathematics,
attached to the grade’s year plan and weekly work. The shared
[lesson-module structure](lesson-modules.md) supports future grades through
reviewed catalog entries, parent-unit mappings, and registered generators.
Only the authored four-topic Grade 8 expansion is currently available.
Legacy lesson URLs and packet commands remain compatible.

## K–12 curriculum skeletons — 2026-10-07

The [year-plan library](curriculum.md) adds 39 sourced, 36-week outlines across
Common Core mathematics, Common Core reading, and a Singapore mathematics
pathway. Mathematics and Reading lead the landing page; grade comparison and
adjacent-year links expose the intended progression. Grade 8 expanded
lessons now belong to their Common Core grade pathway. Next content work is to develop and review lesson
texts, reading selections, differentiated practice, and complete assessments
from these skeletons, not to treat the outlines as completed coursework.

## Graphic design direction — 2026-10-07

The [graphic design review](reviews/2026-10-07-graphic-design.md) records the
owner's K–12, family-time, and aspirational-work requirements, current visual
findings, and a proposed design direction. The
[implementation and cold review](reviews/2026-10-07-design-implementation.md)
records the shared identity, subject-first entrance, written-work models,
phone usability fixes, and black-and-white print verification. Further subject
and age coverage requires new reviewed content; the site does not offer a
complete K–12 corpus yet.

The October 8 UI review supersedes the separate blue test-prep treatment.
All browsing and preparation pages now share the library palette and typography;
the active assessment shell retains its dedicated presentation. A compact home
directory and four shared destinations replace the large promotional entrance.
See [the UI review](reviews/2026-10-08-ui-review.md) for navigation, reading,
responsive, and interaction verification.

## Classroom courses — 2026-10-06

Liminal's entrance now connects classroom courses, SAT practice, ACT practice,
and study tools. Courses opens with a focused lesson reader, then a practice
builder. The [cold-review follow-up](reviews/2026-10-06-grade8-cold-followup.md)
records the teaching, repetition, answer-cue, and print repairs.

The original release included a grade/subject catalog and the four topics in the
supplied Grade 8 Mathematics volume: 36 original guides, 72 worked examples,
and repeatable nightly worksheets with separate worked keys. Topic 1 follows
the supplied review pages. See [grade lesson expansions](lesson-modules.md) for
current scope, structure, and review limits. Other grade expansions have not
yet been authored.

## Current status — 2026-10-03

The [whole-product cold review](reviews/2026-10-02-cold-review.md) supersedes
the 2026-09-26 quality claims and completed parts of the older Next list below.
All active SAT templates now receive independent sampled agent review tied to
their complete source fingerprints. Inflated tiers, weak branches, ambiguous
choices, teaching errors and measured answer tells were repaired. This is
editorial review, not empirical calibration or a human educator's approval.

Source fingerprinting, ACT bank repairs, Science availability guards, saved
question snapshots, answer-history identity, essay drafting, deadline handling,
print answer sheets and additional mobile/zoom fixes are implemented. The
archived SAT banks and local WIP branches have not been deleted or integrated.

Remaining product work:

1. Calibrate difficulty using consented student results and independent human
   editorial review. Practice targets remain practice targets, not readiness.
2. Expand and human-review Science beyond its rebuilt 80-question, 14-passage
   inventory. New questions have independent agent solutions; the old 575
   records remain archived and excluded from practice. See the
   [rebuild review](reviews/2026-10-03-science-rebuild.md).
3. Reconcile the preserved platform and ACT Math WIP branches against the
   current implementation; neither is ready for automatic integration.
4. Expand genuinely distinct ACT designs, then review and calibrate them.
   Current banks contain exercise variants; ACT tiers remain unused.
5. Split large modules when a concrete change benefits from doing so. (No
   in-site calculator: see Next item 4.)

The dated history below records earlier decisions; the 2026-10-02 source-based
version policy replaces the older eight-seed, visible-fields-only policy.

## Why SAT Math practice overstated readiness

A student whose practice here pointed to about 700 in SAT Math scored about 500
on the real test. The SAT Math Hard tier explains most of the gap (measured
2026-09-25):

- **Every Hard stem names its method.** `tools/generators/generate-sat-math.js`
  appends `Use the ${family} structure for this case.` to every stem, so items
  read "Use the at least one via complement structure" or "Use the inscribed
  angle theorem structure". Recognizing the structure *is* the Hard skill
  (`docs/difficulty-calibration.md`); the stem does it for the student.
- **Filler hides repetition.** 146 of 150 Hard stems also carry a filler
  sentence ("Work from the … relationship shown, and verify the result in the
  original conditions."). Stripping both leaves at most 121 distinct Hard
  shapes, probably fewer.
- **The difficulty gate passes on a label.** Median solution steps are 3 / 3 / 3
  for Easy / Medium / Hard; only `estimatedSeconds`, which the generator assigns
  per tier, separates them.
- **26.6% of SAT Math is answerable without reading the question.**

## Done

- **Hard SAT Math templates**, then **templates for all of SAT**
  (2026-09-25): SAT Math and SAT Reading and Writing are generated from
  templates; a run takes at most one question per template and per topic and
  is described by a code. This replaced the fixed SAT banks for practice.
- **Digital test mode** for every session, with feedback after each question
  or at the end, any question count, an optional real-pace timer, and resume
  after reload.
- **A cold review** (2026-09-25, recorded in
  [`reviews/2026-09-25-cold-review.md`](reviews/2026-09-25-cold-review.md))
  found that practice still overstated readiness, through tier inflation,
  answer tells, unrecorded skips and full-length practice from the
  discredited bank, and that the site taught nothing. Everything below came
  from it:
  - **Honest templates.** Every template was re-tiered against
    `difficulty-calibration.md`; mixed templates were split; wrong and
    ambiguous keys were fixed; and 88 templates were added (SAT Math 118 →
    171, Reading and Writing 86 → 110), including graph-based Algebra and
    Advanced Math, high-register words, original period prose and poems,
    graph evidence, and conventions items that test two decisions at once.
  - **A gate for answer tells** (`docs/question-templates.md`, checks 1–12):
    runtime-shaped seeds, draws that fail their own check never served, key
    length, extreme values, openers, recurring choices, declared grammar
    features, the blind hub strategy (now about 27% on every tier, from
    35–40%), transition words, variety, and figures that survive the
    sanitizer.
  - **Versioned templates**, so an old question id knows when its template
    has changed; **runs** that rotate by recency and follow the domain
    weights.
  - **Every answer recorded**: blanks count as wrong, hinted answers apart,
    time per question kept, legacy bank answers out of accuracy, template
    answers at their current tier (`src/lib/progress.js`, record v3).
  - **Learn**: a lesson per SAT skill with worked examples, linked from every
    explanation and from Progress, plus general pages and a Math plan for a
    student near 500; the Study tips' factual errors fixed.
  - **Tests on screen**: one module, one section with Module 2 routed by
    Module 1, or the full-length SAT with a break; and **skill drills** that
    reuse templates with fresh seeds.
  - **Review** with spaced re-practice (1, 3, 7, 21 days; fresh versions from
    the second return) and an error log with reasons and rules.
  - **Progress** with a diagnostic, a skill map with practice states,
    pacing, history, a plan, and download and restore.
  - **Booklets from templates** in the module structure.
  - **Typeset math** and **dark mode** outside the test screen.
- **A second cold review** (2026-09-26, recorded in
  [`reviews/2026-09-26-cold-review.md`](reviews/2026-09-26-cold-review.md))
  found the skill map could be passed by chance, repeats counted as new
  evidence, Hard still inflated, tells the gate did not measure, a saved
  test lost silently, and the ACT banks where the SAT banks had been. From
  it:
  - **Honest evidence.** The gate is 24 of the last 30 Medium, Mastered 10
    of the last 15 Hard, each window over two days and two designs, each
    question counted once at its first answer; answers to questions seen
    before are left out of accuracy; a correct answer after a hint is a
    miss; Hard accuracy is shown beside Hard accuracy on each design's first
    appearance; ACT skills show accuracy only.
  - **Honest templates.** Math and Reading and Writing re-tiered again
    (about 30 Hard templates moved down, mixed ones split), one wrong key
    fixed, and 36 templates added (SAT Math 172 → 188, Reading and Writing
    110 → 120), most of them Hard designs; thin Hard cells grown to 40–60
    distinct items.
  - **More gates:** look-alike pairs (check 13), most-similar pairs and
    text hubs (checks 14 and 8), short choices by length, visible text slips
    (check 15), approximation keys, declared tiers; Learn must state the
    app's bars.
  - **One next step** on every page, following the SAT Math plan, with a
    diagnostic that places you in it and a first-visit "Start here".
  - **Official scores** recorded beside recent accuracy (the start of item 2
    below); **highlights, notes and a line reader**; **protected tests** in
    their own slot, a discard that records what was seen, and module clocks
    that keep running; per-section full-length reports; per-test plans;
    Review rules that come back; one History row per test.
  - **Learn**: about 50 more taught recognitions with worked examples; the
    scoring, pacing, plan and ACT blueprint corrections.
  - **ACT**: whole passages in English and Reading sets, two wrong keys
    fixed, tiers no longer used.

## Next

In-flight branches, the order to integrate them, and smaller open items
are in [`handoff.md`](handoff.md).

1. **Retire the fixed SAT banks** (in progress, 2026-09-26). Practice, tests
   and booklets no longer use them; they remain for old attempt ids,
   `core.js`'s `sat-full` blueprint and the smoke test. Move those off and
   delete the banks and their generators.
2. **Calibrate against real results.** Tiers are judged, not measured.
   Progress now records official Bluebook practice-test and SAT scores beside
   Liminal accuracy over the 28 days before each (2026-09-26), and the
   progress file carries them. Next: with several students' files, shared
   with consent, check whether Hard accuracy tracks the official section
   scores, and re-tier templates where it does not.
3. **Measure the tiers.** Tiers are still judged by a rubric; the new Hard
   templates of 2026-09-26 were checked by their authors, not by a cold
   reader. A cold read of the new Hard designs, then calibration (item 2).
4. **No in-site graphing calculator, by the owner's choice** (2026-10-16).
   - **Decision.** The site carries no calculator and no launcher. Math
     directions tell students to open their own, such as
     desmos.com/calculator, in another window beside the practice, as an
     end user of desmos.com. The Desmos routes, the Desmos drill and the
     Desmos Learn page stay.
   - **Why not embed.** Embedding would also need Desmos's consent. Its
     Terms of Service, section 5 (last modified 2026-07-15), say: "You may
     not frame or mirror the Desmos Tools without our prior consent." The
     free API tier is limited to personal, non-commercial use or a 90-day
     internal trial, and a public page counts as production use. A
     look-alike calculator was considered and rejected: practice should use
     the real tool's keystrokes and behaviour, as on test day.
   - **To revisit.** Get written consent from Desmos
     (partnerships@desmos.com) and the owner's decision first.
5. **ACT templates.** ACT Math templates are being built (2026-09-26); then
   passage-set templates for Science, slot templates over authored English
   passages, and Reading kept as authored sets. Until then the ACT banks
   carry method-naming leads in Math, near-duplicate Science items, and
   English and Reading answer tells, and ACT shows accuracy only.
6. **Split `src/lib/core.js`** (in progress, 2026-09-26), then the largest
   views (`review.js`, `practice.js`) and the test shell.
7. **Widen the template fingerprint.** Eight seeds miss edits that change
   only rare draws, so two versions were bumped by hand on 2026-09-26.

## Decided

- **The skill gate must be hard to pass by chance** (2026-09-26). A window
  checked after every set is met by luck far more often than its bar
  suggests: a student right 70% of the time met the old 16-of-20 gate within
  60 Medium answers 82% of the time, and a student right on 30% of Hard
  questions reached the old Mastered (3 of 5) within 20 answers 70% of the
  time. The bars are now 24 of 30 Medium and 10 of 15 Hard, over two days
  and two designs, first answers only (about 50% and 1% for those
  students), and the Learn plan must state them.
- **A second answer to the same question is not evidence** (2026-09-26): it
  tests memory of the question. Repeats stay in the record and drive Review
  but are left out of accuracy and the gate.
- **Discard records what was seen** (2026-09-26): every question a set
  showed, answered or blank; Save and exit records nothing and resumes. A
  test module's clock runs on the wall clock, as on test day.
- **ACT difficulty labels are not used** (2026-09-26) until ACT is built
  from judged templates: Hard differed from Easy by label only.
- **The SAT Math learning-loop changes are not ported to ACT yet**
  (2026-10-16).
  - **What reaches ACT anyway.** Only the section-agnostic parts apply
    unchanged, and tests hold them: the once-a-day Review cap and set
    limit, and the weekly report's counts (its SAT-only parts are omitted).
  - **Blocked or needing an ACT design.** Tracks, budgets, Hard mixing,
    gates and tier moves are blocked by unverified ACT tiers and banks too
    small for the gate's windows. Desmos routes would need keys by bank
    family. Official checks have no ACT question bank, only four official
    tests tagged by reporting category. ACT has no in-site lessons.
  - **Revisit** after the SAT changes have run for a few weeks, or at once
    if a student switches to the ACT.
  - **Cheapest ACT steps, in order:**
    - English and Reading next steps as timed passage sets, since today a
      10-question drill spans about 10 passages;
    - a 40-minute Writing timer;
    - ACT Math drills reading the `templateFamily:` tag when spreading
      families;
    - official ACT scores (1–36) by reporting category.
  - **Found by the same review.** The English bank follows the legacy
    blueprint (about 54% Conventions), against the enhanced ACT's 38–43%.

- **No scaled score estimates** (2026-09-25). The prototype above mapped
  accuracy on its own generated items onto an official practice test's
  raw-to-scaled conversion. Its items, including the ones labeled Hard, are
  much easier than the real test's (for example, "What is the solution to
  5(x + 4) = x − 8?" labeled Hard), so the estimate runs high. It is the
  likely source of the practice reading of about 700 in Math that preceded a
  real score of about 500. An estimate needs items calibrated against real
  performance; until then Liminal reports accuracy, with Hard accuracy on
  its own.
- **Module 2 routing is a fixed practice rule** (2026-09-25): the harder
  Module 2 at 60% or more of Module 1, labelled as an approximation wherever
  it appears. College Board does not publish its routing, and the rule
  exists to make practice feel like the test, not to predict a score.
- **A correct answer after a hint does not count as correct** (2026-09-25),
  in accuracy, the skill map or the review schedule: the question tested the
  hint, not the student. It is shown apart.
- **A template's version tracks what the student sees** (2026-09-25): the
  fingerprint hashes the question, choices, key and teaching text, not the
  tier or other metadata, so relabeling a template re-tiers old answers
  without marking them as answered on a different question.
