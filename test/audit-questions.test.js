"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const {
  THRESHOLDS,
  averageChoiceWords,
  blindScore,
  exactSignature,
  shapeSignature,
  shortestChoiceIsKey,
} = require("../tools/audit-questions");

function question(choices, correctAnswer) {
  return { choices, correctAnswer };
}

test("graph data distinguishes exact items while numerical variants retain the same shape", () => {
  const base = { sectionKey: "act-mathematics", subskill: "linear", stimulus: null,
    stem: "What is the slope of the line?", figure: { alt: "A line through (2, 4) and (6, 8)." } };
  const changed = { ...base, figure: { alt: "A line through (2, 8) and (6, 4)." } };
  assert.notEqual(exactSignature(base), exactSignature(changed));
  assert.equal(exactSignature(base), exactSignature({ ...base, id: "another-id" }));
  assert.equal(shapeSignature(base), shapeSignature(changed));
});

test("blind score treats four equal-length choices as chance", () => {
  assert.equal(blindScore([question(["12", "15", "18", "21"], 2)]), 0.25);
});

test("blind score splits credit across tied longest choices", () => {
  assert.equal(blindScore([question(["a", "long", "also", "b"], 2)]), 0.5);
});

test("blind score gives full credit only for a unique longest key", () => {
  assert.equal(blindScore([question(["a", "longest", "bb", "ccc"], 1)]), 1);
  assert.equal(blindScore([question(["a", "longest", "bb", "ccc"], 3)]), 0);
});

test("shape signatures preserve passage IDs outside number normalization", () => {
  const base = {
    sectionKey: "act-english",
    subskill: "commas",
    stimulus: null,
    stem: "Which choice is best for underlined portion 7?",
  };
  const first = shapeSignature({ ...base, passageId: "act-english-p001" });
  const second = shapeSignature({ ...base, passageId: "act-english-p002" });

  assert.notEqual(first, second);
  assert.match(first, /act-english-p001/);
});

test("passage shape signatures include choices that distinguish underlined edits", () => {
  const base = {
    sectionKey: "act-english",
    passageId: "act-english-p001",
    subskill: "transitions",
    stimulus: null,
    stem: "Which choice is best for underlined portion 3?",
  };
  const first = shapeSignature({ ...base, choices: ["no change", "first", "still", "thus"] });
  const second = shapeSignature({ ...base, choices: ["no change", "next", "yet", "therefore"] });

  assert.notEqual(first, second);
});

test("shortestChoiceIsKey flags uniquely shortest keys by character length on multi-word banks", () => {
  const skewed = [
    question(["short key here", "longer wrong choice one", "longer wrong choice two", "longer wrong choice three"], 0),
    question(["another concise key", "much more padded option one", "much more padded option two", "much more padded option three"], 0),
    question(["tied length option", "tied length choice", "longer third distractor here", "longer fourth distractor here"], 0),
    question(["moderate length answer here", "short distractor", "longer distractor option one", "longer distractor option two"], 0),
  ];
  assert.equal(shortestChoiceIsKey(skewed), 0.5);
  assert.ok(averageChoiceWords(skewed) >= THRESHOLDS.minMultiWordChoiceAvg);
  assert.ok(shortestChoiceIsKey(skewed) > THRESHOLDS.maxShortestChoiceIsKey);

  const numericBank = [
    question(["3", "12", "15", "24"], 0),
    question(["5", "18", "22", "30"], 0),
  ];
  assert.ok(averageChoiceWords(numericBank) < THRESHOLDS.minMultiWordChoiceAvg);
});
