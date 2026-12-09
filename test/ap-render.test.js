"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const A = require("../src/lib/ap-assessment");
const F = require("./fixtures/ap-fixtures");

// Minimal DOM: enough for ap-render.js to build and serialize its text.
class Text { constructor(value) { this.nodeValue = String(value); } get textContent() { return this.nodeValue; } }
class Element {
  constructor(tag) { this.tagName = tag; this.childNodes = []; this.attributes = {}; this.dataset = {}; this.className = "";
    this.classList = { add: name => { this.className = (this.className + " " + name).trim(); } }; }
  append(...nodes) { nodes.forEach(n => this.childNodes.push(typeof n === "string" ? new Text(n) : n)); }
  addEventListener(type, listener) { (this.listeners ||= {})[type] = listener; }
  getAttribute(name) { return this.attributes[name]; }
  setAttribute(name, value) { this.attributes[name] = String(value); }
  set textContent(value) { this.childNodes = [new Text(value)]; }
  get textContent() { return this.childNodes.map(n => n.textContent).join(" "); }
  find(className) { const out = []; (function walk(n) { if (n instanceof Element) { if (n.className.split(" ").includes(className)) out.push(n); n.childNodes.forEach(walk); } })(this); return out; }
}
globalThis.document = { createElement: tag => new Element(tag), createTextNode: text => new Text(text) };
globalThis.LiminalAp = A;
globalThis.LiminalRender = {
  renderText(text) { const node = new Element("div"); const p = new Element("p"); p.textContent = text; node.append(p); return node; },
  renderFigure(figure) { const node = new Element("figure"); node.className = "lm-figure"; node.setAttribute("aria-label", figure.alt); return node; },
};
const R = require("../src/app/ap-render");

test("the student booklet shows questions, workspace and answer sheet without key material", () => {
  const doc = F.unitTest("physics-1", 1);
  doc.figures[0].svg = F.FIGURE_SVG;
  const node = R.booklet(A.studentCopy(doc), { context: "Course for AP® Physics 1", reference: F.reference("physics-1") });
  const text = node.textContent;
  assert.equal(node.dataset.copy, "student");
  for (const secret of ["Fixture rationale", "Placeholder note", "Fixture criterion", "Fixture answer", "Answer key", "P1.1.1"]) assert.equal(text.includes(secret), false, secret);
  assert.match(text, /Fixture question p1-u1-1/);
  assert.equal(node.find("ap-item").length, 14);
  assert.deepEqual(node.find("worksheet-number").map(n => n.textContent), [...Array.from({ length: 12 }, (_, i) => String(i + 1)), "1", "2"]);
  assert.equal(node.find("worksheet-columns").length, 3);
  assert.equal(node.find("ap-workspace").length, 6);
  assert.equal(node.find("ap-bubble").length, 48);
  assert.equal(node.find("lm-figure").length, 1);
  assert.equal(node.find("ap-reference-appended").length, 1);
  assert.match(text, /Calculator allowed/);
});

test("the answer key shows keys, rationales, rubrics and a raw-point tally", () => {
  const doc = F.unitTest("calculus-ab", 1);
  doc.figures[0].svg = F.FIGURE_SVG;
  const node = R.key(A.keyCopy(doc), { topicLabel: id => id === "AB.1.1" ? "Topic one" : "", unitTitle: () => "Limits" });
  const text = node.textContent;
  assert.equal(node.dataset.copy, "key");
  for (const shown of ["Fixture rationale 1", "Placeholder note for choice B", "Fixture criterion 1", "Fixture answer a1", "AB.1.1 Topic one", "Raw-point tally", "Unit 1: Limits"]) assert.ok(text.includes(shown), shown);
  assert.equal(node.find("ap-key-letter").map(n => n.textContent).join(""), "ABCDABCDABCD");
  assert.ok(text.includes("not AP scores"));
  assert.equal(A.claimProblems(text).length, 0);
  assert.equal(node.find("worksheet-number").length, 14);
  assert.equal(node.find("worksheet-columns").length, 2);
});

test("paired key figures retain the given drawing and completed answer with their captions", () => {
  const doc = F.unitTest("calculus-ab", 1);
  doc.figures = [
    { id: "ab-u1-f1", alt: "Given axes", caption: "Blank graph", svg: F.FIGURE_SVG },
    { id: "ab-u1-f2", alt: "Completed curve", caption: "Answer graph", svg: F.FIGURE_SVG },
  ];
  const part = doc.sections.find(section => section.kind === "fr").parts[0].items[0].parts[0];
  part.figureIds = ["ab-u1-f1"]; part.answerFigureIds = ["ab-u1-f2"];
  const node = R.key(A.keyCopy(doc));
  const group = node.find("ap-key-figures")[0];
  assert.deepEqual(group.find("lm-figure").map(figure => figure.attributes["aria-label"]), ["Given axes", "Completed curve"]);
  assert.match(group.textContent, /Blank graph/);
  assert.match(group.textContent, /Answer graph/);
  const student = R.booklet(A.studentCopy(doc));
  assert.equal(student.find("lm-figure").some(figure => figure.attributes["aria-label"] === "Completed curve"), false);
  assert.equal(student.textContent.includes("Answer graph"), false);
});

test("ap.html loads its scripts in order and names every element its scripts use", () => {
  const html = fs.readFileSync(path.join(__dirname, "../src/ap.html"), "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(scripts, ["content/ap-plan.js", "content/ap.js", "content/weekly-index.js", "lib/high-school.js", "lib/weekly.js", "lib/assessment.js", "lib/assessment-adapters.js", "lib/ap-assessment.js", "app/render.js", "app/ap-render.js", "app/ap.js"]);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ids).size, ids.length);
  const app = fs.readFileSync(path.join(__dirname, "../src/app/ap.js"), "utf8");
  for (const [, id] of app.matchAll(/document\.getElementById\("([^"]+)"\)/g)) assert.ok(ids.includes(id) || /\.id = "/.test(app) && ["apHeading"].includes(id), id);
  assert.ok(html.includes(A.DISCLAIMER));
  assert.ok(html.includes('href="styles/math.css"'));
  assert.ok(html.includes('href="styles/print.css"'));
  assert.ok(html.includes('href="styles/worksheet-print.css"'));
  assert.ok(html.includes("<!-- liminal:reading-font-license -->"));
});


test("reference notes remain inside the final column flow with their complete relations", () => {
  const ref = F.reference("physics-c-mechanics");
  const node = R.referenceSheet(ref, { note: "Use this reference while learning." });
  const flow = node.find("ap-reference-body")[0];
  assert.equal(flow.find("ap-reference-table").length, ref.groups.length);
  assert.equal(flow.find("ap-reference-notes").length, 1);
  assert.equal(flow.find("ap-reference-note")[0].textContent, "Use this reference while learning.");
});

test("a guide shows checks with closed hint and answer panels and prints every answer at the end", () => {
  const doc = F.guide("review-u1");
  doc.figures[0].svg = F.FIGURE_SVG;
  const node = R.guide(doc, { context: "Course for AP® Calculus BC", href: ref => ref === "week:1" ? "weeks.html#ap/calculus-bc/1" : "" });
  assert.equal(node.dataset.copy, "guide");
  assert.match(node.textContent, /Unit review/);
  assert.match(node.textContent, /4 checks/);
  const checks = node.find("ap-check");
  assert.equal(checks.length, 4);
  const panels = node.find("ap-check-panel");
  assert.equal(panels.length, 5, "one hint and four answers");
  assert.ok(panels.every(panel => panel.hidden === true), "panels start closed");
  const buttons = node.find("ap-check-toggle");
  assert.deepEqual(buttons.map(b => b.textContent), ["Show a hint", "Show answer", "Show answer", "Show answer", "Show answer"]);
  buttons[1].listeners.click();
  assert.equal(buttons[1].attributes["aria-expanded"], "true");
  assert.equal(buttons[1].textContent, "Hide answer");
  assert.equal(panels[1].hidden, false);
  const key = node.find("ap-check-key");
  assert.equal(key.length, 1);
  assert.equal(key[0].find("ap-check-label").length, 4);
  for (const shown of ["Know this", "Fixture rule", "Conditions", "Trap", "Fix", "Write it like this", "Fixture model sentence", "Example", "Fixture table"]) assert.ok(node.textContent.includes(shown), shown);
  const links = node.find("ap-guide-links")[0];
  assert.equal(links.childNodes[0].childNodes[0].tagName, "a", "a resolvable ref is a link");
  assert.equal(links.childNodes[1].childNodes[0].tagName, "span", "an unavailable ref stays text");
  assert.equal(node.find("lm-figure").length, 2, "figure block and example figure");
  assert.equal(A.claimProblems(node.textContent).length, 0);
});

test("tallySheet derives section weights from course.exam and omits two-section copy on single-section sets", () => {
  const course = id => F.plan.courses.find(c => c.id === id);
  const expectations = [
    ["precalculus", /Section I is 62\.5% and Section II is 37\.5% of the exam score/],
    ["computer-science-a", /Section I is 55% and Section II is 45% of the exam score/],
    ["environmental-science", /Section I is 60% and Section II is 40% of the exam score/],
    ["computer-science-principles", /Section I is 70% and Section II is 30% of the exam score/],
  ];
  for (const [id, pattern] of expectations) {
    const key = R.key(A.keyCopy(F.unitTest(id)), { course: course(id) });
    assert.match(key.textContent, pattern, id);
    assert.equal(A.claimProblems(key.textContent).length, 0, id + " claims");
  }
  const mixedKey = R.key(A.keyCopy(F.mixedSet(1, "precalculus")), { course: course("precalculus") });
  assert.doesNotMatch(mixedKey.textContent, /Section I is .* and Section II is/, "1-section mixed set omits two-section weighting note");
  const frKey = R.key(A.keyCopy(F.frSet("fr-polar", "calculus-bc")), { course: course("calculus-bc") });
  assert.doesNotMatch(frKey.textContent, /Section I is .* and Section II is/, "1-section FR set omits two-section weighting note");
});

test("multi-select MC, shared stimuli, compact MC key grid, and flexible reference tables render cleanly", () => {
  // Multi-select (CSP) student booklet & key.
  const csp = F.unitTest("computer-science-principles", 1);
  const studentCsp = R.booklet(A.studentCopy(csp));
  assert.equal(studentCsp.find("ap-select-note").length, 2, "two select-two prompt notes");
  assert.match(studentCsp.textContent, /Select two answers\./);
  assert.match(studentCsp.textContent, /two letters where marked \(select 2\)/i);
  const keyCsp = R.key(A.keyCopy(csp), { course: F.plan.courses.find(c => c.id === "computer-science-principles") });
  assert.ok(keyCsp.find("ap-key-letter").some(n => /^[A-D], [A-D]$/.test(n.textContent)), "key displays 2-letter pair");

  // Compact multi-column key grid when MC > 24 (Environmental Science 80 MC).
  const esKey = R.key(A.keyCopy(F.practiceExam("environmental-science")), { course: F.plan.courses.find(c => c.id === "environmental-science") });
  assert.equal(esKey.find("ap-key-grid").length, 1, "large MC key uses multi-column grid");
  assert.equal(esKey.find("ap-key-letter").length, 80);

  // Shared stimuli above contiguous MC items.
  const bio = F.unitTest("biology", 1);
  bio.figures.push({ id: "bio-u1-f2", alt: "Stimulus diagram", svg: F.FIGURE_SVG });
  bio.stimuli = [{ id: "s1", title: "Enzyme experiment", text: "Rate measured across pH 4–9.", figureIds: ["bio-u1-f2"] }];
  bio.sections[0].parts[0].items[0].stimulusId = "s1";
  bio.sections[0].parts[0].items[1].stimulusId = "s1";
  const bioStudent = R.booklet(A.studentCopy(bio));
  const stims = bioStudent.find("ap-stimulus");
  assert.equal(stims.length, 1, "one stimulus block for contiguous items 1–2");
  assert.match(stims[0].textContent, /Questions 1–2 refer to the following information\./);
  assert.match(stims[0].textContent, /Enzyme experiment/);
  assert.equal(stims[0].find("lm-figure").length, 1, "stimulus figure renders inside stimulus");

  // Flexible reference table (columns/rows with data-label) + wide grid + reference figures.
  const chemRef = F.reference("chemistry", {
    figures: [{ id: "ch-ref-f1", alt: "Periodic table", svg: F.FIGURE_SVG }],
    groups: [
      { id: "consts", title: "Constants", columns: ["Symbol", "Value", "Units"], rows: [["R", "8.314", "J/(mol·K)"]], figureIds: ["ch-ref-f1"] },
      { id: "table", title: "Distribution", columns: ["z", ".00", ".01", ".02", ".03"], rows: [["0.0", "0.5000", "0.5040", "0.5080", "0.5120"]] },
    ],
  });
  const refNode = R.referenceSheet(chemRef);
  assert.equal(refNode.find("ap-reference-figure").length, 1, "reference figure renders");
  assert.equal(refNode.find("ap-reference-grid").length, 1, "wide >3 column table gets ap-reference-grid class");
  const cellsWithLabels = [];
  (function walk(n) {
    if (n.attributes && n.attributes["data-label"]) cellsWithLabels.push(n.attributes["data-label"]);
    if (n.childNodes) n.childNodes.forEach(walk);
  })(refNode);
  assert.ok(cellsWithLabels.includes("Value") && cellsWithLabels.includes("Units"), "table cells carry data-label attributes");
});

test("5-choice MC, four-function badge, FR-level stimuli, multi-part History titles, and course notices render cleanly", () => {
  const course = id => F.plan.courses.find(c => c.id === id);

  // 5-choice MC (Macroeconomics) student booklet & key with four-function calculator.
  const mac = F.unitTest("macroeconomics", 1);
  const macStudent = R.booklet(A.studentCopy(mac), { context: course("macroeconomics").title, course: course("macroeconomics") });
  assert.match(macStudent.textContent, /Four-function calculator/);
  assert.equal(macStudent.find("ap-letter").slice(0, 5).map(n => n.textContent).join(""), "ABCDE");
  assert.equal(macStudent.find("ap-bubbles-5").length, 1, "5-choice bubble grid carries ap-bubbles-5 class");
  assert.equal(macStudent.find("ap-bubble").length, 15 * 5);
  const macKey = R.key(A.keyCopy(mac), { context: course("macroeconomics").title, course: course("macroeconomics") });
  assert.ok(macKey.textContent.includes("Placeholder note for choice E"), "key renders choice E distractor note");
  assert.equal(A.claimProblems(macKey.textContent).length, 0);

  // Multi-part History practice exam with FR-level DBQ stimulus packet and essay-self-scored notice.
  const ush = F.practiceExam("us-history");
  ush.stimuli = [{ id: "ush-pe-s1", title: "Document packet (Documents 1–7)", text: "Document 1: Primary excerpt." }];
  ush.sections[1].parts[1].items[0].stimulusId = "ush-pe-s1";
  const ushStudent = R.booklet(A.studentCopy(ush), { context: course("us-history").title, course: course("us-history") });
  assert.match(ushStudent.textContent, /Part A: Short Answer/);
  assert.match(ushStudent.textContent, /Part B: Document-Based & Long Essay/);
  assert.equal(ushStudent.find("ap-stimulus-fr").length, 1, "FR stimulus uses ap-stimulus-fr");
  assert.match(ushStudent.find("ap-stimulus-fr")[0].textContent, /Document packet \(Documents 1–7\)/);
  assert.equal(ushStudent.find("ap-assessment-note").length, 1, "essay-self-scored labNote renders in student header");
  assert.match(ushStudent.find("ap-assessment-note")[0].textContent, /self- or teacher-guided practice/);
  const ushKey = R.key(A.keyCopy(ush), { context: course("us-history").title, course: course("us-history") });
  assert.equal(ushKey.find("ap-assessment-note").length, 1, "essay-self-scored labNote renders in key header");
  assert.equal(ushKey.find("ap-stimulus-key").length, 1, "FR stimulus renders in key view");
  assert.match(ushKey.find("ap-stimulus-key")[0].textContent, /Stimulus for Question 4/);
  assert.match(ushKey.find("ap-stimulus-key")[0].textContent, /Document packet \(Documents 1–7\)/);
  assert.equal(A.claimProblems(ushStudent.textContent).length, 0);
  assert.equal(A.claimProblems(ushKey.textContent).length, 0);

  // Business with Personal Finance performance-task notice renders in assessment header.
  const bpf = F.unitTest("business-personal-finance", 1);
  const bpfStudent = R.booklet(A.studentCopy(bpf), { context: course("business-personal-finance").title, course: course("business-personal-finance") });
  assert.match(bpfStudent.find("ap-assessment-note")[0].textContent, /Business Canvas/);
  assert.equal(A.claimProblems(bpfStudent.textContent).length, 0);
});
