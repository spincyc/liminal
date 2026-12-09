"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const A = require("../src/lib/ap-assessment");
const F = require("./fixtures/ap-fixtures");

const plan = F.plan;
const course = id => plan.courses.find(c => c.id === id);

test("disclaimer matches the owner-approved wording and the weekly constant", () => {
  assert.equal(A.DISCLAIMER, "AP® and Advanced Placement® are trademarks registered by the College Board, which is not affiliated with, and does not endorse, this website.");
  const W = require("../src/lib/weekly");
  if (W.AP_DISCLAIMER) assert.equal(W.AP_DISCLAIMER, A.DISCLAIMER);
  assert.equal(plan.notice, A.DISCLAIMER);
});

test("numbering, counts and raw-point tallies", () => {
  const doc = F.unitTest("calculus-ab", 1);
  const entries = A.entries(doc);
  assert.deepEqual(entries.filter(e => A.isMc(e.item)).map(e => e.number), Array.from({ length: 12 }, (_, i) => i + 1));
  assert.deepEqual(entries.filter(e => !A.isMc(e.item)).map(e => e.number), [1, 2]);
  assert.deepEqual(A.counts(doc), { mc: 12, fr: 2, minutes: 56, points: 30 });
  const tally = A.tally(doc);
  assert.deepEqual(tally.sections.map(s => [s.id, s.items, s.points]), [["I", 12, 12], ["II", 2, 18]]);
  assert.deepEqual(tally.units, [{ unit: 1, items: 14, points: 30 }]);
  const raw = A.rawPoints(doc, { mc: { 1: "A", 2: "A", 3: "C" }, fr: { "ab-u1-fr1": { a: 3, b: 9, c: "x" } } });
  assert.deepEqual(raw.sections.map(s => s.earned), [2, 6], "MC 1 and 3 right; FR part b capped at its 3 points");
  assert.equal(JSON.stringify(A.tally(doc)).includes("scaled"), false);
});

test("student copies carry no keys, rationales, rubrics, answers, topics or answer-only figures", () => {
  const doc = F.unitTest("physics-1", 1);
  doc.sections[1].parts[0].items[0].answerFigureIds = ["p1-u1-f2"];
  doc.figures.push({ id: "p1-u1-f2", alt: "Answer sketch." , svg: "<svg/>" });
  doc.figures[0].svg = F.FIGURE_SVG;
  const student = A.studentCopy(doc);
  const text = JSON.stringify(student);
  for (const secret of ["Fixture rationale", "Placeholder note", "Fixture criterion", "Fixture answer", "Fixture step", "\"key\"", "\"topics\"", "\"type\"", "p1-u1-f2", "\"rubric\"", "\"units\""]) {
    assert.equal(text.includes(secret), false, "student copy leaks " + secret);
  }
  assert.equal(student.format, "liminal-ap-student-booklet");
  assert.equal(student.sections[0].parts[0].items[1].figureIds[0], "p1-u1-f1");
  assert.deepEqual(student.figures.map(f => f.id), ["p1-u1-f1"]);
  assert.equal(student.sections[1].parts[0].items[0].points, 10);
  assert.equal(student.answerSheet.mc.length, 12);
  assert.deepEqual(student.answerSheet.fr.map(r => r.labels), [["a", "b", "c"], ["a", "b", "c"]]);
  const key = A.keyCopy(doc);
  const keyText = JSON.stringify(key);
  for (const shown of ["Fixture rationale", "Placeholder note", "Fixture criterion", "Fixture answer", "\"key\":\"A\"", "\"type\":\"MR\"", "p1-u1-f2"]) assert.ok(keyText.includes(shown), "key copy lacks " + shown);
  assert.equal(key.format, "liminal-ap-answer-key");
  assert.ok(Array.isArray(key.tally.units));
});

test("key balance: letter shares and the unique longest choice", () => {
  const doc = F.unitTest("calculus-ab", 1);
  assert.deepEqual(A.keyBalance(doc).problems, []);
  const allA = F.unitTest("calculus-ab", 1);
  A.entries(allA).filter(e => A.isMc(e.item)).forEach(e => { e.item.key = "A"; });
  assert.ok(A.keyBalance(allA).problems.some(p => /key A is 12 of 12/.test(p)));
  assert.ok(A.keyBalance(allA).problems.some(p => /key B is 0 of 12/.test(p)));
  const longest = F.unitTest("calculus-ab", 1);
  A.entries(longest).filter(e => A.isMc(e.item)).forEach((e, i) => { if (i < 6) e.item.choices[A.LETTERS.indexOf(e.item.key)] += " (a deliberately long choice)"; });
  assert.equal(A.keyBalance(longest).longest, 6);
  assert.ok(A.keyBalance(longest).problems.some(p => /unique longest choice in 6 of 12/.test(p)));
});

test("blueprints: unit tests and practice exams match content/ap.json", () => {
  for (const id of A.COURSES) {
    assert.deepEqual(A.blueprintProblems(F.unitTest(id), course(id)), [], id + " unit test");
    assert.deepEqual(A.blueprintProblems(F.practiceExam(id), course(id)), [], id + " practice exam");
  }
  const wrong = F.unitTest("calculus-ab", 2);
  wrong.sections[0].parts[1].calculator = "none";
  wrong.sections[0].parts[0].items.pop();
  wrong.sections[1].parts[0].items[0].parts[0].points = 4;
  wrong.sections[1].parts[0].items[0].topics = ["AB.3.1"];
  const problems = A.blueprintProblems(wrong, course("calculus-ab")).join("\n");
  assert.match(problems, /part A has 7 questions; the blueprint has 8/);
  assert.match(problems, /part B calculator is none; the blueprint has graphing/);
  assert.match(problems, /worth 10 points; free response is worth 9/);
  assert.match(problems, /first topic must be in unit 2/);
  assert.match(problems, /uses later topic AB\.3\.1/);
  const exam = F.practiceExam("physics-1");
  exam.sections[0].parts[0].minutes = 90;
  exam.sections[0].parts[0].items[0].topics = ["P1.2.1"];
  exam.sections[1].parts[0].items[1].type = "MR";
  const examProblems = A.blueprintProblems(exam, course("physics-1")).join("\n");
  assert.match(examProblems, /is 90 minutes; the exam allows 85/);
  assert.match(examProblems, /unit 1 has 4 multiple-choice questions; the blueprint has 5/);
  assert.match(examProblems, /exactly one free-response question of each type/);
  const ab = F.practiceExam("calculus-ab");
  ab.sections[1].parts[0].items.forEach(item => { delete item.context; });
  assert.match(A.blueprintProblems(ab, course("calculus-ab")).join("\n"), /at least 2 free-response questions in real-world contexts/);
  const twin = F.unitTest("physics-c-mechanics", 1, { types: ["EDA", "EDA"] });
  assert.match(A.blueprintProblems(twin, course("physics-c-mechanics")).join("\n"), /free-response types must differ/);
});

test("claims lint flags promises and predictions, not negations or the disclaimer", () => {
  const flagged = text => A.claimProblems(text).map(c => c.claim);
  assert.deepEqual(flagged("Finish the course and you will score a 5 on the exam."), ["score-of-5"]);
  assert.deepEqual(flagged("Results guaranteed."), ["guarantee"]);
  assert.deepEqual(flagged("This course guarantees a 5."), ["guarantee"]);
  assert.deepEqual(flagged("Students are guaranteed to pass."), ["guarantee"]);
  assert.deepEqual(flagged("Guaranteed success on the AP® exam."), ["guarantee"]);
  assert.deepEqual(flagged("Our method guarantees higher scores."), ["guarantee"]);
  assert.deepEqual(flagged("This tool can predict your AP score."), ["predict-score"]);
  assert.deepEqual(flagged("An official practice exam."), ["official"]);
  assert.deepEqual(flagged("Convert raw points to the 1–5 scale."), ["score-scale"]);
  assert.deepEqual(flagged("A College Board-approved course."), ["endorsement"]);
  assert.deepEqual(flagged("Earn college credit with this course."), ["pass-or-credit"]);
  assert.deepEqual(flagged("Our AP's best course."), ["mark-as-noun"]);
  for (const fine of [A.DISCLAIMER, "These are practice, not AP scores, and give no score conversion.", "Earn 3 points for a correct setup.",
    "Predict how the period changes when the mass doubles.",
    "Because f is continuous on [1, 5], the Intermediate Value Theorem guarantees a c in (1, 5) with f(c) = 0.",
    "The Mean Value Theorem guarantees a point where the instantaneous rate equals the average rate.",
    "The Extreme Value Theorem guarantees that f attains a maximum on a closed interval.",
    "With no external impulse, conservation of momentum guarantees that the total momentum stays 4.2 kg·m/s.", "Practice with College Board's official equation sheet.", "It is not an authorized AP course.", "Review units 1–5 before the test."]) {
    assert.deepEqual(A.claimProblems(fine), [], fine);
  }
});

test("identities ignore choice order and see figure drawings", () => {
  const a = { prompt: "Find  the value.", choices: ["1", "2", "3", "4"], figureIds: ["x-f1"] };
  const b = { prompt: "find the value.", choices: ["4", "3", "2", "1"], figureIds: ["y-f9"] };
  assert.equal(A.identity(a, [{ id: "x-f1", svg: "<svg>a</svg>" }]), A.identity(b, [{ id: "y-f9", svg: "<svg>a</svg>" }]));
  assert.notEqual(A.identity(a, [{ id: "x-f1", svg: "<svg>a</svg>" }]), A.identity(b, [{ id: "y-f9", svg: "<svg>b</svg>" }]));
});

test("ap.html routes resolve and round-trip", () => {
  assert.equal(A.route(), "#");
  assert.equal(A.route("calculus-ab"), "#calculus-ab");
  assert.equal(A.route("calculus-ab", "unit", "u3"), "#calculus-ab/u3");
  assert.equal(A.route("physics-1", "student", "unit-2"), "#physics-1/test/unit-2");
  assert.equal(A.route("physics-1", "key", "practice-exam"), "#physics-1/test/practice-exam/key");
  assert.equal(A.route("physics-1", "reference"), "#physics-1/reference");
  assert.equal(A.route("calculus", "student", "unit-1"), "");
  assert.equal(A.route("physics-1", "student", "unit-1/../x"), "");
  const at = hash => { const r = A.resolve(plan, hash); return [r.view, r.course && r.course.id, r.unitId, r.assessmentId, r.copy, r.invalid]; };
  assert.deepEqual(at(""), ["hub", null, null, null, null, false]);
  assert.deepEqual(at("#calculus-ab"), ["plan", "calculus-ab", null, null, null, false]);
  assert.deepEqual(at("#calculus-ab/u9"), ["plan", "calculus-ab", "u9", null, null, false]);
  assert.deepEqual(at("#calculus-ab/test/unit-8/key"), ["assessment", "calculus-ab", null, "unit-8", "key", false]);
  assert.deepEqual(at("#physics-c-mechanics/test/unit-8"), ["plan", "physics-c-mechanics", null, null, null, true], "C:M has seven unit tests");
  assert.deepEqual(at("#calculus-ab/reference"), ["plan", "calculus-ab", null, null, null, true], "AB has no reference");
  assert.deepEqual(at("#physics-1/reference"), ["reference", "physics-1", null, null, null, false]);
  assert.deepEqual(at("#nope"), ["hub", null, null, null, null, true]);
  assert.deepEqual(A.planCourses(plan).map(c => c.id), A.COURSES);
});

test("BC uses editorial unit objectives without inventing official granular topic numbers", () => {
  assert.equal(A.isCalculus("calculus-ab"), true);
  assert.equal(A.isCalculus("calculus-bc"), true);
  assert.equal(A.isCalculus("physics-c-mechanics"), false);
  assert.equal(A.topicUnit("BC.10.POWER_SERIES"), 10);
  assert.equal(A.topicUnit("BC.1.LIMITS"), 1);
  assert.equal(A.topicUnit("AB.5.3"), 5);
  for (const invalid of ["BC.1.1", "BC.0.LIMITS", "BC.11.SERIES", "BC.01.LIMITS", "BC.1.lowercase", "BC.1._LIMITS", "BC.1.LIMITS_", "BC.REVIEW", "BC.BEYOND"]) {
    assert.equal(A.topicUnit(invalid), null, invalid);
  }
  assert.equal(A.isAssessmentTopic({ id: "BC.10.POWER_SERIES", kind: "editorial-objective" }, "calculus-bc"), true);
  assert.equal(A.isAssessmentTopic({ id: "BC.10.POWER_SERIES", kind: "content" }, "calculus-bc"), false);
  assert.equal(A.isAssessmentTopic({ id: "AB.1.2", kind: "content" }, "calculus-bc"), false);
  assert.equal(A.isAssessmentTopic({ id: "AB.1.2", kind: "editorial-objective" }, "calculus-ab"), false);
  const topics = A.topicsForUnit(plan, "calculus-bc", 10);
  assert.ok(topics.length > 0);
  assert.ok(topics.every(topic => topic.id.startsWith("BC.10.") && topic.kind === "editorial-objective"));
  assert.equal(A.route("calculus-bc", "key", "unit-10"), "#calculus-bc/test/unit-10/key");
  assert.equal(A.resolve(plan, "#calculus-bc/test/unit-10/key").copy, "key");
  assert.equal(A.resolve(plan, "#calculus-bc/reference").invalid, true, "BC has no physics formula reference");
});

test("exam-prep kinds, ID segments, refs and routes resolve from the BC prep block", () => {
  const bc = course("calculus-bc");
  assert.deepEqual([A.segment("unit-3"), A.segment("practice-exam"), A.segment("practice-exam-b"), A.segment("mixed-2"), A.segment("fr-polar"), A.segment("nope")],
    ["u3", "pe", "peb", "mixed-2", "fr-polar", ""]);
  assert.deepEqual(A.examIds(bc), ["practice-exam", "practice-exam-b", "practice-exam-c", "practice-exam-d"]);
  assert.equal(A.assessmentKind(bc, "unit-4"), "unit-test");
  assert.equal(A.assessmentKind(bc, "practice-exam-c"), "practice-exam");
  assert.equal(A.assessmentKind(bc, "mixed-6"), "mixed-set");
  assert.equal(A.assessmentKind(bc, "fr-series"), "fr-set");
  assert.equal(A.assessmentKind(bc, "practice-exam-z"), null, "only forms the plan lists");
  assert.equal(A.assessmentKind(course("calculus-ab"), "mixed-1"), "mixed-set", "AB has its own prep block");
  assert.equal(A.assessmentKind(course("physics-1"), "fr-experimental-design"), "fr-set");
  assert.equal(A.assessmentKind(course("calculus-ab"), "fr-polar"), null, "only the archetypes a course's plan lists");
  assert.equal(A.guideKind(bc, "review-u10"), "unit-review");
  assert.equal(A.guideKind(bc, "fr-polar"), "fr-archetype");
  assert.equal(A.guideKind(bc, "memory-sheet"), "strategy");
  assert.equal(A.guideKind(bc, "unit-1"), null);
  assert.equal(A.guideKind(course("physics-c-mechanics"), "calculus-methods"), "strategy");
  assert.equal(A.guideKind(course("physics-1"), "calculus-methods"), null);
  assert.equal(A.refHref("calculus-bc", "week:14"), "weeks.html#ap/calculus-bc/14");
  assert.equal(A.refHref("calculus-bc", "week:14"), "weeks.html" + require("../src/lib/weekly").route("ap", "calculus-bc", 14), "matches the weekly route");
  assert.equal(A.refHref("calculus-bc", "key:practice-exam-b"), "#calculus-bc/test/practice-exam-b/key");
  assert.equal(A.refHref("calculus-bc", "test:mixed-1"), "#calculus-bc/test/mixed-1");
  assert.equal(A.refHref("calculus-bc", "guide:review-u1"), "#calculus-bc/guide/review-u1");
  assert.equal(A.refHref("calculus-bc", "unit:u3"), "#calculus-bc/u3");
  for (const bad of ["week:0", "week:37", "test:../x", "page:1", "", "guide:Bad"]) assert.equal(A.refHref("calculus-bc", bad), "", bad);
  const at = hash => { const r = A.resolve(plan, hash); return [r.view, r.course && r.course.id, r.assessmentId, r.copy, r.guideId, r.invalid]; };
  assert.deepEqual(at("#calculus-bc/prep"), ["prep", "calculus-bc", null, null, null, false]);
  assert.deepEqual(at("#calculus-bc/guide/fr-polar"), ["guide", "calculus-bc", null, null, "fr-polar", false]);
  assert.deepEqual(at("#calculus-bc/test/fr-polar/key"), ["assessment", "calculus-bc", "fr-polar", "key", null, false]);
  assert.deepEqual(at("#calculus-bc/test/practice-exam-d"), ["assessment", "calculus-bc", "practice-exam-d", "student", null, false]);
  assert.deepEqual(at("#calculus-bc/guide/unknown"), ["plan", "calculus-bc", null, null, null, true]);
  assert.deepEqual(at("#physics-1/prep"), ["prep", "physics-1", null, null, null, false]);
  assert.deepEqual(at("#physics-1/guide/fr-polar"), ["plan", "physics-1", null, null, null, true], "a guide another course lists");
  assert.equal(A.route("calculus-bc", "prep"), "#calculus-bc/prep");
  assert.equal(A.route("calculus-bc", "guide", "x/../y"), "");
});

test("mixed and free-response set blueprints hold the exam's pace and order", () => {
  const bc = course("calculus-bc");
  assert.deepEqual(A.blueprintProblems(F.mixedSet(1), bc), []);
  assert.deepEqual(A.blueprintProblems(F.frSet("fr-polar"), bc), []);
  const narrow = F.mixedSet(2);
  A.entries(narrow).forEach(({ item }) => { item.topics = [F.topicsOf("calculus-bc", 6)[0]]; });
  assert.match(A.blueprintProblems(narrow, bc).join("\n"), /draws on 1 units; mixed sets draw on at least 7/);
  const slow = F.mixedSet(1); slow.sections[0].parts[1].minutes = 20;
  assert.match(A.blueprintProblems(slow, bc).join("\n"), /part B is 20 minutes; the blueprint has 15/);
  const reversed = F.frSet("fr-polar");
  reversed.sections[0].parts.reverse(); reversed.sections[0].parts.forEach((p, i) => { p.id = "AB"[i]; });
  assert.match(A.blueprintProblems(reversed, bc).join("\n"), /exam's order/);
  const paced = F.frSet("fr-polar"); paced.sections[0].parts[0].minutes = 20;
  assert.match(A.blueprintProblems(paced, bc).join("\n"), /2 questions take 30/);
  const heavy = F.frSet("fr-polar"); heavy.sections[0].parts[1].items[0].parts[0].points = 4; heavy.sections[0].parts[1].items[0].parts[0].rubric.push({ points: 1, criterion: "Extra." });
  assert.match(A.blueprintProblems(heavy, bc).join("\n"), /worth 10 points; free response is worth 9/);
  assert.deepEqual(A.keyBalance(F.frSet("fr-polar")).problems, [], "sets without multiple choice have no key balance");
});

test("physics free-response sets practise one type at that type's pace and points", () => {
  const p1 = course("physics-1");
  assert.deepEqual(A.blueprintProblems(F.physicsFrSet(), p1), []);
  assert.deepEqual(A.blueprintProblems(F.physicsFrSet("physics-c-mechanics", "fr-qualitative-quantitative", "QQT"), course("physics-c-mechanics")), []);
  const slow = F.physicsFrSet(); slow.sections[0].parts[0].minutes = 100;
  assert.match(A.blueprintProblems(slow, p1).join("\n"), /part A is 100 minutes; 4 questions take 108/);
  const mixedTypes = F.physicsFrSet(); mixedTypes.sections[0].parts[0].items[3] = F.physicsFrSet("physics-1", "fr-experimental-design", "MR").sections[0].parts[0].items[3];
  assert.match(A.blueprintProblems(mixedTypes, p1).join("\n"), /practises one question type/);
  const heavy = F.physicsFrSet(); heavy.sections[0].parts[0].items[0].parts[0].points = 5; heavy.sections[0].parts[0].items[0].parts[0].rubric.push({ points: 1, criterion: "Extra." });
  assert.match(A.blueprintProblems(heavy, p1).join("\n"), /\(EDA\) is worth 11 points; that type is worth 10/);
  const untyped = F.physicsFrSet(); delete untyped.sections[0].parts[0].items[1].type;
  assert.match(A.blueprintProblems(untyped, p1).join("\n"), /needs a free-response type/);
});

test("guide checks are numbered in reading order across sections", () => {
  const doc = F.guide("review-u2");
  assert.deepEqual(A.guideChecks(doc).map(c => [c.number, c.block.id]), [1, 2, 3, 4].map(n => [n, "bc-review-u2-c" + n]));
  assert.deepEqual(A.guideChecks({}), []);
});

test("26-course registry across 7 discipline groups, 2–5 char prefixes, assessed flag and group routes", () => {
  assert.equal(A.COURSES.length, 26);
  assert.deepEqual(A.GROUPS.map(g => g.id), ["mathematics", "computer-science", "physics", "sciences", "english", "economics-business", "history-social"]);
  assert.equal(A.CALCULATOR["four-function"], "Four-function calculator");
  assert.equal(A.CALCULATOR.scientific, "Four-function or scientific calculator");
  assert.equal(A.topicUnit("P2.15.MODERN_PHYSICS"), 15);
  assert.equal(A.topicUnit("EM.13.MAXWELL_INDUCTION"), 13);
  assert.equal(A.topicUnit("CSA.4.ARRAYLIST_ALGS"), 4);
  assert.equal(A.topicUnit("CSP.3.LIST_PROCEDURES"), 3);
  assert.equal(A.topicUnit("CYB.3.FIREWALLS_SEGMENTATION"), 3);
  assert.equal(A.topicUnit("BIO.8.COMMUNITY_ECOLOGY"), 8);
  assert.equal(A.topicUnit("CH.9.GALVANIC_CELLS"), 9);
  assert.equal(A.topicUnit("ES.9.CLIMATE_FORCES"), 9);
  assert.equal(A.topicUnit("PC.4.MATRICES"), 4);
  assert.equal(A.topicUnit("ST.5.REGRESSION_INFERENCE"), 5);
  assert.equal(A.topicUnit("ELANG.1.EXIGENCE_AUDIENCE_PURPOSE"), 1);
  assert.equal(A.topicUnit("ELIT.9.MINOR_CHARACTERS_RESOLUTION"), 9);
  assert.equal(A.topicUnit("MAC.4.MONEY_MARKET_RESERVES"), 4);
  assert.equal(A.topicUnit("MIC.4.OLIGOPOLY_GAME_THEORY"), 4);
  assert.equal(A.topicUnit("BPF.5.LONG_TERM_WEALTH_PLANNING"), 5);
  assert.equal(A.topicUnit("PSY.2.MEMORY_ENCODING_STORAGE"), 2);
  assert.equal(A.topicUnit("USGOV.5.VOTING_RIGHTS_TURNOUT_MODELS"), 5);
  assert.equal(A.topicUnit("CGOV.2.PARLIAMENTARY_PRESIDENTIAL_SEMI"), 2);
  assert.equal(A.topicUnit("HG.6.URBAN_INTERNAL_STRUCTURE_MODELS"), 6);
  assert.equal(A.topicUnit("USH.7.GREAT_DEPRESSION_NEW_DEAL"), 7);
  assert.equal(A.topicUnit("WH.4.COLUMBIAN_EXCHANGE_ECOLOGY"), 4);
  assert.equal(A.topicUnit("EH.6.FIRST_SECOND_INDUSTRIALIZATION"), 6);
  assert.equal(A.topicUnit("P2.16.TOO_HIGH"), null);
  assert.deepEqual(A.assessedUnits(course("precalculus")).map(u => u.unit), [1, 2, 3]);
  assert.deepEqual(A.assessedUnits(course("business-personal-finance")).map(u => u.unit), [1, 2, 3, 4]);
  assert.deepEqual(A.assessedUnits(course("physics-2")).map(u => u.unit), [9, 10, 11, 12, 13, 14, 15]);
  assert.deepEqual(A.assessedUnits(course("physics-c-em")).map(u => u.unit), [8, 9, 10, 11, 12, 13]);
  assert.equal(A.hasWeekly(course("calculus-ab")), true);
  assert.equal(A.hasWeekly(course("biology")), false);
  assert.equal(A.hasWeekly(course("us-history")), false);
  assert.equal(A.referenceId(course("chemistry")), "chemistry");
  assert.match(A.referenceLabel(course("chemistry")), /Periodic Table/i);
  assert.equal(A.referenceId(course("precalculus")), null);
  assert.equal(A.referenceId(course("macroeconomics")), null);
  for (const gid of ["sciences", "english", "economics-business", "history-social"]) {
    assert.equal(A.route("group", gid), "#group/" + gid);
    const resolved = A.resolve(plan, "#group/" + gid);
    assert.equal(resolved.view, "hub");
    assert.equal(resolved.group, gid);
    assert.equal(resolved.invalid, false);
  }
  assert.equal(A.route("group", "unknown"), "");
  assert.equal(A.resolve(plan, "#group/unknown").invalid, true);
});

test("5-choice MC (A–E) courses use 5-letter sheets, [10%, 30%] key balance, and E scoring/projection", () => {
  for (const id of ["macroeconomics", "microeconomics", "human-geography"]) {
    assert.equal(A.choiceCountFor(id), 5);
    assert.deepEqual(A.lettersFor(id), ["A", "B", "C", "D", "E"]);
  }
  assert.equal(A.choiceCountFor("us-history"), 4);
  assert.deepEqual(A.lettersFor("us-history"), ["A", "B", "C", "D"]);
  const mac = F.unitTest("macroeconomics", 1);
  assert.equal(mac.sections[0].parts[0].items[0].choices.length, 5);
  assert.deepEqual(A.keyBalance(mac, course("macroeconomics")).problems, []);
  const student = A.studentCopy(mac);
  assert.deepEqual(student.answerSheet.mc[0].letters, ["A", "B", "C", "D", "E"]);
  assert.equal(JSON.stringify(student).includes("Placeholder note for choice E"), false);
  const key = A.keyCopy(mac);
  assert.ok(key.sections[0].parts[0].items[0].distractorNotes.E, "key copy retains choice E distractor note");
  assert.equal(A.rawPoints(mac, { mc: { 5: "E" } }).sections[0].earned, 1, "choice E scores 1 when keyed");
  const skewed = F.unitTest("macroeconomics", 1);
  A.entries(skewed).filter(e => A.isMc(e.item)).forEach((e, i) => { e.item.key = i < 6 ? "E" : "A"; });
  const probs = A.keyBalance(skewed, course("macroeconomics")).problems.join("\n");
  assert.match(probs, /between 10% and 30%/);
});

test("multi-part FR sections sharing calculator none (History) validate practice exams and single/two-part FR sets", () => {
  for (const id of ["us-history", "world-history", "european-history"]) {
    const c = course(id);
    assert.deepEqual(A.frExamPolicies(c), ["none", "none"]);
    assert.deepEqual(A.blueprintProblems(F.practiceExam(id), c), [], id + " practice exam");
    assert.deepEqual(A.blueprintProblems(F.frSet("fr-short-answer", id, { types: ["SAQ", "SAQ", "SAQ"] }), c), [], id + " single-part SAQ workshop");
    assert.deepEqual(A.blueprintProblems(F.frSet("fr-document-based", id, { types: ["DBQ", "DBQ"] }), c), [], id + " single-part DBQ workshop");
    assert.deepEqual(A.blueprintProblems(F.frSet("fr-long-essay", id, { types: ["LEQ", "LEQ"] }), c), [], id + " single-part LEQ workshop");
  }
  // Misplaced DBQ in Part A (which expects 3 SAQs) is rejected.
  const swapped = F.practiceExam("us-history");
  const saq = swapped.sections[1].parts[0].items[2];
  const dbq = swapped.sections[1].parts[1].items[0];
  swapped.sections[1].parts[0].items[2] = dbq;
  swapped.sections[1].parts[1].items[0] = saq;
  assert.match(A.blueprintProblems(swapped, course("us-history")).join("\n"), /section II part A needs 3 SAQ/);
  // Two-part FR set sharing calculator: "none" is also allowed when exam has two "none" FR parts.
  const twoPart = F.frSet("fr-short-answer", "us-history", { types: ["SAQ", "SAQ"] });
  const item2 = twoPart.sections[0].parts[0].items.pop();
  twoPart.sections[0].parts[0].minutes = 13;
  twoPart.sections[0].parts.push({ id: "B", minutes: 13, calculator: "none", directions: "Fixture.", items: [item2] });
  assert.deepEqual(A.blueprintProblems(twoPart, course("us-history")), []);
});

test("multi-select MC (select: 2) scores exact unordered sets and projects safely", () => {
  const csp = F.unitTest("computer-science-principles", 1);
  const mcItems = A.entries(csp).filter(e => A.isMc(e.item));
  const multi = mcItems.filter(e => A.itemSelect(e.item) === 2);
  assert.equal(multi.length, 2);
  const target = multi[0];
  const [k1, k2] = target.item.key;
  const wrong = A.LETTERS.find(l => l !== k1 && l !== k2);
  assert.equal(A.rawPoints(csp, { mc: { [target.number]: [k2, k1] } }).sections[0].earned, 1, "unordered exact match scores 1");
  assert.equal(A.rawPoints(csp, { mc: { [target.number]: [k1] } }).sections[0].earned, 0, "partial match scores 0");
  assert.equal(A.rawPoints(csp, { mc: { [target.number]: [k1, wrong] } }).sections[0].earned, 0, "wrong pair scores 0");
  assert.equal(A.rawPoints(csp, { mc: { [target.number]: [k1, k2, wrong] } }).sections[0].earned, 0, "extra selection scores 0");
  assert.equal(A.rawPoints(csp, { mc: { [target.number]: k1 } }).sections[0].earned, 0, "string response scores 0 on select 2");
  assert.equal(A.formatKey(target.item.key), `${k1}, ${k2}`);
  const student = A.studentCopy(csp);
  assert.equal(JSON.stringify(student).includes('"key"'), false);
  assert.equal(student.answerSheet.mc.filter(r => r.select === 2).length, 2);
  assert.deepEqual(A.keyBalance(csp).problems, []);
  const idA = A.identity({ prompt: "Pick two.", choices: ["1", "2", "3", "4"], select: 2 });
  const idB = A.identity({ prompt: "Pick two.", choices: ["1", "2", "3", "4"] });
  assert.notEqual(idA, idB);
});

test("shared stimuli project with their figures and affect item identity", () => {
  const doc = F.unitTest("biology", 1);
  doc.figures.push({ id: "bio-u1-f2", alt: "Stimulus chart.", svg: F.FIGURE_SVG });
  doc.stimuli = [{ id: "s1", title: "Enzyme assay", text: "A catalyst lowers activation energy.", figureIds: ["bio-u1-f2"] }];
  doc.sections[0].parts[0].items[0].stimulusId = "s1";
  doc.sections[0].parts[0].items[1].stimulusId = "s1";
  const student = A.studentCopy(doc);
  assert.equal(student.stimuli.length, 1);
  assert.equal(student.stimuli[0].id, "s1");
  assert.ok(student.figures.some(f => f.id === "bio-u1-f2"), "stimulus figures survive student projection");
  const itemA = { prompt: "What changes?", choices: ["1", "2", "3", "4"], stimulusId: "s1" };
  const id1 = A.identity(itemA, doc.figures, doc.stimuli);
  const id2 = A.identity(itemA, doc.figures, [{ id: "s1", text: "Different assay.", figureIds: ["bio-u1-f2"] }]);
  assert.notEqual(id1, id2);
});

test("frTypeCounts and singleType: false support Biology and Chemistry mixed Long/Short sets", () => {
  const bio = course("biology");
  assert.deepEqual(A.blueprintProblems(F.practiceExam("biology"), bio), []);
  const wrongCounts = F.practiceExam("biology");
  wrongCounts.sections[1].parts[0].items[0].type = "SHORT";
  wrongCounts.sections[1].parts[0].items[0].parts = [{ label: "a", prompt: "x", points: 4, rubric: [{ points: 4, criterion: "c" }], answer: "a", steps: ["s"] }];
  assert.match(A.blueprintProblems(wrongCounts, bio).join("\n"), /needs 2 LONG free-response questions; found 1/);
  const mixedFr = F.frSet("fr-experimental-results", "biology", { types: ["LONG", "SHORT"] });
  assert.deepEqual(A.blueprintProblems(mixedFr, bio), []);
  const chemExam = F.practiceExam("chemistry");
  assert.deepEqual(A.blueprintProblems(chemExam, course("chemistry")), []);
});
