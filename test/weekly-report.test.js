"use strict";

// The weekly report (lib/analytics.js weeklyReport, weeklyReportText) and
// its On track / Needs attention signal, for SAT and for ACT, plus the ACT
// side of the Review cap: ACT keeps its accuracy-only step and gets the same
// once-a-day Review and the same set size (ReviewQueue.SET_LIMIT) as SAT.

const test = require("node:test");
const assert = require("node:assert/strict");
const Analytics = require("../src/lib/analytics");
const Queue = require("../src/lib/review-queue");
const catalog = require("../content/catalog.json");

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const NOW = new Date(2026, 9, 16, 18).getTime();
const mathSection = catalog.sections.find((section) => section.key === "sat-math");
const actSections = catalog.sections.filter((section) => section.test === "ACT" &&
  (section.responseTypes || []).some((type) => type !== "essay"));
const PLAN = Analytics.PLANS["sat-math"];
const trackA = PLAN.stages.filter((stage) => stage.stage <= 2).flatMap((stage) => stage.skills);
const domainOf = (skill) => mathSection.domains.find((domain) => Object.keys(domain.skills).includes(skill)).name;

let counter = 0;
function answer(skill, daysAgo, fields) {
  counter += 1;
  return Object.assign({
    id: `w${counter}`,
    questionId: `sat-math:t${counter % 5}:s${counter}`,
    templateId: `t${counter % 5}`,
    sectionKey: "sat-math",
    test: "SAT",
    domain: domainOf(skill),
    skill,
    difficulty: "Medium",
    source: "template",
    correct: true,
    answered: true,
    hinted: false,
    timeMs: 60000,
    sessionId: "set",
    timestamp: NOW - daysAgo * DAY - (counter % 50) * 60000,
  }, fields);
}
const many = (count, skill, daysAgo, fields) => Array.from({ length: count }, () => answer(skill, daysAgo, fields));

// The answers here come from drills unless a test says otherwise: each
// set the answers name and the sessions do not is taken for a drill.
function report(input) {
  const attempts = input.attempts || [];
  const rows = Analytics.skillMap(attempts, [mathSection]);
  const known = new Set((input.sessions || []).map((session) => session.id));
  const drills = [...new Set(attempts.map((attempt) => attempt.sessionId))].filter((id) => !known.has(id))
    .map((id) => ({ id, kind: "drill", sectionKey: "sat-math", finishedAt: 0 }));
  const plan = Analytics.planState(rows, { sectionKey: "sat-math", attempts, sessions: (input.sessions || []).concat(drills),
    officialChecks: input.officialChecks || [], now: NOW });
  return Analytics.weeklyReport(Object.assign({ test: "SAT", rows, plan, sessions: [], now: NOW }, input));
}

test("the weekly report counts the last seven days of one test's practice", () => {
  const attempts = [
    ...many(6, trackA[0], 0, { difficulty: "Easy" }),
    ...many(4, trackA[0], 2),
    ...many(3, trackA[0], 4, { reviewOf: "sat-math:t1", sessionId: "rev" }),
    answer(trackA[0], 4, { answered: false, correct: false }),
    ...many(5, trackA[0], 9),
    answer(trackA[0], 1, { sectionKey: "act-english", test: "ACT", source: "bank", questionId: "act-english-0001" }),
  ];
  const sessions = [
    { id: "m1", kind: "module", sectionKey: "sat-math", finishedAt: NOW - 3 * DAY, total: 22, correct: 13, hintedCorrect: 0,
      hard: { total: 7, correct: 2, hintedCorrect: 0 }, timeMs: 30 * 60000 },
    { id: "full", kind: "full", sectionKey: "sat-reading-writing", sections: ["sat-reading-writing", "sat-math"],
      finishedAt: NOW - 3 * DAY, total: 98, correct: 60, timeMs: 134 * 60000 },
    { id: "d1", kind: "drill", sectionKey: "sat-math", finishedAt: NOW - DAY, total: 10, correct: 7, timeMs: 20 * 60000 },
    { id: "old", kind: "drill", sectionKey: "sat-math", finishedAt: NOW - 10 * DAY, total: 10, correct: 7, timeMs: 20 * 60000 },
    { id: "act", kind: "practice", sectionKey: "act-english", finishedAt: NOW - DAY, total: 10, correct: 7, timeMs: 15 * 60000 },
  ];
  const result = report({ attempts, sessions, testDate: "2026-11-07" });
  assert.equal(result.test, "SAT");
  assert.equal(result.days, 7);
  assert.equal(result.practiceDays, 3, "today, two days ago and four days ago");
  assert.equal(result.minutes, 50, "sets in the window, not the full test's repeat of its modules");
  assert.deepEqual([result.newQuestions, result.reviewQuestions], [11, 3]);
  assert.deepEqual(result.modules.map((entry) => [entry.correct, entry.total, entry.hardCorrect, entry.hardTotal]), [[13, 22, 2, 7]]);
  assert.deepEqual([result.testDate, result.daysLeft], ["2026-11-07", 22]);
  assert.deepEqual(result.skills.inFlight.map((entry) => [entry.skill, entry.track, entry.state]),
    [[trackA[0], "A", "building"], ["Equivalent expressions", "B", "not-started"]]);
  assert.deepEqual(result.skills.movedOn, []);
  assert.deepEqual(result.unavailable, []);
});

test("the signal names each reason that fires, and is On track when none does", () => {
  // Five practice days, a recent module, nothing else: on track.
  const steady = [0, 1, 2, 3, 4].flatMap((day) => many(4, trackA[0], day));
  const module = { id: "m", kind: "module", sectionKey: "sat-math", finishedAt: NOW - 5 * DAY, total: 22, correct: 12,
    hard: { total: 7, correct: 2 } };
  let result = report({ attempts: steady, sessions: [module] });
  assert.deepEqual([result.signal.status, result.signal.reasons], ["on-track", []]);
  // Three practice days.
  result = report({ attempts: [0, 1, 2].flatMap((day) => many(4, trackA[0], day)), sessions: [module] });
  assert.deepEqual(result.signal.reasons.map((reason) => reason.key), ["practice-days"]);
  assert.equal(result.signal.status, "needs-attention");
  assert.match(result.signal.reasons[0].text, /3 of the last 7 days/);
  // No timed module in 14 days once three skills are started.
  const three = [...steady, ...many(40, trackA[0], 6, { correct: false }), ...many(3, trackA[1], 0), ...many(3, "Equivalent expressions", 0,
    { domain: "Advanced Math" })];
  result = report({ attempts: three, sessions: [Object.assign({}, module, { finishedAt: NOW - 15 * DAY })] });
  assert.ok(result.signal.reasons.some((reason) => reason.key === "no-module"));
  assert.ok(!report({ attempts: three, sessions: [module] }).signal.reasons.some((reason) => reason.key === "no-module"));
  assert.ok(!report({ attempts: steady, sessions: [] }).signal.reasons.some((reason) => reason.key === "no-module"),
    "not before three skills are started");
  // The last two official Math scores within ten points.
  // ...at least 14 days apart with at least 4 practice days between them.
  const scores = [{ id: "a", date: "2026-08-23", kind: "practice", math: 520 }, { id: "b", date: "2026-10-03", kind: "sat", math: 530 },
    { id: "rw", date: "2026-10-04", kind: "practice", readingWriting: 700 }];
  const between = [30, 31, 32, 33].flatMap((day) => many(2, trackA[0], day));
  result = report({ attempts: steady.concat(between), sessions: [module], officialScores: scores });
  const flat = result.signal.reasons.find((reason) => reason.key === "flat-scores");
  assert.equal(flat.href, "learn.html#sat/general/math-plan/adjust");
  assert.deepEqual(result.scores.map((score) => score.math), [520, 530]);
  const flatWith = (list, attempts) => report({ attempts, sessions: [module], officialScores: list })
    .signal.reasons.some((reason) => reason.key === "flat-scores");
  assert.equal(flatWith([scores[0], Object.assign({}, scores[1], { math: 560 })], steady.concat(between)), false, "30 points apart");
  assert.equal(flatWith(scores, steady.concat(between.slice(0, 6))), false, "three practice days between");
  assert.equal(flatWith(scores, steady), false, "no practice between them");
  // A real SAT on Oct 3 and a Bluebook test on Oct 17, practising from Oct 16: not a stall.
  assert.equal(flatWith([{ id: "s", date: "2026-10-03", kind: "sat", math: 530 }, { id: "p", date: "2026-10-12", kind: "practice", math: 540 }],
    [5, 6, 7, 8, 9].flatMap((day) => many(2, trackA[0], day))), false, "nine days apart");
  // An official Medium check 20 points or more below Liminal Medium accuracy.
  const check = { id: "c", sectionKey: "sat-math", skill: trackA[0], difficulty: "Medium", attempted: 10, correct: 7, date: "2026-10-15" };
  result = report({ attempts: steady, sessions: [module], officialChecks: [check] });
  assert.ok(result.signal.reasons.some((reason) => reason.key === "transfer"), "70% official against 100% here");
});

test("the transfer reason compares the latest Medium check with Liminal Medium accuracy in the skill", () => {
  const attempts = [0, 1, 2, 3, 4].flatMap((day) => [...many(3, trackA[0], day), answer(trackA[0], day, { correct: false })]);
  const module = { id: "m", kind: "module", sectionKey: "sat-math", finishedAt: NOW - DAY, total: 22, correct: 12 };
  const check = (correct, fields) => Object.assign({ id: `c${correct}`, sectionKey: "sat-math", skill: trackA[0], difficulty: "Medium",
    attempted: 10, correct, date: "2026-10-15" }, fields);
  // Liminal Medium 75%: an official 50% is 25 points below; 60% is 15.
  let result = report({ attempts, sessions: [module], officialChecks: [check(5)] });
  const reason = result.signal.reasons.find((entry) => entry.key === "transfer");
  assert.match(reason.text, /isn.t transferring in Linear equations in one variable: 50% .* 75%/);
  result = report({ attempts, sessions: [module], officialChecks: [check(6)] });
  assert.ok(!result.signal.reasons.some((entry) => entry.key === "transfer"));
  result = report({ attempts, sessions: [module], officialChecks: [check(5, { difficulty: "Hard" })] });
  assert.ok(!result.signal.reasons.some((entry) => entry.key === "transfer"), "a Hard check is not compared with Medium");
  assert.deepEqual(result.checks.map((entry) => [entry.skill, entry.accuracy]), [[trackA[0], 0.5]]);
});

test("pace: first-pass skills left against skills leaving flight, or not enough history yet", () => {
  // Two weeks of practice where one skill left flight.
  const early = many(Analytics.BUDGET.answers, trackA[0], 20, { correct: false });
  const later = [0, 1, 2, 3, 4].flatMap((day) => many(3, trackA[1], day, { difficulty: "Easy" }));
  const module = { id: "m", kind: "module", sectionKey: "sat-math", finishedAt: NOW - DAY };
  let result = report({ attempts: early.concat(later), sessions: [module], testDate: "2026-11-07" });
  // 20 days of history: 1 departure in 20 days, 22 days left: 1 x 22 / 20 = 1.1, so about 1.
  assert.deepEqual([result.pace.enough, result.pace.departures, result.pace.remaining, result.pace.windowDays, result.pace.historyDays],
    [true, 1, 18, 20, 20]);
  assert.equal(result.pace.covered, Math.floor((1 / 20) * 22));
  assert.equal(result.pace.perWeek, 0.4, "1 in 20 days is 0.35 a week, shown as 0.4");
  const pace = result.signal.reasons.find((reason) => reason.key === "pace");
  assert.match(pace.text, /\(1 skill finished its turn in the last 20 days\), about 1 of the 18 skills still waiting for a first turn would get one in the 22 days before the test/);
  assert.match(Analytics.weeklyReportText(result), /Pace: 1 skill finished its turn in the last 20 days/);
  // With a longer history the window is 21 days and says so.
  const old = many(2, trackA[2], 40);
  const longer = report({ attempts: old.concat(early, later), sessions: [module], testDate: "2026-11-07" });
  assert.deepEqual([longer.pace.windowDays, longer.pace.departures], [21, 1]);
  // Without a test date there is nothing to compare.
  result = report({ attempts: early.concat(later), sessions: [module] });
  assert.ok(!result.signal.reasons.some((reason) => reason.key === "pace"));
  // Under two weeks of history: not enough to judge a pace.
  result = report({ attempts: later, sessions: [module], testDate: "2026-11-07" });
  assert.equal(result.pace.enough, false);
  assert.ok(!result.signal.reasons.some((reason) => reason.key === "pace"));
  assert.match(Analytics.weeklyReportText(result), /Pace: not enough history yet/);
});

test("the copied summary is plain text that reports practice and never a score estimate", () => {
  const attempts = [0, 2, 4].flatMap((day) => many(4, trackA[0], day));
  const result = report({ attempts, sessions: [{ id: "m", kind: "module", sectionKey: "sat-math", finishedAt: NOW - DAY, total: 22,
    correct: 14, hard: { total: 7, correct: 3 } }], testDate: "2026-11-07",
    officialScores: [{ id: "b", date: "2026-10-03", kind: "sat", math: 530 }] });
  const text = Analytics.weeklyReportText(result, { sectionName: () => "Math" });
  assert.match(text, /^Liminal weekly report: SAT, Oct 10 to Oct 16, 2026/);
  assert.match(text, /Status: Needs attention\n- Practised on 3 of the last 7 days/);
  assert.match(text, /Math skills at their practice target: 0 of 19/);
  assert.match(text, /Timed test sections: Math 14 of 22 right \(hardest questions 3 of 7\), Oct 15/);
  assert.match(text, /Math skills practising now: Linear equations in one variable \(working toward its target, 12 of 20 practice questions used\); Equivalent expressions \(not started yet, 0 of 20 practice questions used\)/);
  assert.match(text, /Official Math scores: 530 on Oct 3 \(real SAT\)/);
  assert.match(text, /Test date: Nov 7, 2026 \(22 days left\)/);
  assert.match(text, /It does not estimate or predict a score\.$/);
  assert.doesNotMatch(text, /<|predicted score|estimated score|projected/i);
  // No plan jargon for a parent.
  assert.doesNotMatch(text, /in flight|Track [AB]|Building|moved on|first pass|left flight/i);
});

/* --------------------------------------------------------------- ACT */

let actCounter = 0;
function actAnswer(sectionKey, daysAgo, fields) {
  actCounter += 1;
  const section = actSections.find((entry) => entry.key === sectionKey);
  const domain = section.domains[0];
  return Object.assign({
    id: `act${actCounter}`,
    questionId: `${sectionKey}-${String(actCounter).padStart(4, "0")}`,
    sectionKey,
    test: "ACT",
    domain: domain.name,
    skill: Object.keys(domain.skills)[0],
    difficulty: "Medium",
    source: "bank",
    correct: true,
    answered: true,
    hinted: false,
    timeMs: 50000,
    sessionId: "act-set",
    contentIdentity: "q1-0000000000000001",
    timestamp: NOW - daysAgo * DAY - (actCounter % 50) * 60000,
  }, fields);
}

test("ACT: the weekly report counts per test and leaves SAT-only parts out, never computed", () => {
  const attempts = [
    ...[0, 1, 2, 3].flatMap((day) => [actAnswer("act-english", day), actAnswer("act-mathematics", day, { correct: false })]),
    actAnswer("act-english", 3, { reviewOf: "act-english-0001" }),
    actAnswer("act-english", 12),
  ];
  const sessions = [
    { id: "e", kind: "practice", sectionKey: "act-english", finishedAt: NOW - DAY, total: 10, correct: 6, timeMs: 12 * 60000 },
    { id: "s", kind: "module", sectionKey: "sat-math", finishedAt: NOW - DAY, total: 22, correct: 12, timeMs: 35 * 60000 },
  ];
  const rows = Analytics.skillMap(attempts, actSections, { tiered: () => false });
  const result = Analytics.weeklyReport({
    test: "ACT", attempts, sessions, rows, plan: null, testDate: "2026-12-12", now: NOW,
    officialScores: [{ id: "a", date: "2026-08-23", kind: "practice", math: 520 }, { id: "b", date: "2026-10-03", kind: "sat", math: 530 }],
    officialChecks: [{ id: "c", sectionKey: "sat-math", skill: "Circles", difficulty: "Medium", attempted: 10, correct: 2, date: "2026-10-15" }],
  });
  assert.equal(result.test, "ACT");
  assert.deepEqual([result.practiceDays, result.minutes, result.newQuestions, result.reviewQuestions], [4, 12, 8, 1]);
  assert.deepEqual([result.modules, result.skills, result.checks, result.scores, result.pace], [null, null, null, null, null]);
  assert.deepEqual(result.unavailable, ["modules", "skills", "checks", "scores", "pace"]);
  assert.deepEqual(result.signal, { status: "on-track", reasons: [] }, "SAT scores, checks and modules never fire for ACT");
  assert.equal(result.daysLeft, 57);
  const text = Analytics.weeklyReportText(result);
  assert.match(text, /^Liminal weekly report: ACT/);
  assert.match(text, /Not available for ACT: timed test sections, the Math plan, official checks and scores\./);
  assert.doesNotMatch(text, /Official Math scores|practising now|Timed test sections:|practice target/);
  // Too few ACT practice days still fires, as for SAT.
  const sparse = Analytics.weeklyReport({ test: "ACT", attempts: attempts.slice(0, 2), sessions, rows, now: NOW });
  assert.deepEqual(sparse.signal.reasons.map((reason) => reason.key), ["practice-days"]);
  // An empty record does not crash.
  assert.equal(Analytics.weeklyReport({ test: "ACT", now: NOW }).practiceDays, 0);
});

test("ACT: Review is the step once a day and a set takes SET_LIMIT, as for SAT", () => {
  const misses = Array.from({ length: 14 }, (_, index) => actAnswer("act-english", 20 - index, { correct: false }));
  const summary = Queue.summarize(Queue.build(misses), NOW);
  assert.equal(summary.due.length, 14);
  const { picked } = Queue.pickSet(summary.due);
  assert.equal(picked.length, Queue.SET_LIMIT);
  assert.deepEqual(picked.map((entry) => entry.questionId), misses.slice(0, Queue.SET_LIMIT).map((attempt) => attempt.questionId),
    "most overdue first");
  const rows = Analytics.skillMap(misses, actSections, { tiered: () => false });
  const first = Analytics.nextStep(rows, { dueCount: 14, reviewedToday: false, sessions: [], now: NOW });
  assert.deepEqual([first.kind, first.dueCount], ["review", 14]);
  const review = { id: "r", kind: "review", step: "review", sectionKey: "act-english", finishedAt: NOW - HOUR };
  assert.equal(Analytics.reviewDoneToday([Object.assign({}, review, { step: undefined })], "ACT", NOW), false,
    "an ACT Marked or Missed set is practice by choice");
  assert.equal(Analytics.reviewDoneToday([review], "ACT", NOW), true);
  assert.equal(Analytics.reviewDoneToday([review], "SAT", NOW), false, "ACT Review does not close SAT's");
  const after = Analytics.nextStep(rows, { dueCount: 14, reviewedToday: Analytics.reviewDoneToday([review], "ACT", NOW),
    sessions: [review], now: NOW });
  assert.deepEqual([after.kind, after.reviewDue], ["skill", 14]);
});

test("ACT: the accuracy-only step is unchanged, with no tracks, budget, Hard mixing or gate", () => {
  const attempts = [
    ...Array.from({ length: 6 }, () => actAnswer("act-english", 1, { correct: false })),
    ...Array.from({ length: 30 }, () => actAnswer("act-english", 2, { skill: Object.keys(actSections[0].domains[0].skills)[1] })),
  ];
  const rows = Analytics.skillMap(attempts, actSections, { tiered: () => false });
  const step = Analytics.nextStep(rows, { attempts, sessions: [{ id: "d", kind: "drill", sectionKey: "act-english", finishedAt: NOW }],
    now: NOW, desmos: true, recentSection: "act-english" });
  assert.deepEqual([step.kind, step.reason, step.level, step.levelWhy], ["skill", "lowest-accuracy", null, "accuracy-only"]);
  ["track", "budget", "mix", "learnPage", "pass", "entry"].forEach((field) => assert.equal(step[field], undefined, field));
  assert.ok(rows.every((row) => row.state !== "at-gate" && row.state !== "mastered"));
  assert.equal(Analytics.planState(rows.filter((row) => row.sectionKey === "act-english"), { sectionKey: "act-english", attempts }), null);
  assert.deepEqual(Analytics.checkPrompts(rows, []), []);
});

test("Review's load reads calmly, and a backlog alone never makes the report say Needs attention", () => {
  assert.deepEqual(Analytics.reviewLoadText(94, Queue.SET_LIMIT, false),
    { heading: "Up to 6 today", line: "Up to 6 today; 88 more waiting. Your plan keeps moving." });
  assert.deepEqual(Analytics.reviewLoadText(4, 6, false), { heading: "Up to 4 today", line: "Up to 4 today. Your plan keeps moving." });
  assert.equal(Analytics.reviewLoadText(94, 6, true).line,
    "Today's Review is done; 94 more waiting. Your plan keeps moving; do more by choice, up to 6 at a time.");
  assert.deepEqual(Analytics.reviewLoadText(0, 6, false), { heading: "Nothing is due today", line: "" });
  // An on-track week plus sixty missed Review answers: still on track.
  const steady = [0, 1, 2, 3, 4].flatMap((day) => many(4, trackA[0], day));
  const module = { id: "m", kind: "module", sectionKey: "sat-math", finishedAt: NOW - 2 * DAY, total: 22, correct: 12 };
  const review = { id: "rev", kind: "review", step: "review", sectionKey: "sat-math", finishedAt: NOW - DAY };
  const misses = many(60, trackA[0], 1, { difficulty: "Hard", correct: false, reviewOf: "sat-math:t0", sessionId: "rev" });
  const due = Queue.summarize(Queue.build(steady.concat(misses)), NOW + 2 * DAY).due.length;
  assert.ok(due > 0, "misses are waiting in Review");
  const result = report({ attempts: steady.concat(misses), sessions: [module, review] });
  assert.equal(result.reviewQuestions, 60);
  assert.deepEqual([result.signal.status, result.signal.reasons], ["on-track", []]);
});

test("SAT weekly report surfaces Reading and Writing progress alongside Math without leaking ACT scores", () => {
  const rwSection = catalog.sections.find((section) => section.key === "sat-reading-writing");
  const rwDomainOf = (skill) => rwSection.domains.find((domain) => Object.hasOwn(domain.skills, skill)).name;
  let rwCounter = 0;
  const rwMany = (count, skill, daysAgo, fields) => Array.from({ length: count }, () => {
    rwCounter += 1;
    return Object.assign({
      id: `rwa${rwCounter}`,
      questionId: `sat-reading-writing:rw-${rwCounter}:1`,
      templateId: `rw-${rwCounter}`,
      sectionKey: "sat-reading-writing",
      test: "SAT",
      domain: rwDomainOf(skill),
      skill,
      difficulty: "Medium",
      source: "template",
      correct: true,
      answered: true,
      hinted: false,
      timeMs: 45000,
      sessionId: "rw-drill",
      timestamp: NOW - daysAgo * DAY - (rwCounter % 40) * 60000,
    }, fields);
  });

  const mathAttempts = [0, 1, 2, 3, 4].flatMap((day) => many(4, trackA[0], day));
  const rwAttempts = [
    ...rwMany(9, "Words in Context", 2, { difficulty: "Medium", correct: true }),
    ...rwMany(6, "Words in Context", 1, { difficulty: "Medium", correct: false }),
    ...rwMany(9, "Boundaries", 2, { difficulty: "Medium", correct: true }),
    ...rwMany(6, "Boundaries", 1, { difficulty: "Medium", correct: false }),
    ...[16, 17, 18, 19, 20, 21, 22, 23, 24, 25].flatMap((day, idx) => (idx < 8
      ? [...rwMany(2, "Words in Context", day, { difficulty: "Medium", correct: true }),
        ...rwMany(1, "Boundaries", day, { difficulty: "Medium", correct: true })]
      : [...rwMany(1, "Words in Context", day, { difficulty: "Medium", correct: false }),
        ...rwMany(2, "Boundaries", day, { difficulty: "Medium", correct: false })])),
  ];
  const allAttempts = mathAttempts.concat(rwAttempts);
  const rows = Analytics.skillMap(allAttempts, [rwSection, mathSection]);
  const mathPlan = Analytics.planState(rows.filter((row) => row.sectionKey === "sat-math"), {
    sectionKey: "sat-math", attempts: allAttempts, sessions: [], now: NOW,
  });
  const rwPlan = Analytics.planState(rows.filter((row) => row.sectionKey === "sat-reading-writing"), {
    sectionKey: "sat-reading-writing", attempts: allAttempts, now: NOW,
  });
  const sessions = [
    { id: "mm1", kind: "module", sectionKey: "sat-math", finishedAt: NOW - 2 * DAY, total: 22, correct: 15, hard: { total: 7, correct: 4 }, timeMs: 35 * 60000 },
    { id: "rwm1", kind: "module", sectionKey: "sat-reading-writing", finishedAt: NOW - DAY, total: 27, correct: 22, hard: { total: 8, correct: 5 }, timeMs: 32 * 60000 },
  ];
  const officialScores = [
    { id: "sat1", date: "2026-08-20", kind: "practice", math: 620, readingWriting: 640 },
    { id: "sat2", date: "2026-10-10", kind: "sat", math: 660, readingWriting: 650 },
    // ACT score with a `math` field must NEVER leak into SAT Math scores!
    { id: "act1", test: "ACT", date: "2026-10-12", kind: "act", composite: 29, english: 30, math: 28, reading: 29 },
  ];
  const result = Analytics.weeklyReport({
    test: "SAT",
    attempts: allAttempts,
    sessions,
    rows,
    plans: { "sat-math": mathPlan, "sat-reading-writing": rwPlan },
    officialScores,
    testDate: "2026-11-07",
    now: NOW,
  });

  // ACT score did not leak into SAT report.scores.
  assert.deepEqual(result.scores.map((s) => [s.id, s.math]), [["sat1", 620], ["sat2", 660]]);
  // RW fields populated cleanly: Words in Context met target (25/30), Boundaries moved on.
  assert.deepEqual(result.rwTargets, { met: 1, total: 10 });
  assert.deepEqual(result.rwSkills.movedOn.map((s) => s.skill), ["Boundaries"]);
  assert.deepEqual(result.rwSkills.inFlight.map((s) => s.skill), ["Text Structure and Purpose", "Form, Structure, and Sense"]);
  assert.deepEqual(result.rwScores.map((s) => [s.id, s.readingWriting]), [["sat1", 640], ["sat2", 650]]);
  assert.equal(result.rwMediumTrend.recent.attempted, 30);
  assert.equal(result.rwMediumTrend.prior.attempted, 30);
  assert.equal(result.modules.filter((m) => m.sectionKey === "sat-reading-writing").length, 1);
  // RW Medium dropped from 80% to 60% and RW official score was flat (+10 over 51 days) -> both RW signals fire.
  assert.ok(result.signal.reasons.some((r) => r.key === "rw-medium-flat"));
  assert.ok(result.signal.reasons.some((r) => r.key === "flat-rw-scores"));

  // Plain-text summary includes RW lines without plan jargon or score prediction.
  const text = Analytics.weeklyReportText(result, {
    sectionName: (key) => (key === "sat-math" ? "Math" : "Reading and Writing"),
  });
  assert.match(text, /Reading and Writing skills at their practice target: 1 of 10/);
  assert.match(text, /Reading and Writing skills practising now: Text Structure and Purpose/);
  assert.match(text, /Reading and Writing paused until the next round: Boundaries/);
  assert.match(text, /Official Reading and Writing scores: 650 on Oct 10 \(real SAT\); 640 on Aug 20 \(practice test\)/);
  assert.match(text, /Reading and Writing 22 of 27 right/);
  assert.match(text, /Reading and Writing Medium accuracy is not rising: 60% in the last 14 days against 80% in the 14 before/);
  assert.doesNotMatch(text, /in flight|Track [AB]|moved on|predicted score|estimated score/i);
});
