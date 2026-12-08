"use strict";

// The SAT Math plan engine (lib/analytics.js planState, nextStep): two
// tracks with a skill in flight each, a budget per skill, the second pass,
// Hard mixed in once routine at Medium, the rotation of timed modules,
// mixed sets and the Desmos drill, the once-a-day Review cap, and official
// question-bank checks.

const test = require("node:test");
const assert = require("node:assert/strict");
const Analytics = require("../src/lib/analytics");
const Practice = require("../src/lib/practice");
const catalog = require("../content/catalog.json");

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;
const mathSection = catalog.sections.find((section) => section.key === "sat-math");
const rwSection = catalog.sections.find((section) => section.key === "sat-reading-writing");
const PLAN = Analytics.PLANS["sat-math"];
const planSkills = PLAN.stages.flatMap((stage) => stage.skills);
const trackA = PLAN.stages.filter((stage) => stage.stage <= 2).flatMap((stage) => stage.skills);
const trackB = PLAN.stages.filter((stage) => stage.stage >= 3).flatMap((stage) => stage.skills);
const domainOf = (skill) => mathSection.domains.find((domain) => Object.keys(domain.skills).includes(skill)).name;

// A clock that moves an hour per answer, from 1 September 2026.
let clock = new Date(2026, 8, 1, 8).getTime();
let counter = 0;
function answer(skill, fields) {
  counter += 1;
  clock += HOUR;
  return Object.assign({
    id: `a${counter}`,
    questionId: `sat-math:t${counter % 4}-${skill.length}:s${counter}`,
    templateId: `t${counter % 4}-${skill.length}`,
    sectionKey: "sat-math",
    test: "SAT",
    domain: (fields && fields.domain) || domainOf(skill),
    skill,
    difficulty: "Medium",
    source: "template",
    correct: true,
    answered: true,
    hinted: false,
    timeMs: 60000,
    sessionId: "set",
    timestamp: clock,
  }, fields);
}
const answers = (count, skill, fields) => Array.from({ length: count }, () => answer(skill, fields));
// Thirty right Medium answers three hours apart (two days, several
// designs): the gate. The clock moves past them.
function gate(skill) {
  const list = answers(30, skill).map((attempt, index) => Object.assign(attempt, { timestamp: attempt.timestamp + index * 3 * HOUR }));
  clock = list[list.length - 1].timestamp;
  return list;
}

function state(attempts, options) {
  const rows = Analytics.skillMap(attempts, [mathSection]);
  return Analytics.planState(rows, Object.assign({ sectionKey: "sat-math", attempts, now: clock + HOUR }, options));
}

function step(attempts, options) {
  const rows = Analytics.skillMap(attempts, [mathSection]);
  return Analytics.nextStep(rows, Object.assign({ attempts, now: clock + HOUR }, options));
}

test("two tracks fly a skill each: Geometry starts beside Algebra, with Advanced Math next", () => {
  assert.deepEqual(Analytics.planTracks(PLAN).map((track) => [track.key, track.stages]), [["A", [1, 2]], ["B", [3, 4]]]);
  assert.deepEqual(Analytics.planTracks(PLAN).flatMap((track) => track.skills).sort(), planSkills.slice().sort(), "every plan skill, once");
  const fresh = state([]);
  assert.deepEqual(fresh.tracks.map((track) => track.inFlight), [trackA[0], "Lines, angles, and triangles"]);
  assert.equal(domainOf(Analytics.planTracks(PLAN)[1].skills[1]), "Advanced Math");
  assert.deepEqual([fresh.pass, fresh.firstPassLeft, fresh.started], [1, 19, []], "in flight, not yet started");
  // With no history, Track A leads; Reading and Writing has its own two-track plan, and ACT has none.
  assert.deepEqual([step([]).skill, step([]).track, step([]).trackName], [trackA[0], "A", "Track A"]);
  const rwPlan = Analytics.planState(Analytics.skillMap([], [rwSection]), { sectionKey: rwSection.key });
  assert.deepEqual(rwPlan.tracks.map((track) => track.inFlight), ["Words in Context", "Boundaries"]);
  const actSection = catalog.sections.find((section) => section.key === "act-english");
  assert.equal(Analytics.planState(Analytics.skillMap([], [actSection], { tiered: () => false }), { sectionKey: actSection.key }), null);
});

test("drill steps alternate tracks, the one drilled least recently first", () => {
  const sessions = [];
  const drill = (skill, id) => {
    sessions.push({ id, kind: "drill", sectionKey: "sat-math", finishedAt: clock + 1 });
    return answers(3, skill, { sessionId: id, difficulty: "Easy" });
  };
  const first = drill(trackA[0], "d1");
  // The last set was a drill, so the rotation would offer a mixed set
  // once two skills are started; take the drill alone here.
  const options = { sessions, plans: undefined };
  let next = step(first, Object.assign({}, options, { sessions: sessions.concat({ id: "m", kind: "mixed", sectionKey: "sat-math", finishedAt: clock + 2 }) }));
  assert.deepEqual([next.kind, next.skill, next.track], ["skill", trackB[0], "B"]);
  const second = first.concat(drill(trackB[0], "d2"));
  sessions.push({ id: "m2", kind: "mixed", sectionKey: "sat-math", finishedAt: clock + 3 });
  next = step(second, { sessions });
  assert.deepEqual([next.skill, next.track], [trackA[0], "A"]);
});

test("a skill leaves flight at the gate or after its budget of first answers at any tier, then moves on", () => {
  assert.deepEqual(Analytics.BUDGET, { answers: 20, extra: 10 });
  // Answers from before it was in flight spend nothing.
  // (Track A's second skill also has 15 right Medium answers from before
  // its turn: they fill its gate window but spend nothing.)
  const before = answers(6, trackA[1], { difficulty: "Easy", correct: false }).concat(gate(trackA[1]).slice(0, 15));
  let plan = state(before);
  assert.deepEqual([plan.tracks[0].inFlight, plan.skills[trackA[1]].spent], [trackA[0], 0]);
  // Every first answer in flight spends, Easy included: 19 is still in flight.
  const spending = before.concat(answers(10, trackA[0], { difficulty: "Easy", correct: false }),
    answers(5, trackA[0], { correct: false }), answers(4, trackA[0], { correct: false, difficulty: "Hard" }));
  plan = state(spending);
  assert.deepEqual([plan.tracks[0].inFlight, plan.skills[trackA[0]].spent], [trackA[0], 19]);
  // The twentieth moves it on; the next skill in Track A takes flight.
  const spent = spending.concat(answers(1, trackA[0], { correct: false }));
  plan = state(spent);
  const entry = plan.skills[trackA[0]];
  assert.deepEqual([entry.status, entry.leftBy, entry.movedOn, entry.started], ["moved-on", "budget", true, true]);
  assert.equal(plan.tracks[0].inFlight, trackA[1]);
  assert.equal(plan.skills[trackA[1]].spent, 0, "a fresh budget");
  assert.deepEqual(plan.departures.map((item) => [item.skill, item.by, item.pass]), [[trackA[0], "budget", 1]]);
  assert.deepEqual(plan.started, [trackA[0]], "a skill counts as started from its first answer in flight");
  assert.equal(entry.easyStuck, true, "it moved on before Easy was routine: flagged");
  // The gate: 30 Medium first answers, 24 right, over two days and designs,
  // reached in its turn before the budget runs out.
  const atTarget = gate(trackA[1]).slice(0, 15);
  plan = state(spent.concat(atTarget));
  assert.deepEqual([plan.skills[trackA[1]].status, plan.skills[trackA[1]].leftBy, plan.tracks[0].inFlight],
    ["at-gate", "gate", trackA[2]]);
  // A skill already at the gate is passed by in the first pass.
  const elsewhere = gate(trackA[3]);
  plan = state(spent.concat(atTarget, elsewhere));
  assert.equal(plan.skills[trackA[3]].flown, false);
  assert.equal(plan.skills[trackA[3]].status, "at-gate");
  assert.equal(plan.skills[trackA[3]].started, true, "at the target counts as started");
});

test("a student stuck at Easy moves on after the budget, flagged, and the skill returns in the next pass", () => {
  // Forty Easy answers, never 8 of 10 right: the skill does not hold Track A.
  const stuck = answers(40, trackA[0], { difficulty: "Easy", correct: false });
  let plan = state(stuck);
  const entry = plan.skills[trackA[0]];
  assert.deepEqual([entry.status, entry.leftBy, entry.easyStuck], ["moved-on", "budget", true]);
  assert.equal(plan.tracks[0].inFlight, trackA[1]);
  // A skill that moved on after Easy became routine is not flagged.
  const routine = answers(10, trackA[0], { difficulty: "Easy" }).concat(answers(30, trackA[0], { correct: false }));
  assert.equal(state(routine).skills[trackA[0]].easyStuck, false);
  // When both tracks are through, it is back in flight in the second pass.
  const rest = trackA.slice(1).concat(trackB).flatMap((skill) => answers(40, skill, { correct: false }));
  plan = state(stuck.concat(rest));
  assert.deepEqual([plan.pass, plan.tracks[0].inFlight, plan.skills[trackA[0]].entry], [2, trackA[0], "moved-on"]);
  const next = step(stuck.concat(rest));
  assert.deepEqual([next.skill, next.level, next.pass], [trackA[0], "Easy", 2]);
});

test("the second pass brings moved-on skills back with a fresh budget once both tracks are through", () => {
  const moveOn = (skill) => answers(40, skill, { correct: false });
  // Every Track A skill moved on; Track B still flies: no second pass yet.
  const trackADone = trackA.flatMap(moveOn);
  let plan = state(trackADone);
  assert.deepEqual([plan.pass, plan.tracks[0].inFlight, plan.tracks[1].inFlight], [1, null, trackB[0]]);
  assert.equal(plan.firstPassLeft, trackB.length);
  const stepNow = step(trackADone);
  assert.deepEqual([stepNow.skill, stepNow.track], [trackB[0], "B"], "an empty track's turn goes to the other");
  // Both tracks through: pass 2, plan order, entry "moved-on", nothing spent.
  plan = state(trackADone.concat(trackB.flatMap(moveOn)));
  assert.equal(plan.pass, 2);
  assert.deepEqual(plan.tracks.map((track) => track.inFlight), [trackA[0], trackB[0]]);
  assert.deepEqual([plan.skills[trackA[0]].entry, plan.skills[trackA[0]].spent, plan.skills[trackA[0]].pass], ["moved-on", 0, 2]);
  assert.equal(plan.firstPassLeft, 0);
  const second = step(trackADone.concat(trackB.flatMap(moveOn)));
  assert.deepEqual([second.pass, second.returned, second.entry, second.budget], [2, true, "moved-on", { used: 0, size: Analytics.BUDGET.answers }]);
});

test("the diagnostic's placement passes over earlier stages in the first pass", () => {
  const placement = { stage: 3 };
  let plan = state([], { placement });
  assert.deepEqual(plan.tracks.map((track) => track.inFlight), [null, "Lines, angles, and triangles"], "stages 1 and 2 are passed over");
  assert.equal(plan.skills[trackA[0]].status, "passed-over");
  assert.equal(plan.firstPassLeft, trackB.length);
  // A passed-over skill with MIN_ATTEMPTS answers comes back into flight.
  plan = state(answers(Analytics.MIN_ATTEMPTS, trackA[1], { difficulty: "Easy", correct: false }), { placement });
  assert.equal(plan.tracks[0].inFlight, trackA[1]);
});

test("Hard joins a drill once a skill is routine at Medium; drills stay Easy until routine at Easy", () => {
  assert.deepEqual(Analytics.MEDIUM_ROUTINE, { tier: "Medium", window: 10, correct: 6, days: 1, templates: 1 });
  assert.deepEqual(Analytics.drillMix("medium-routine", 10), { Medium: 7, Hard: 3 });
  assert.deepEqual(Analytics.drillMix("medium-routine", 20), { Medium: 14, Hard: 6 });
  assert.equal(Analytics.drillMix("routine", 10), null);
  const skill = trackA[0];
  // (Answers outside drills: they leave the budget alone.)
  const outside = { sessions: [] };
  let next = step(answers(5, skill, { difficulty: "Easy" }), outside);
  assert.deepEqual([next.level, next.levelWhy, next.mix], ["Easy", "not-routine", undefined]);
  const routine = answers(10, skill, { difficulty: "Easy" });
  next = step(routine.concat(answers(5, skill, { correct: false }), answers(5, skill)), outside);
  assert.deepEqual([next.level, next.levelWhy, next.mix], ["Medium", "routine", undefined], "5 of 10 at Medium");
  next = step(routine.concat(answers(4, skill, { correct: false }), answers(6, skill)), outside);
  assert.deepEqual([next.level, next.levelWhy, next.mix], ["Medium", "medium-routine", { Medium: 7, Hard: 3 }]);
  // Reading and Writing now has a plan too, so it mixes Hard once routine at Medium; unplanned tiered sections stay routine.
  const rw = Analytics.skillMap([...Array.from({ length: 10 }, () => answer("Inferences", { sectionKey: "sat-reading-writing",
    domain: "Information and Ideas", difficulty: "Easy" })), ...Array.from({ length: 10 }, () => answer("Inferences", {
    sectionKey: "sat-reading-writing", domain: "Information and Ideas" }))], [rwSection]);
  assert.equal(Analytics.skillLevel(rw.find((row) => row.skill === "Inferences")).why, "medium-routine");
  const unplanned = { key: "sat-custom", domains: [{ name: "Info", target: 100, skills: { Inferences: ["a"] } }] };
  const unplannedRows = Analytics.skillMap([...Array.from({ length: 10 }, () => answer("Inferences", { sectionKey: "sat-custom",
    domain: "Info", difficulty: "Easy" })), ...Array.from({ length: 10 }, () => answer("Inferences", {
    sectionKey: "sat-custom", domain: "Info" }))], [unplanned]);
  assert.equal(Analytics.skillLevel(unplannedRows.find((row) => row.skill === "Inferences")).why, "routine");
});

test("a skill that enters flight with few answers names its Learn page, by Practice's rule", () => {
  planSkills.forEach((skill) => {
    const row = { sectionKey: "sat-math", domain: domainOf(skill), skill };
    assert.equal(Analytics.learnPageOf(row), Practice.learnPageId("sat-math", row.domain, skill));
  });
  assert.equal(step([]).learnPage, Practice.learnPageId("sat-math", domainOf(trackA[0]), trackA[0]));
  // Entered with MIN_ATTEMPTS answers already (from a diagnostic or a mixed set): no lesson first.
  const before = answers(Analytics.MIN_ATTEMPTS, trackA[1], { difficulty: "Easy" });
  const moved = answers(40, trackA[0], { correct: false });
  const next = step(before.concat(moved));
  assert.deepEqual([next.skill, next.lessonFirst, next.learnPage], [trackA[1], false, Analytics.learnPageOf(next.row)]);
});

test("the rotation: a timed module, a mixed set after a drill, and the Desmos drill on its cadence", () => {
  const now = new Date(2026, 9, 1, 18).getTime();
  let serial = 0;
  const set = (kind, daysAgo, extra) => Object.assign({ id: `${kind}${serial += 1}`, kind, sectionKey: "sat-math",
    finishedAt: now - daysAgo * DAY }, extra);
  // A drill set on one skill: its session and its answers, which are what
  // spend the skill's budget and mark it started.
  const drill = (skill, count, daysAgo, fields) => {
    const session = set("drill", daysAgo, { skill });
    return { session, answers: answers(count, skill, Object.assign({ sessionId: session.id, difficulty: "Easy" }, fields)) };
  };
  const rows = (attempts) => Analytics.skillMap(attempts, [mathSection]);
  const run = (attempts, sessions, extra) => Analytics.nextStep(rows(attempts), Object.assign({ attempts, sessions, now }, extra));
  const a0 = drill(trackA[0], 5, 3);
  // One skill started, one drill done: no mixed set yet (two needed), but
  // the Desmos drill when routes are loaded, never as the very first set.
  assert.equal(run(a0.answers, [a0.session]).kind, "skill");
  assert.deepEqual([run(a0.answers, [a0.session], { desmos: true }).kind, run(a0.answers, [a0.session], { desmos: true }).count],
    ["desmos", 10]);
  assert.equal(run([], [], { desmos: true }).kind, "skill", "never the first set");
  // Cadence: weekly until four are finished, then every 14 days; a left
  // (discarded) one spaces the next but does not count toward the four.
  const kindWith = (...extra) => run(a0.answers, [a0.session, ...extra], { desmos: true }).kind;
  assert.equal(kindWith(set("desmos", 2)), "skill");
  assert.equal(kindWith(set("desmos", 8)), "desmos");
  assert.equal(kindWith(set("discarded", 2, { discardedKind: "desmos" })), "skill");
  const four = [20, 15, 12, 9].map((days) => set("desmos", days));
  assert.equal(kindWith(...four), "skill", "after four, 14 days");
  assert.equal(kindWith(...[30, 25, 20, 15].map((days) => set("desmos", days))), "desmos");
  // A returning student with a long history gets it too.
  const long = Array.from({ length: 30 }, (_, index) => set(index % 2 ? "mixed" : "module", 60 - index));
  assert.equal(run(a0.answers, [a0.session, ...long, set("module", 0.5)], { desmos: true }).kind, "desmos");
  // Two started and the last set a drill: a mixed set of 12.
  const b0 = drill(trackB[0], 3, 1);
  const two = a0.answers.concat(b0.answers);
  assert.deepEqual(state(two, { sessions: [a0.session, b0.session] }).started, [trackA[0], trackB[0]]);
  assert.deepEqual([run(two, [a0.session, b0.session]).kind, run(two, [a0.session, b0.session]).count], ["mixed", 12]);
  // "Practice what I missed" is Review-like: not a drill, not a practice set.
  assert.equal(run(two, [a0.session, b0.session, set("missed-drill", 0.5)]).kind, "mixed");
  // Three started (Track A's first skill used its budget, the second is
  // drilled): a timed module when none was taken in 7 days...
  const aDone = drill(trackA[0], 35, 2.5, { correct: false });
  const a1 = drill(trackA[1], 3, 0.8);
  const three = two.concat(aDone.answers, a1.answers);
  const base = [a0.session, b0.session, aDone.session, a1.session];
  assert.deepEqual(state(three, { sessions: base }).started, [trackA[0], trackA[1], trackB[0]]);
  const module = run(three, base);
  assert.deepEqual([module.kind, module.module, module.why], ["module", "1", "first"]);
  assert.deepEqual([run(three, base.concat(set("module", 8))).kind, run(three, base.concat(set("module", 8))).why], ["module", "days"]);
  // ...or after 10 practice sets and 3 days since the last; not before.
  const sets = (count, from) => Array.from({ length: count }, (_, index) => set(index % 2 ? "mixed" : "drill", from - index * 0.1));
  // (The four drills in `base` all came after a module 4 days ago.)
  assert.notEqual(run(three, [set("module", 4), ...sets(5, 3.9), ...base]).kind, "module", "nine sets is not enough");
  assert.deepEqual([run(three, [set("module", 4), ...sets(6, 3.9), ...base]).kind,
    run(three, [set("module", 4), ...sets(6, 3.9), ...base]).why], ["module", "sessions"]);
  assert.notEqual(run(three, [set("module", 2), ...sets(12, 1.9), ...base]).kind, "module", "ten sets but under 3 days");
  // A diagnostic alone does not open modules.
  assert.equal(run(two, [set("diagnostic", 2), a0.session, b0.session], { placements: { "sat-math": { stage: 1 } } }).kind, "mixed");
  // The mixed set: 12 questions over every started skill, at each skill's level.
  const spec = run(three, [set("module", 2), ...base]).spec;
  assert.equal(spec.reduce((sum, entry) => sum + entry.Medium + entry.Hard, 0), 12);
  assert.deepEqual(spec.map((entry) => entry.skill).sort(), [trackA[0], trackA[1], trackB[0]].sort());
});

test("a mixed set's seats follow the weights, and Hard joins skills routine at Medium or past the target", () => {
  const spec = Analytics.mixedSpec([
    { skill: "a", domain: "A", weight: 2, hardShare: 0 },
    { skill: "b", domain: "B", weight: 2, hardShare: 0.3 },
    { skill: "c", domain: "C", weight: 1, hardShare: 0.5 },
    { skill: "d", domain: "D", weight: 1, hardShare: 0.5 },
  ], 12, "seed");
  assert.deepEqual(spec, [
    { skill: "a", domain: "A", Medium: 4, Hard: 0 },
    { skill: "b", domain: "B", Medium: 3, Hard: 1 },
    { skill: "c", domain: "C", Medium: 1, Hard: 1 },
    { skill: "d", domain: "D", Medium: 1, Hard: 1 },
  ]);
  const many = Analytics.mixedSpec(Array.from({ length: 15 }, (_, index) => ({ skill: `s${index}`, weight: 1, hardShare: 0 })), 12, "x");
  assert.equal(many.length, 12, "more skills than seats: one each for twelve");
  assert.notDeepEqual(many.map((entry) => entry.skill),
    Analytics.mixedSpec(Array.from({ length: 15 }, (_, index) => ({ skill: `s${index}`, weight: 1, hardShare: 0 })), 12, "y")
      .map((entry) => entry.skill), "the odd seats move between sets");
  assert.deepEqual(Analytics.mixedSpec([], 12, "x"), []);
});

test("Review is the step at most once a calendar day; after that the plan moves on and names what is still due", () => {
  const now = new Date(2026, 9, 1, 18).getTime();
  const rows = Analytics.skillMap([], [mathSection]);
  const due = Analytics.nextStep(rows, { dueCount: 23, sessions: [], now, reviewedToday: false });
  assert.deepEqual([due.kind, due.dueCount, due.then.kind], ["review", 23, "skill"]);
  // The due set carries step "review"; Missed, Marked and single-question
  // sets from the Review page are kind "review" too, but by choice.
  const review = (at, extra) => Object.assign({ id: `r${at}`, kind: "review", step: Analytics.REVIEW_STEP, sectionKey: "sat-math",
    finishedAt: at }, extra);
  assert.equal(Analytics.REVIEW_STEP, "review");
  assert.equal(Analytics.reviewDoneToday([review(now - HOUR)], "SAT", now), true);
  assert.equal(Analytics.reviewDoneToday([review(now - DAY)], "SAT", now), false, "yesterday's does not count");
  assert.equal(Analytics.reviewDoneToday([{ id: "d", kind: "discarded", discardedKind: "review", step: "review", sectionKey: "sat-math",
    finishedAt: now - HOUR }], "SAT", now), true, "a discarded due set counts");
  ["marked", "missed", "one question"].forEach((which) => assert.equal(Analytics.reviewDoneToday([{ id: which, kind: "review",
    sectionKey: "sat-math", finishedAt: now - HOUR, total: 1 }], "SAT", now), false, `a ${which} set is practice by choice`));
  assert.equal(Analytics.reviewDoneToday([{ id: "old", kind: "review", sectionKey: "sat-reading-writing", finishedAt: now - HOUR }], "SAT", now),
    false, "an untagged Review-page set never closes the day's Review");
  // Midnight: a due set at 23:59 closes that day only.
  const late = new Date(2026, 10, 1, 23, 59).getTime();
  assert.equal(Analytics.reviewDoneToday([review(late)], "SAT", late + 30000), true);
  assert.equal(Analytics.reviewDoneToday([review(late)], "SAT", new Date(2026, 10, 2, 0, 1).getTime()), false);
  assert.equal(Analytics.reviewDoneToday([{ id: "x", kind: "drill", sectionKey: "sat-math", finishedAt: now }], "SAT", now), false);
  assert.equal(Analytics.reviewDoneToday([review(now - HOUR)], "ACT", now), false, "each test has its own Review");
  assert.equal(Analytics.reviewDoneToday([review(now - HOUR, { sectionKey: "sat-reading-writing", sections: ["sat-reading-writing", "sat-math"] })],
    ["sat-math"], now), true);
  const after = Analytics.nextStep(rows, { dueCount: 23, sessions: [review(now - HOUR)], now,
    reviewedToday: Analytics.reviewDoneToday([review(now - HOUR)], "SAT", now) });
  assert.deepEqual([after.kind, after.reviewDue], ["skill", 23]);
  // Without the option, Review still comes first, as before.
  assert.equal(Analytics.nextStep(rows, { dueCount: 2 }).kind, "review");
});

test("official checks: a low one brings a skill back at its track's next opening; a high one confirms it", () => {
  // A check is placed on the day the student took it.
  const check = (skill, correct, fields) => Object.assign({ id: `c${skill}${correct}${counter}`, sectionKey: "sat-math", skill,
    difficulty: "Medium", attempted: 10, correct, date: Analytics.formatDate(new Date(clock)), at: clock + 1 }, fields);
  const target = gate(trackA[0]);
  let plan = state(target, { officialChecks: [check(trackA[0], 8)] });
  assert.deepEqual([plan.skills[trackA[0]].official, plan.skills[trackA[0]].status], ["confirmed", "at-gate"]);
  plan = state(target, { officialChecks: [check(trackA[0], 6)] });
  assert.equal(plan.skills[trackA[0]].official, null, "60-69% changes nothing");
  assert.equal(Analytics.officialStatus(check(trackA[0], 8), { state: "building" }), null, "confirmation needs the target met");
  // Taken the day after the target was met, while the next skill flies.
  const low = check(trackA[0], 4, { date: Analytics.formatDate(new Date(clock + DAY)) });
  plan = state(target, { officialChecks: [low] });
  assert.equal(plan.skills[trackA[0]].official, "low");
  assert.equal(plan.tracks[0].inFlight, trackA[1], "the skill in flight keeps its turn");
  // The next opening in Track A: ahead of skills not yet started.
  clock += 2 * DAY;
  const turn = answers(40, trackA[1], { correct: false });
  plan = state(target.concat(turn), { officialChecks: [low] });
  assert.equal(plan.pass, 1);
  assert.deepEqual([plan.tracks[0].inFlight, plan.skills[trackA[0]].entry], [trackA[0], "official-low"]);
  const next = step(target.concat(turn), { officialChecks: [low] });
  assert.deepEqual([next.skill, next.entry, next.official, next.level], [trackA[0], "official-low", "low", "Hard"]);
  // Back once: after that turn the track goes on in plan order.
  const again = turn.concat(answers(40, trackA[0], { difficulty: "Hard", correct: false }));
  plan = state(target.concat(again), { officialChecks: [low] });
  assert.deepEqual([plan.skills[trackA[0]].leftBy, plan.tracks[0].inFlight], ["budget", trackA[2]]);
  // A newer check that is not low releases it.
  const better = check(trackA[0], 7, { date: Analytics.formatDate(new Date(clock + 2 * DAY)), at: clock + 2 * DAY });
  clock += 3 * DAY;
  plan = state(target.concat(turn), { officialChecks: [low, better] });
  assert.equal(plan.skills[trackA[0]].leftBy, "check");
  assert.notEqual(plan.tracks[0].inFlight, trackA[0]);
});

test("official check input is validated, and prompts list skills at target with no check", () => {
  const now = new Date(2026, 9, 16, 12).getTime();
  const ok = Analytics.cleanCheckInput({ sectionKey: "sat-math", skill: "Circles", difficulty: "Medium", correct: "7",
    attempted: "10", date: "2026-10-16" }, { now });
  assert.deepEqual(ok, { check: { sectionKey: "sat-math", skill: "Circles", difficulty: "Medium", attempted: 10, correct: 7,
    date: "2026-10-16" }, errors: [] });
  const errors = (fields) => Analytics.cleanCheckInput(Object.assign({ sectionKey: "sat-math", skill: "Circles", difficulty: "Medium",
    correct: 7, attempted: 10, date: "2026-10-16" }, fields), { now }).errors;
  assert.deepEqual(errors({ skill: "" }), ["skill"]);
  assert.deepEqual(errors({ sectionKey: "act-english" }), ["skill"]);
  assert.deepEqual(errors({ difficulty: "Easy" }), ["difficulty"]);
  assert.deepEqual(errors({ attempted: 0 }), ["attempted"]);
  assert.deepEqual(errors({ attempted: 51 }), ["attempted"]);
  assert.deepEqual(errors({ correct: 11 }), ["correct"]);
  assert.deepEqual(errors({ correct: "" }), ["correct"]);
  assert.deepEqual(errors({ correct: 2.5 }), ["correct"]);
  assert.deepEqual(errors({ date: "2026-10-17" }), ["date"], "not after today");
  assert.deepEqual(errors({ date: "2026-02-30" }), ["date"]);
  const rows = Analytics.skillMap(gate(trackA[2]), [mathSection]);
  assert.deepEqual(Analytics.checkPrompts(rows, []).map((row) => row.skill), [trackA[2]]);
  assert.deepEqual(Analytics.checkPrompts(rows, [{ id: "x", sectionKey: "sat-math", skill: trackA[2], difficulty: "Medium",
    attempted: 10, correct: 9, date: "2026-10-01" }]), []);
  assert.deepEqual(Analytics.checkPrompts(rows.map((row) => Object.assign({}, row, { tiered: false })), []), [],
    "no target where tiers are not verified");
});

test("SAT Reading and Writing runs two-track budgeted plan with Module 1 & mixed sets, never Desmos, and interleaves maintenance with Math", () => {
  const rwPlanDef = Analytics.PLANS["sat-reading-writing"];
  assert.ok(rwPlanDef);
  const rwTracks = Analytics.planTracks(rwPlanDef);
  assert.deepEqual(rwTracks.map((t) => [t.key, t.stages]), [["A", [1, 2]], ["B", [3, 4]]]);
  const rwDomainOf = (skill) => rwSection.domains.find((d) => Object.hasOwn(d.skills, skill)).name;
  const rwAnswer = (skill, fields) => answer(skill, Object.assign({
    sectionKey: "sat-reading-writing",
    domain: rwDomainOf(skill),
    questionId: `sat-reading-writing:${skill}:s${counter + 1}`,
    templateId: `rw-${skill}-${counter + 1}`,
  }, fields));
  const rwAnswers = (count, skill, fields) => Array.from({ length: count }, () => rwAnswer(skill, fields));

  // Two tracks fly Words in Context (A) and Boundaries (B); budget of 20 (with Medium answers) moves on.
  const moved = rwAnswers(20, "Words in Context", { difficulty: "Medium", correct: false });
  const rwState = Analytics.planState(Analytics.skillMap(moved, [rwSection]), {
    sectionKey: "sat-reading-writing", attempts: moved, now: clock + HOUR,
  });
  assert.equal(rwState.skills["Words in Context"].status, "moved-on");
  assert.equal(rwState.tracks[0].inFlight, "Text Structure and Purpose");
  assert.equal(rwState.tracks[1].inFlight, "Boundaries");

  // RW rotation offers mixed set & RW Module 1, and NEVER offers Desmos even when desmos: true.
  const now = new Date(2026, 9, 10, 12).getTime();
  const d1 = { id: "rwd1", kind: "drill", sectionKey: "sat-reading-writing", skill: "Words in Context", finishedAt: now - 3 * DAY };
  const d2 = { id: "rwd2", kind: "drill", sectionKey: "sat-reading-writing", skill: "Boundaries", finishedAt: now - 2 * DAY };
  const rwHist = [
    ...rwAnswers(5, "Words in Context", { sessionId: d1.id, difficulty: "Easy" }),
    ...rwAnswers(5, "Boundaries", { sessionId: d2.id, difficulty: "Easy" }),
  ];
  const rwRows = Analytics.skillMap(rwHist, [rwSection]);
  const rwWithOneSkill = Analytics.nextStep(Analytics.skillMap(rwAnswers(5, "Words in Context", { sessionId: d1.id, difficulty: "Easy" }), [rwSection]), {
    attempts: rwHist.slice(0, 5), sessions: [d1], now, desmos: true,
  });
  assert.notEqual(rwWithOneSkill.kind, "desmos", "RW never gets a Desmos drill");
  const rwMixed = Analytics.nextStep(rwRows, { attempts: rwHist, sessions: [d1, d2], now, desmos: true });
  assert.deepEqual([rwMixed.kind, rwMixed.sectionKey, rwMixed.count], ["mixed", "sat-reading-writing", 12]);
  // After 3 skills started with no RW module yet, RW offers Module 1.
  const rw3Hist = [
    ...rwAnswers(20, "Words in Context", { sessionId: d1.id, difficulty: "Medium", correct: false }),
    ...rwAnswers(5, "Text Structure and Purpose", { sessionId: "rwd3", difficulty: "Easy" }),
    ...rwAnswers(5, "Boundaries", { sessionId: d2.id, difficulty: "Easy" }),
  ];
  const rwMod = Analytics.nextStep(Analytics.skillMap(rw3Hist, [rwSection]), {
    attempts: rw3Hist,
    sessions: [d1, d2, { id: "rwd3", kind: "drill", sectionKey: "sat-reading-writing", skill: "Text Structure and Purpose", finishedAt: now - DAY }],
    now,
    desmos: true,
  });
  assert.deepEqual([rwMod.kind, rwMod.sectionKey, rwMod.module], ["module", "sat-reading-writing", "1"]);

  // Global SAT maintenance interleaving: Math leads at start and after 2 Math sets,
  // then RW maintenance fires after 3 Math sets without RW, and returns to Math after an RW set.
  const bothRows = Analytics.skillMap([], [rwSection, mathSection]);
  assert.equal(Analytics.nextStep(bothRows, { sessions: [], now }).sectionKey, "sat-math", "Math leads on start");
  const twoMath = [
    { id: "m1", kind: "drill", sectionKey: "sat-math", finishedAt: now - 3 * HOUR },
    { id: "m2", kind: "mixed", sectionKey: "sat-math", finishedAt: now - 2 * HOUR },
  ];
  assert.equal(Analytics.rwMaintenanceDue(twoMath, now), false);
  assert.equal(Analytics.nextStep(bothRows, { sessions: twoMath, now }).sectionKey, "sat-math");
  const threeMath = twoMath.concat({ id: "m3", kind: "drill", sectionKey: "sat-math", finishedAt: now - HOUR });
  assert.equal(Analytics.rwMaintenanceDue(threeMath, now), true);
  const maint = Analytics.nextStep(bothRows, { sessions: threeMath, now });
  assert.equal(maint.sectionKey, "sat-reading-writing");
  assert.equal(maint.maintenance, true);
  // After one RW session, maintenance clears and Math resumes leading.
  const afterRw = threeMath.concat({ id: "rw1", kind: "drill", sectionKey: "sat-reading-writing", finishedAt: now - 1000 });
  assert.equal(Analytics.rwMaintenanceDue(afterRw, now), false);
  assert.equal(Analytics.nextStep(bothRows, { sessions: afterRw, now }).sectionKey, "sat-math");
});
