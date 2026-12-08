"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const core = require("../src/lib/core");

const questions = [
  {
    id: "q1",
    sectionKey: "sat-math",
    domain: "Algebra",
    skill: "Linear equations",
    subskill: "solve",
    difficulty: "Easy",
    responseType: "multiple-choice",
    correctAnswer: 2,
    stem: "Solve a linear equation.",
    stimulus: null,
  },
  {
    id: "q2",
    sectionKey: "sat-math",
    domain: "Algebra",
    skill: "Linear equations",
    subskill: "model",
    difficulty: "Medium",
    responseType: "numeric",
    correctAnswer: "4.5",
    stem: "Find the modeled value.",
    stimulus: null,
  },
  {
    id: "q3",
    sectionKey: "sat-reading-writing",
    domain: "Craft and Structure",
    skill: "Words in Context",
    subskill: "meaning",
    difficulty: "Hard",
    responseType: "multiple-choice",
    correctAnswer: 0,
    stem: "Choose the contextual meaning.",
    stimulus: { content: "A brief invented passage." },
  },
];

test("filterQuestions combines taxonomy, difficulty, and search filters", () => {
  assert.deepEqual(
    core.filterQuestions(questions, {
      domains: ["Algebra"],
      difficulties: ["Medium"],
      query: "modeled",
    }).map((question) => question.id),
    ["q2"],
  );
});

test("scoreResponse handles choices, exact numeric keys, and essays", () => {
  assert.equal(core.scoreResponse(questions[0], 2), true);
  assert.equal(core.scoreResponse(questions[0], "2"), true);
  assert.equal(core.scoreResponse(questions[0], 1), false);
  assert.equal(core.scoreResponse(questions[1], "4.5"), true);
  assert.equal(core.scoreResponse(questions[1], "9/2"), true);
  assert.equal(core.scoreResponse(questions[1], "4.50"), true);
  assert.equal(core.scoreResponse(questions[1], "4.5004"), false, "no tolerance band");
  assert.equal(core.scoreResponse({ responseType: "essay" }, "draft"), null);
});

test("a choice question is never correct without a choice", () => {
  const keyA = { responseType: "multiple-choice", correctAnswer: 0 };
  for (const response of [null, undefined, "", " ", 0.4, "0.0", "A", NaN, [], false]) {
    assert.equal(core.scoreResponse(keyA, response), false, JSON.stringify(response));
  }
  assert.equal(core.scoreResponse(keyA, 0), true);
  assert.equal(core.scoreResponse(keyA, "0"), true);
});

test("buildSession is deterministic and respects count", () => {
  const first = core.buildSession(questions, 2, "seed");
  const second = core.buildSession(questions, 2, "seed");
  assert.deepEqual(first.map((question) => question.id), second.map((question) => question.id));
  assert.equal(first.length, 2);
});

test("summarizeProgress calculates accuracy and weak skills", () => {
  const attempts = [
    { questionId: "q1", correct: false },
    { questionId: "q1", correct: true },
    { questionId: "q2", correct: false },
  ];
  const summary = core.summarizeProgress(attempts, questions);
  assert.equal(summary.attempted, 3);
  assert.equal(summary.correct, 1);
  assert.equal(summary.uniqueCompleted, 2);
  assert.equal(
    summary.bySkill["sat-math|Linear equations"].accuracy,
    1 / 3,
  );
});

/* -------------------------------------------------------------- mini tests */

const catalog = require("../content/catalog.json");

function syntheticBank(sectionKey, section, count) {
  const difficulties = ["Easy", "Medium", "Hard"];
  return Array.from({ length: count }, (unused, index) => ({
    id: sectionKey === "act-science" ? `${sectionKey}-${String(576 + index).padStart(4, "0")}` : `${sectionKey}-${index}`,
    test: sectionKey.startsWith("sat") ? "SAT" : "ACT",
    section,
    sectionKey,
    domain: `Domain ${index % 3}`,
    skill: `Skill ${index % 5}`,
    difficulty: difficulties[index % 3],
    responseType: "multiple-choice",
    choices: ["a", "b", "c", "d"],
    correctAnswer: index % 4,
    ...(sectionKey === "act-science" ? {
      passageId: `act-science-p${String(1 + Math.floor(index / 5)).padStart(3, "0")}`,
      stimulus: { type: "data-representation", content: "Synthetic Science data." },
    } : {}),
  }));
}

function banksFor(blueprint) {
  return Object.fromEntries(
    blueprint.sections.map((entry) => [
      entry.sectionKey,
      syntheticBank(entry.sectionKey, entry.sectionKey, 120),
    ]),
  );
}

test("only SAT template sections support editorial difficulty feedback", () => {
  for (const section of catalog.sections) {
    const expected = ["sat-math", "sat-reading-writing"].includes(section.key);
    assert.equal(core.supportsDifficulty(section), expected);
    assert.equal(core.supportsDifficulty(section.key), expected);
  }
  assert.equal(core.supportsDifficulty(null), false);
  assert.equal(core.supportsDifficulty("sat-unknown"), false);
});

test("ACT draws ignore unverified labels while retaining exclusions and seed variation", () => {
  const bank = syntheticBank("act-mathematics", "Mathematics", 120);
  const relabelled = bank.map((question) => ({ ...question, difficulty: "Hard" }));
  const blocked = new Set([bank[0].id, bank[1].id]);
  const ids = (items) => items.map((question) => question.id);
  const first = core.drawSectionItems(bank, 20, "same", blocked);
  assert.deepEqual(ids(first), ids(core.drawSectionItems(relabelled, 20, "same", blocked)));
  assert.equal(first.length, 20);
  assert.equal(new Set(ids(first)).size, 20);
  assert.ok(first.every((question) => !blocked.has(question.id)));
  assert.notDeepEqual(ids(first), ids(core.drawSectionItems(bank, 20, "different", blocked)));
});

test("SAT draws retain the editorial tier mix", () => {
  const bank = syntheticBank("sat-math", "Math", 120);
  const picked = core.drawSectionItems(bank, 20, "sat-tiers");
  assert.deepEqual(Object.fromEntries(core.DIFFICULTY_ORDER.map((tier) =>
    [tier, picked.filter((question) => question.difficulty === tier).length])),
  { Easy: 6, Medium: 9, Hard: 5 });
});

test("every mini test blueprint references real catalog sections", () => {
  const known = new Set(catalog.sections.map((section) => section.key));
  for (const blueprint of core.MINI_TEST_BLUEPRINTS) {
    assert.ok(blueprint.id && blueprint.label && blueprint.minutes > 0);
    for (const entry of blueprint.sections) {
      assert.ok(
        known.has(entry.sectionKey),
        `${blueprint.id} references unknown section ${entry.sectionKey}`,
      );
      assert.ok(entry.count > 0);
    }
  }
});

test("every mini test blueprint totals twenty questions", () => {
  for (const blueprint of core.MINI_TEST_BLUEPRINTS) {
    assert.equal(
      core.blueprintTotal(blueprint),
      20,
      `${blueprint.id} does not total 20 questions`,
    );
  }
});

test("mini test difficulty mix sums to one", () => {
  const total = core.MINI_TEST_DIFFICULTY_MIX.reduce(
    (sum, entry) => sum + entry.weight,
    0,
  );
  assert.ok(Math.abs(total - 1) < 1e-9);
});

test("allocateByWeight distributes remainders without losing items", () => {
  assert.deepEqual(core.allocateByWeight(20, [0.3, 0.45, 0.25]), [6, 9, 5]);
  assert.equal(core.allocateByWeight(7, [0.3, 0.45, 0.25]).reduce((a, b) => a + b), 7);
  assert.equal(core.allocateByWeight(1, [0.3, 0.45, 0.25]).reduce((a, b) => a + b), 1);
});

test("buildMiniTest honors each blueprint's per-section counts and order", () => {
  for (const blueprint of core.MINI_TEST_BLUEPRINTS.filter(core.blueprintAvailable)) {
    const built = core.buildMiniTest(banksFor(blueprint), blueprint, "seed-1");
    assert.equal(built.length, core.blueprintTotal(blueprint));

    const counts = {};
    built.forEach((question) => {
      counts[question.sectionKey] = (counts[question.sectionKey] || 0) + 1;
    });
    blueprint.sections.forEach((entry) => {
      assert.equal(counts[entry.sectionKey], entry.count);
    });

    // Sections stay grouped in blueprint order.
    const order = built.map((question) => question.sectionKey);
    const expected = blueprint.sections.flatMap((entry) =>
      Array.from({ length: entry.count }, () => entry.sectionKey),
    );
    assert.deepEqual(order, expected);

    const ids = new Set(built.map((question) => question.id));
    assert.equal(ids.size, built.length, "mini test repeated a question");
  }
});

test("a withdrawn section cannot launch through builders, while archived scoring stays readable", () => {
  const science = catalog.sections.find((section) => section.key === "act-science");
  const configured = structuredClone(catalog);
  configured.sections.find((section) => section.key === science.key).practiceAvailable = false;
  const context = vm.createContext({ PRACTICE_CATALOG: configured });
  vm.runInContext(fs.readFileSync(require.resolve("../src/lib/core"), "utf8"), context);
  const paused = context.PracticeCore;
  assert.equal(paused.sectionAvailable(science.key), false);
  assert.equal(paused.sectionAvailable("act-reading"), true);
  const bank = syntheticBank(science.key, "Science", 4);
  for (const build of [
    () => paused.buildSession(bank, 2, "withdrawn"),
    () => paused.drawSectionItems(bank, 2, "withdrawn"),
    () => paused.drawPassageSets(bank, 2, "withdrawn"),
    () => paused.buildMiniTest({}, paused.blueprintById("act-science"), "withdrawn"),
    () => paused.buildTestForm({}, paused.blueprintById("act-full-science"), "withdrawn"),
  ]) assert.throws(build, /Science \(optional\) practice is unavailable/);
  assert.equal(paused.blueprintAvailable(paused.blueprintById("act-full-science")), false);
  assert.equal(paused.blueprintAvailable(paused.blueprintById("act-full")), true);
  assert.equal(paused.scoreResponse(bank[0], bank[0].correctAnswer), true);
});

test("buildMiniTest is deterministic for a given seed", () => {
  const blueprint = core.blueprintById("sat");
  const banks = banksFor(blueprint);
  const first = core.buildMiniTest(banks, blueprint, "same-seed");
  const second = core.buildMiniTest(banks, blueprint, "same-seed");
  const third = core.buildMiniTest(banks, blueprint, "other-seed");
  assert.deepEqual(first.map((q) => q.id), second.map((q) => q.id));
  assert.notDeepEqual(first.map((q) => q.id), third.map((q) => q.id));
});

test("buildMiniTest excludes essay prompts", () => {
  const blueprint = {
    id: "essay-check",
    sections: [{ sectionKey: "act-writing", count: 3 }],
  };
  const bank = syntheticBank("act-writing", "Writing", 10)
    .map((question) => ({ ...question, responseType: "essay" }))
    .concat(syntheticBank("act-writing-mc", "Writing", 4)
      .map((question) => ({ ...question, sectionKey: "act-writing" })));
  const built = core.buildMiniTest({ "act-writing": bank }, blueprint, "seed");
  assert.equal(built.length, 3);
  assert.ok(built.every((question) => question.responseType !== "essay"));
});

test("buildMiniTest backfills when a difficulty tier is short", () => {
  const blueprint = { id: "thin", sections: [{ sectionKey: "thin", count: 6 }] };
  const bank = syntheticBank("thin", "Thin", 8)
    .map((question) => ({ ...question, difficulty: "Medium" }));
  const built = core.buildMiniTest({ thin: bank }, blueprint, "seed");
  assert.equal(built.length, 6);
  assert.equal(new Set(built.map((q) => q.id)).size, 6);
});

test("summarizeMiniTest reports accuracy by section and domain", () => {
  const items = [
    { id: "a", sectionKey: "s1", test: "SAT", section: "Math", domain: "Algebra",
      responseType: "multiple-choice", choices: ["w", "x"], correctAnswer: 0 },
    { id: "b", sectionKey: "s1", test: "SAT", section: "Math", domain: "Algebra",
      responseType: "multiple-choice", choices: ["w", "x"], correctAnswer: 1 },
    { id: "c", sectionKey: "s2", test: "SAT", section: "Reading", domain: "Ideas",
      responseType: "multiple-choice", choices: ["w", "x"], correctAnswer: 0 },
  ];
  const responses = new Map([["a", 0], ["b", 0]]);
  const summary = core.summarizeMiniTest(items, responses);

  assert.equal(summary.total, 3);
  assert.equal(summary.answered, 2);
  assert.equal(summary.unanswered, 1);
  assert.equal(summary.correct, 1);
  assert.equal(summary.accuracy, 1 / 3);

  const math = summary.bySection.find((row) => row.sectionKey === "s1");
  assert.equal(math.total, 2);
  assert.equal(math.correct, 1);
  assert.equal(math.accuracy, 0.5);

  // Weakest domain sorts first.
  assert.equal(summary.byDomain[0].accuracy, 0);
  assert.equal(summary.byDomain[0].domain, "Ideas");
});

test("summarizeMiniTest counts a blank answer as incorrect, not skipped", () => {
  const items = [
    { id: "a", sectionKey: "s1", test: "ACT", section: "Math", domain: "Algebra",
      responseType: "numeric", correctAnswer: "5" },
  ];
  const summary = core.summarizeMiniTest(items, new Map([["a", ""]]));
  assert.equal(summary.unanswered, 1);
  assert.equal(summary.correct, 0);
  assert.equal(summary.accuracy, 0);
  assert.equal(summary.items[0].answered, false);
});

test("numeric responses accept fractions, the U+2212 minus, and thousands commas", () => {
  const key = { responseType: "numeric", correctAnswer: "-1.75" };
  assert.equal(core.scoreResponse(key, "-7/4"), true);
  assert.equal(core.scoreResponse(key, "\u22121.75"), true);
  assert.equal(core.scoreResponse(key, "7/4"), false);
  assert.equal(core.scoreResponse({ responseType: "numeric", correctAnswer: "1000" }, "1,000"), true);
  assert.equal(core.scoreResponse({ responseType: "numeric", correctAnswer: "50\u00b0" }, "50"), true);
  assert.ok(Number.isNaN(core.parseNumericResponse("3/0")));
  assert.ok(Number.isNaN(core.parseNumericResponse("abc")));
});

// The real test's student-produced-response rules: a terminating key is
// matched exactly; a key whose decimal does not fit the grid also takes a
// decimal that fills the grid, rounded or cut off.
test("numeric scoring follows the grid rules for terminating keys", () => {
  const score = (key, response) => core.scoreResponse({ responseType: "numeric", correctAnswer: key }, response);
  assert.equal(score("0.75", "3/4"), true);
  assert.equal(score("0.75", ".75"), true);
  assert.equal(score("0.75", "6/8"), true);
  assert.equal(score("0.75", ".7500"), true);
  assert.equal(score("0.75", ".751"), false);
  assert.equal(score("0.75", ".7"), false);
  assert.equal(score("3/4", "0.75"), true, "a terminating fraction key takes its decimal");
  assert.equal(score("-2.5", "-5/2"), true);
  assert.equal(score("-2.5", "-2.49"), false);
  assert.equal(score("12", "12.0"), true);
  assert.equal(score("12", "24/2"), true);
  assert.equal(score("12", "12.001"), false);
  for (const empty of [null, undefined, "", "-", ".", "/"]) {
    assert.equal(score("0", empty), false, JSON.stringify(empty));
  }
});

test("numeric scoring accepts grid-filling decimals for repeating keys", () => {
  const score = (key, response) => core.scoreResponse({ responseType: "numeric", correctAnswer: key }, response);
  // 2/3: the examples the real directions give.
  for (const good of ["2/3", "4/6", ".6666", ".6667", "0.666", "0.667"]) {
    assert.equal(score("2/3", good), true, good);
  }
  for (const bad of [".66", ".67", "0.66", "0.67", ".6668", "0.668", "667/1000"]) {
    assert.equal(score("2/3", bad), false, bad);
  }
  // 7/3 = 2.333…: only three decimal places fit after "2.".
  for (const good of ["7/3", "14/6", "2.333"]) assert.equal(score("7/3", good), true, good);
  for (const bad of ["2.33", "2.334", "2.3", "02.33"]) assert.equal(score("7/3", bad), false, bad);
  // A negative answer gets a sixth character for the sign.
  for (const good of ["-2/3", "-.6666", "-.6667", "-0.666", "\u22120.667"]) {
    assert.equal(score("-2/3", good), true, good);
  }
  for (const bad of ["-.666", "-.667", "-0.67", ".6667"]) assert.equal(score("-2/3", bad), false, bad);
  // A terminating decimal too long for the grid follows the same rule.
  assert.equal(score("1/32", ".0313"), true);
  assert.equal(score("1/32", ".0312"), true);
  assert.equal(score("1/32", ".031"), false);
  assert.equal(score("1/32", "0.03125"), true, "the exact value is always right");
});

test("pace budgets follow real-test seconds per question", () => {
  assert.equal(core.paceBudgetSeconds("sat-math", 22), 35 * 60);
  assert.equal(core.paceBudgetSeconds("sat-reading-writing", 27), 32 * 60);
  assert.equal(core.paceBudgetSeconds("act-writing", 1), 40 * 60);
  assert.equal(core.paceBudgetSeconds("act-writing", 2), 80 * 60);
  assert.equal(core.paceBudgetSeconds("unknown-section", 1), null);
  assert.equal(core.paceBudgetSeconds("sat-math", 0), null);
});

test("accuracyByDifficulty counts generated attempts and falls back to the bank", () => {
  const bank = [{ id: "q1", difficulty: "Easy" }, { id: "q2", difficulty: "Hard" }];
  const tiers = core.accuracyByDifficulty([
    { questionId: "q1", correct: true },
    { questionId: "q2", correct: false },
    { questionId: "gen-1", difficulty: "Hard", correct: true },
    { questionId: "gen-2", difficulty: "Hard", correct: null },
  ], bank);
  assert.deepEqual(tiers.Easy, { attempted: 1, correct: 1, accuracy: 1 });
  assert.deepEqual(tiers.Hard, { attempted: 2, correct: 1, accuracy: 0.5 });
  assert.equal(tiers.Medium.accuracy, null);
});

test("summarizeProgress leaves unresolvable attempts out of both counts", () => {
  const summary = core.summarizeProgress([
    { questionId: "q1", correct: true },
    { questionId: "missing-1", correct: false },
    { questionId: "missing-2", correct: true },
  ], questions);
  assert.equal(summary.attempted, 1);
  assert.equal(summary.correct, 1);
  assert.equal(summary.accuracy, 1);
  assert.equal(summary.uniqueCompleted, 1);
});

test("pace budgets for mixed sections sum each question's own pace", () => {
  const mixed = [
    ...Array.from({ length: 11 }, () => ({ sectionKey: "sat-reading-writing" })),
    ...Array.from({ length: 9 }, () => ({ sectionKey: "sat-math" })),
  ];
  assert.equal(core.paceBudgetForQuestions(mixed), Math.round(11 * (32 * 60) / 27 + 9 * (35 * 60) / 22));
  assert.equal(core.paceBudgetForQuestions([{ sectionKey: "act-writing" }]), 40 * 60);
  assert.equal(core.paceBudgetForQuestions([{ sectionKey: "unknown-section" }]), null);
  assert.equal(core.paceBudgetForQuestions([{}], "sat-math"), Math.round((35 * 60) / 22));
  assert.equal(core.paceBudgetForQuestions([]), null);
});

test("summarizeProgress counts generated attempts by their own skill", () => {
  const summary = core.summarizeProgress([
    { questionId: "gen-1", sectionKey: "sat-math", skill: "Circles", correct: true },
    { questionId: "gen-2", sectionKey: "sat-math", skill: "Circles", correct: false },
  ], []);
  assert.equal(summary.uniqueCompleted, 2);
  assert.equal(summary.correct, 1);
  assert.equal(summary.bySkill["sat-math|Circles"].attempted, 2);
});

test("sections that share passages are drawn as whole passages", () => {
  const bank = [];
  ["p1", "p2", "p3"].forEach((passageId, p) => {
    for (let i = 1; i <= 4; i += 1) {
      bank.push({ id: `act-reading-${p}${i}`, passageId, sectionKey: "act-reading", responseType: "multiple-choice",
        difficulty: ["Easy", "Medium", "Hard"][i % 3], skill: "Main idea", subskill: "x" });
    }
  });
  const drawn = core.drawSectionItems(bank, 6, "seed");
  const passages = drawn.map((question) => question.passageId);
  assert.equal(drawn.length, 6);
  assert.equal(new Set(passages).size, 2, "one whole passage and the start of another");
  assert.deepEqual(passages.slice(0, 4), Array(4).fill(passages[0]));
  assert.deepEqual(drawn.slice(0, 4).map((question) => question.id), drawn.slice(0, 4).map((question) => question.id).slice().sort(),
    "questions keep passage order");
  const session = core.buildSession(bank, 8, "seed", { passageSets: true });
  assert.equal(new Set(session.map((question) => question.passageId)).size, 2);
  const avoided = core.buildSession(bank, 4, "seed", { passageSets: true, avoidIds: bank.filter((q) => q.passageId !== "p3").map((q) => q.id) });
  assert.deepEqual([...new Set(avoided.map((question) => question.passageId))], ["p3"], "recently served passages come last");
  assert.ok(new Set(core.buildSession(bank, 6, "seed").map((question) => question.passageId)).size >= 2);
});

test("Science practice rotates through every passage and question at ordinary set sizes", () => {
  const bank = require("../tools/lib/content").hydrateBank("act-science").filter(core.questionAvailable);
  const inventory = bank.map((question) => question.id).sort();
  // 21 passage sets (120 questions): 250 cold seeds keep the coupon-collector
  // miss probability for a 6- or 7-question set's tail item below 10^-4.
  for (const count of [10, 20]) {
    const reached = new Set();
    for (let seed = 0; seed < 250; seed += 1) {
      const picked = core.buildSession(bank, count, `cold-${seed}`);
      assert.equal(picked.length, count);
      assert.equal(new Set(picked.map((question) => question.id)).size, count);
      picked.forEach((question) => reached.add(question.id));
    }
    assert.deepEqual([...reached].sort(), inventory,
      `${count}-question practice must not exclude longer research or viewpoint sets`);
  }
});

test("Science practice prefers fresh passages even when only recent sets fit the count exactly", () => {
  const bank = require("../tools/lib/content").hydrateBank("act-science").filter(core.questionAvailable);
  const avoidIds = bank.filter((question) => question.stimulus.type === "data-representation")
    .map((question) => question.id);
  const avoided = new Set(avoidIds);
  for (const count of [10, 20]) {
    const picked = core.buildSession(bank, count, "cold-repeat", { avoidIds });
    assert.equal(picked.length, count);
    assert.equal(picked.filter((question) => avoided.has(question.id)).length, 0,
      "fresh research and viewpoint questions must precede recently served data sets");
  }
});

test("questionFamily reads templateFamily tags and ACT Math draws spread across families", () => {
  assert.equal(core.questionFamily({ tags: ["family:clause-boundary"] }), "clause-boundary");
  assert.equal(core.questionFamily({ tags: ["templateFamily:linear-slope"] }), "linear-slope");
  assert.equal(core.questionFamily({ sectionKey: "act-mathematics", skill: "Algebra", subskill: "Linear", tags: ["other:tag"] }),
    "act-mathematics|Algebra|Linear");
  // Synthetic ACT Math pool: 3 families x 5 items each; a 6-question draw spreads evenly (first 3 all distinct).
  const synthetic = [];
  ["fam-a", "fam-b", "fam-c"].forEach((family) => {
    for (let i = 1; i <= 5; i += 1) {
      synthetic.push({
        id: `act-mathematics-${family}-${i}`,
        sectionKey: "act-mathematics",
        responseType: "multiple-choice",
        difficulty: "Medium",
        skill: "Algebra",
        tags: [`templateFamily:${family}`],
      });
    }
  });
  const spread = core.drawSectionItems(synthetic, 6, "spread-seed");
  assert.equal(spread.length, 6);
  assert.equal(new Set(spread.slice(0, 3).map(core.questionFamily)).size, 3, "first pass visits every family before repeating");
  // Real ACT Math bank: a full 45-question section draw does not cluster clones of the same templateFamily.
  const bank = require("../tools/lib/content").hydrateBank("act-mathematics").filter(core.questionAvailable);
  const full = core.drawSectionItems(bank, 45, "act-math-full");
  assert.equal(full.length, 45);
  const families = full.map(core.questionFamily).filter(Boolean);
  assert.equal(new Set(families).size, families.length, "45-question ACT Math form has no duplicate templateFamily clones");
});

test("ACT English and Reading drills draw coherent whole passages richest in the target skill", () => {
  assert.equal(core.isPassageDrillSection("act-english"), true);
  assert.equal(core.isPassageDrillSection("act-reading"), true);
  assert.equal(core.isPassageDrillSection("act-mathematics"), false);
  assert.equal(core.isPassageDrillSection("sat-math"), false);

  const synthetic = [];
  const specs = [
    ["p1", ["Punctuation", "Usage", "Usage", "Style"]],
    ["p2", ["Punctuation", "Punctuation", "Usage", "Punctuation"]],
    ["p3", ["Punctuation", "Style", "Punctuation", "Usage"]],
  ];
  specs.forEach(([passageId, skills]) => {
    skills.forEach((skill, idx) => {
      synthetic.push({
        id: `act-english-${passageId}-${idx + 1}`,
        passageId,
        sectionKey: "act-english",
        responseType: "multiple-choice",
        skill,
        domain: "Conventions of Standard English",
      });
    });
  });
  // Target count 4 draws complete passage p2 (3 Punctuation hits, richest in skill), in passage order.
  const best = core.drawPassageDrill(synthetic, { skills: ["Punctuation"] }, 4, "seed");
  assert.deepEqual(best.map((q) => q.id), ["act-english-p2-1", "act-english-p2-2", "act-english-p2-3", "act-english-p2-4"]);
  // Avoiding p2 prefers fresh passage p3 (2 hits) over recently served p2.
  const fresh = core.drawPassageDrill(synthetic, { skills: ["Punctuation"] }, 4, "seed", {
    avoidIds: best.map((q) => q.id),
  });
  assert.deepEqual([...new Set(fresh.map((q) => q.passageId))], ["p3"]);
  // Target count 8 draws 2 complete passages (p2 then p3), each contiguous in passage order.
  const two = core.drawPassageDrill(synthetic, { skills: ["Punctuation"] }, 8, "seed");
  assert.equal(two.length, 8);
  assert.deepEqual([...new Set(two.map((q) => q.passageId))], ["p2", "p3"]);
  assert.deepEqual(core.drawPassageDrill(synthetic, { skills: ["Nonexistent"] }, 10, "seed"), []);

  // Real ACT English and Reading banks: a 10-question drill returns one coherent whole passage instead of 10 isolated passages.
  const content = require("../tools/lib/content");
  for (const [sectionKey, skill] of [
    ["act-english", "Punctuation"],
    ["act-reading", "Central Ideas, Themes, and Summaries"],
  ]) {
    const bank = content.hydrateBank(sectionKey).filter(core.questionAvailable);
    const drill = core.drawPassageDrill(bank, { skills: [skill] }, 10, "real-seed");
    assert.ok(drill.length > 0, `${sectionKey} drill draws questions`);
    const passageIds = [...new Set(drill.map((q) => q.passageId))];
    assert.equal(passageIds.length, 1, `${sectionKey} 10-question drill stays on one whole passage`);
    const wholePassage = bank.filter((q) => q.passageId === passageIds[0]);
    assert.deepEqual(drill.map((q) => q.id), wholePassage.map((q) => q.id), `${sectionKey} keeps full passage in order`);
    assert.ok(drill.some((q) => q.skill === skill), `${sectionKey} passage contains target skill`);
  }
});
