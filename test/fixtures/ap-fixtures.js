"use strict";
// Synthetic AP assessment fixtures. Placeholder wording only: no course
// content, no College Board material. Shapes follow content/ap.json's
// blueprints so the validator, projections and pages can be exercised.
const fs = require("node:fs");
const path = require("node:path");
const A = require("../../src/lib/ap-assessment");
const ROOT = path.resolve(__dirname, "../..");
const plan = JSON.parse(fs.readFileSync(path.join(ROOT, "content/ap.json"), "utf8"));

const FIGURE_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><line x1="10" y1="70" x2="110" y2="70" stroke="currentColor" stroke-width="1.5"/><line x1="10" y1="70" x2="10" y2="10" stroke="currentColor" stroke-width="1.5"/><polyline points="10,60 40,40 70,45 110,15" fill="none" stroke="currentColor" stroke-width="2"/><text x="112" y="74" font-size="9" fill="currentColor">t</text></svg>';
const MULTI_PAIRS = [["A", "B"], ["C", "D"], ["A", "C"], ["B", "D"], ["A", "D"], ["B", "C"]];

function course(courseId) { return plan.courses.find(c => c.id === courseId); }
function firstUnitNumber(courseId) { return course(courseId).units.find(u => u.unit !== null).unit; }
function assessedUnitNumbers(courseId) { return A.assessedUnits(course(courseId)).map(u => u.unit); }
function topicsOf(courseId, unit) {
  return A.topicsForUnit(plan, courseId, Number(unit)).map(s => s.id);
}
function splitPoints(points) {
  if (points === 9) return [3, 3, 3];
  if (points === 10) return [4, 3, 3];
  if (points === 12) return [4, 4, 4];
  if (points === 8) return [3, 3, 2];
  if (points === 7) return [3, 2, 2];
  if (points === 6) return [2, 2, 2];
  if (points === 5) return [3, 2];
  if (points === 4) return [2, 2];
  if (points === 3) return [1, 1, 1];
  return [points];
}
function mc(courseId, segment, number, topic, extra = {}) {
  const c = course(courseId);
  const unit = c && c.group === "physics" ? " m/s" : "";
  const id = A.ITEM_PREFIX[courseId] + "-" + segment + "-mc" + String(number).padStart(2, "0");
  const letters = A.lettersFor(courseId);
  const choices = letters.map((l, i) => `${number + i * 10}.${i}${unit}`);
  if (extra.select === 2) {
    const pair = extra.key || MULTI_PAIRS[(number - 1) % MULTI_PAIRS.length];
    return { id,
      prompt: `Fixture multi-select question ${A.ITEM_PREFIX[courseId]}-${segment}-${number}. Select two choices that satisfy the placeholder condition ${number}.`,
      choices, select: 2, key: pair.slice(),
      rationale: `Fixture rationale ${number}: choices ${pair[0]} and ${pair[1]} are keyed.`,
      distractorNotes: Object.fromEntries(letters.filter(l => !pair.includes(l)).map(l => [l, `Placeholder note for choice ${l}.`])),
      topics: [topic], ...extra, select: 2, key: pair.slice() };
  }
  const letter = extra.key || letters[(number - 1) % letters.length];
  return { id,
    prompt: `Fixture question ${A.ITEM_PREFIX[courseId]}-${segment}-${number}. For the placeholder function f(x) = x^2 − ${number}, which value is marked as the fixture answer?`,
    choices, key: letter,
    rationale: `Fixture rationale ${number}: the keyed placeholder is choice ${letter}.`,
    distractorNotes: Object.fromEntries(letters.filter(l => l !== letter).map(l => [l, `Placeholder note for choice ${l}.`])),
    topics: [topic], ...extra };
}
function fr(courseId, segment, number, topic, points, extra = {}) {
  const c = course(courseId);
  const sizes = splitPoints(points);
  const labDisclaimer = extra.type === "EDA" && c && c.investigationMode === "lab-science"
    ? " Note: Paper investigations do not replace hands-on lab work." : "";
  return { id: A.ITEM_PREFIX[courseId] + "-" + segment + "-fr" + number,
    prompt: `Fixture free-response stimulus ${A.ITEM_PREFIX[courseId]}-${segment}-${number}. A placeholder quantity Q(t) = 3t + ${number} is given for 0 ≤ t ≤ 4.${labDisclaimer}`,
    topics: [topic], ...extra,
    parts: sizes.map((size, i) => ({ label: String.fromCharCode(97 + i), prompt: `Placeholder task ${String.fromCharCode(97 + i)} for stimulus ${number}.`, points: size,
      rubric: Array.from({ length: size }, (_, k) => ({ points: 1, criterion: `Fixture criterion ${k + 1} for part ${String.fromCharCode(97 + i)}.` })),
      answer: `Fixture answer ${String.fromCharCode(97 + i)}${number}.`, steps: ["Fixture step one.", "Fixture step two."] })) };
}

function unitTest(courseId, unit = firstUnitNumber(courseId), options = {}) {
  const c = course(courseId);
  const bp = c.blueprints.unitTest;
  const segment = "u" + unit;
  const topics = topicsOf(courseId, unit);
  const pick = n => topics[(n - 1) % topics.length];
  const mcSpec = bp.sections[0];
  const frSpec = bp.sections[1];
  const mcCount = mcSpec.parts.reduce((sum, p) => sum + p.questions, 0);
  const frCount = frSpec.parts.reduce((sum, p) => sum + p.questions, 0);
  const multiCount = bp.multiSelectCount || 0;
  const items = Array.from({ length: mcCount }, (_, i) => {
    const extra = i >= mcCount - multiCount ? { select: 2 } : {};
    return mc(courseId, segment, i + 1, pick(i + 1), extra);
  });
  const figureId = A.ITEM_PREFIX[courseId] + "-" + segment + "-f1";
  items[1].figureIds = [figureId];
  let frs;
  const typed = bp.frTypes || (c.frTypes ? Object.fromEntries(Object.entries(c.frTypes).map(([k, v]) => [k, v.points])) : null);
  if (typed && !Number.isInteger(bp.frPoints)) {
    let types = options.types;
    if (!types) {
      if (bp.frTypeCounts) types = Object.entries(bp.frTypeCounts).flatMap(([t, n]) => Array(n).fill(t));
      else if (c.group === "physics" && frCount === 2) types = ["MR", "QQT"];
      else types = Object.keys(typed).slice(0, frCount);
    }
    frs = types.map((type, i) => fr(courseId, segment, i + 1, pick(i + 4), typed[type], { type }));
  } else {
    frs = Array.from({ length: frCount }, (_, i) => fr(courseId, segment, i + 1, pick(i + 2), bp.frPoints, i === 0 ? { context: true } : {}));
  }
  const sections = [];
  if (A.isCalculus(courseId)) {
    sections.push(
      { id: "I", title: "Multiple choice", kind: "mc", parts: [
        { id: "A", minutes: 16, calculator: "none", directions: "Fixture directions: no calculator.", items: items.slice(0, 8) },
        { id: "B", minutes: 10, calculator: "graphing", directions: "Fixture directions: graphing calculator.", items: items.slice(8) }] },
      { id: "II", title: "Free response", kind: "fr", parts: [
        { id: "A", minutes: 15, calculator: "graphing", directions: "Fixture directions: show your work.", items: [frs[0]] },
        { id: "B", minutes: 15, calculator: "none", directions: "Fixture directions: no calculator.", items: [frs[1]] }] },
    );
  } else {
    const targetMinutes = Math.max(bp.minutes[0], Math.min(60, bp.minutes[1]));
    const totalParts = mcSpec.parts.length + frSpec.parts.length;
    const baseMin = Math.floor(targetMinutes / totalParts);
    let rem = targetMinutes - baseMin * totalParts;
    let mcOff = 0, frOff = 0;
    sections.push(
      { id: "I", title: "Multiple choice", kind: "mc", parts: mcSpec.parts.map(p => {
        const partItems = items.slice(mcOff, mcOff + p.questions); mcOff += p.questions;
        const mins = baseMin + (rem > 0 ? (rem--, 1) : 0);
        return { id: p.id, minutes: mins, calculator: p.calculator, directions: "Fixture directions.", items: partItems };
      }) },
      { id: "II", title: "Free response", kind: "fr", parts: frSpec.parts.map(p => {
        const partItems = frs.slice(frOff, frOff + p.questions); frOff += p.questions;
        const mins = baseMin + (rem > 0 ? (rem--, 1) : 0);
        return { id: p.id, minutes: mins, calculator: p.calculator, directions: "Fixture directions.", items: partItems };
      }) },
    );
  }
  const unitTitle = c.units.find(u => u.id === segment).title;
  return { format: A.FORMAT, version: 1, courseId, id: "unit-" + unit, kind: "unit-test", unitId: segment,
    title: "Unit " + unit + " test: " + unitTitle, author: "test-fixture",
    directions: "Fixture test directions. Answer every question.",
    figures: [{ id: figureId, alt: "A placeholder line graph with four points.", notToScale: true }], sections };
}

function practiceExam(courseId) {
  const c = course(courseId);
  const bp = c.blueprints.practiceExam;
  const mcs = [];
  Object.entries(bp.mcByUnit).forEach(([unit, count]) => {
    const topics = topicsOf(courseId, unit);
    for (let i = 0; i < count; i++) mcs.push(topics[i % topics.length]);
  });
  const multiCount = bp.multiSelectCount || 0;
  const items = mcs.map((topic, i) => {
    const extra = i >= mcs.length - multiCount ? { select: 2 } : {};
    return mc(courseId, "pe", i + 1, topic, extra);
  });
  const units = assessedUnitNumbers(courseId);
  const topicFor = idx => topicsOf(courseId, units[idx % units.length])[0];
  const frCount = c.exam.sections[1].parts.reduce((s, p) => s + p.questions, 0);
  const typed = bp.frTypes || (c.frTypes ? Object.fromEntries(Object.entries(c.frTypes).map(([k, v]) => [k, v.points])) : null);
  let frs;
  const partTyped = c.exam.sections[1].parts.every(p => p.frTypeCounts && typeof p.frTypeCounts === "object");
  if (typed && !Number.isInteger(bp.frPoints)) {
    const types = partTyped
      ? c.exam.sections[1].parts.flatMap(p => Object.entries(p.frTypeCounts).flatMap(([t, n]) => Array(n).fill(t)))
      : bp.frTypeCounts
        ? Object.entries(bp.frTypeCounts).flatMap(([t, n]) => Array(n).fill(t))
        : Object.keys(typed);
    frs = types.map((type, i) => fr(courseId, "pe", i + 1, topicFor(i + 1), typed[type], { type }));
  } else {
    const minCtx = bp.minContextFr || 2;
    frs = Array.from({ length: frCount }, (_, i) => fr(courseId, "pe", i + 1, topicFor(i + 2), bp.frPoints, i < minCtx ? { context: true } : {}));
  }
  let mcOff = 0, frOff = 0;
  const sections = [
    { id: "I", title: "Multiple choice", kind: "mc", parts: c.exam.sections[0].parts.map(p => {
      const partItems = items.slice(mcOff, mcOff + p.questions); mcOff += p.questions;
      return { id: p.id, ...(p.title ? { title: p.title } : {}), minutes: p.minutes, calculator: p.calculator, directions: "Fixture directions.", items: partItems };
    }) },
    { id: "II", title: "Free response", kind: "fr", parts: c.exam.sections[1].parts.map(p => {
      const partItems = frs.slice(frOff, frOff + p.questions); frOff += p.questions;
      return { id: p.id, ...(p.title ? { title: p.title } : {}), minutes: p.minutes, calculator: p.calculator, directions: "Fixture directions.", items: partItems };
    }) },
  ];
  return { format: A.FORMAT, version: 1, courseId, id: "practice-exam", kind: "practice-exam", title: "Practice exam (fixture)", author: "test-fixture",
    directions: "Fixture exam directions.", sections };
}

// A mixed set: defaults to calculus-bc, or builds from any course's mixedSet blueprint.
function mixedSet(n = 1, courseId = "calculus-bc") {
  const c = course(courseId);
  const bp = c.blueprints.mixedSet;
  const id = "mixed-" + n;
  const units = assessedUnitNumbers(courseId);
  const total = bp.parts.reduce((s, p) => s + p.questions, 0);
  const multiCount = bp.multiSelectCount || 0;
  const items = Array.from({ length: total }, (_, i) => {
    const extra = i >= total - multiCount ? { select: 2 } : {};
    return mc(courseId, id, i + 1, topicsOf(courseId, units[i % units.length])[0], extra);
  });
  let off = 0;
  return { format: A.FORMAT, version: 1, courseId, id, kind: "mixed-set", title: "Mixed set " + n + " (fixture)", author: "test-fixture",
    directions: "Fixture mixed-set directions.", sections: [{ id: "I", title: "Multiple choice", kind: "mc", parts: bp.parts.map(p => {
      const partItems = items.slice(off, off + p.questions); off += p.questions;
      return { id: p.id, minutes: p.minutes, calculator: p.calculator, directions: "Fixture directions.", items: partItems };
    }) }] };
}

// A free-response set: defaults to calculus-bc fr-polar, or builds for any course.
function frSet(id = "fr-polar", courseId = "calculus-bc", options = {}) {
  const c = course(courseId);
  const rule = c.blueprints.frSet;
  if (courseId === "calculus-bc" && !options.types) {
    const frs = [1, 2, 3].map(n => fr("calculus-bc", id, n, topicsOf("calculus-bc", 9)[n - 1], 9, n === 1 ? { context: true } : {}));
    return { format: A.FORMAT, version: 1, courseId: "calculus-bc", id, kind: "fr-set", title: "Free-response set (fixture)", author: "test-fixture",
      directions: "Fixture set directions.", sections: [{ id: "II", title: "Free response", kind: "fr", parts: [
        { id: "A", minutes: 30, calculator: "graphing", directions: "Fixture directions.", items: frs.slice(0, 2) },
        { id: "B", minutes: 15, calculator: "none", directions: "Fixture directions.", items: frs.slice(2) }] }] };
  }
  const units = assessedUnitNumbers(courseId);
  const typed = rule.frTypes || (c.frTypes ? Object.fromEntries(Object.entries(c.frTypes).map(([k, v]) => [k, v.points])) : null);
  const minsMap = rule.minutesByType || (c.frTypes ? Object.fromEntries(Object.entries(c.frTypes).map(([k, v]) => [k, v.minutes])) : null);
  const count = options.count || rule.questions[0];
  const types = options.types || (typed ? Array(count).fill(Object.keys(typed)[0]) : null);
  const frs = Array.from({ length: types ? types.length : count }, (_, i) => {
    const topic = topicsOf(courseId, units[i % units.length])[0];
    return types
      ? fr(courseId, id, i + 1, topic, typed[types[i]], { type: types[i] })
      : fr(courseId, id, i + 1, topic, rule.frPoints, i === 0 ? { context: true } : {});
  });
  const totalMinutes = frs.reduce((sum, item) => sum + (minsMap ? minsMap[item.type] : rule.minutesPerQuestion), 0);
  const calc = options.calculator || A.frPartOrder(c)[0];
  return { format: A.FORMAT, version: 1, courseId, id, kind: "fr-set", title: "Free-response set (fixture)", author: "test-fixture",
    directions: "Fixture set directions.", sections: [{ id: "II", title: "Free response", kind: "fr", parts: [
      { id: "A", minutes: totalMinutes, calculator: calc, directions: "Fixture directions.", items: frs }] }] };
}

// A physics free-response set: four questions of one type at that type's pace.
function physicsFrSet(courseId = "physics-1", id = "fr-experimental-design", type = "EDA") {
  const c = course(courseId);
  const rule = c.blueprints.frSet;
  const units = assessedUnitNumbers(courseId);
  const frs = [0, 1, 2, 3].map(i => fr(courseId, id, i + 1, topicsOf(courseId, units[i % units.length])[0], rule.frTypes[type], { type }));
  return { format: A.FORMAT, version: 1, courseId, id, kind: "fr-set", title: "Free-response set (fixture)", author: "test-fixture",
    directions: "Fixture set directions.", sections: [{ id: "II", title: "Free response", kind: "fr", parts: [
      { id: "A", minutes: 4 * rule.minutesByType[type], calculator: "any", directions: "Fixture directions.", items: frs }] }] };
}

// An exam-prep guide of every block type. Unit reviews open with checks.
function guide(id = "review-u1", courseId = "calculus-bc") {
  const c = course(courseId);
  const unit = /^review-u(\d+)$/.exec(id);
  const firstUnit = firstUnitNumber(courseId);
  const prefix = A.ITEM_PREFIX[courseId] + "-" + id;
  const check = n => ({ type: "check", id: prefix + "-c" + n, prompt: `Fixture check ${n} for ${id}: evaluate the placeholder 2 + ${n}.`, ...(n === 1 ? { hint: "Fixture hint." } : {}),
    answer: String(2 + n), steps: ["Fixture step for check " + n + "."], see: "summary" });
  const linkItems = c.hasWeekly !== false
    ? [{ label: "Week 1", ref: "week:1" }, { label: `Unit ${firstUnit} test`, ref: `test:unit-${firstUnit}` }]
    : [{ label: `Unit ${firstUnit} plan`, ref: `unit:u${firstUnit}` }, { label: `Unit ${firstUnit} test`, ref: `test:unit-${firstUnit}` }];
  return { format: A.GUIDE_FORMAT, version: 1, courseId, id, kind: A.guideKind(c, id), ...(unit ? { unitId: "u" + unit[1] } : {}),
    title: "Guide (fixture) " + id, author: "test-fixture", summary: "Fixture summary for the guide.", minutes: 30,
    figures: [{ id: prefix + "-g1", alt: "A placeholder line graph with four points." }],
    sections: [
      { id: "recall", title: "Recall first", blocks: [{ type: "text", text: "Answer before opening." }, check(1), check(2), check(3), check(4)] },
      { id: "summary", title: "What to know", blocks: [
        { type: "rule", title: "Fixture rule", text: "A placeholder statement.", conditions: ["Fixture condition."] },
        { type: "table", caption: "Fixture table", head: ["Column one", "Column two"], rows: [["a", "b"], ["c", "d"]] },
        { type: "list", items: ["Fixture point one.", "Fixture point two."], ordered: true },
        { type: "trap", text: "Fixture trap.", fix: "Fixture fix." },
        { type: "model", prompt: "Fixture situation.", text: "Fixture model sentence." },
        { type: "example", prompt: `Fixture example for ${id}: evaluate 3 + 4.`, answer: "7", steps: ["Add."], figureIds: [prefix + "-g1"] },
        { type: "figure", id: prefix + "-g1" },
        { type: "links", items: linkItems }] },
    ] };
}

function reference(courseId, options = {}) {
  const base = { format: A.REFERENCE_FORMAT, version: 1, courseId, title: options.title || "Formula reference (fixture)",
    intro: "A placeholder arrangement of relations for testing.", notes: ["Fixture note: symbols are placeholders."],
    groups: options.groups || [{ id: "motion", title: "Placeholder group", rows: [{ relation: "q = r + s", meaning: "Placeholder relation one.", units: "m" }, { relation: "u = v/w", meaning: "Placeholder relation two.", units: "s" }] }] };
  if (options.figures) base.figures = options.figures;
  return base;
}

// Writes a content root (plan, fixtures, figures) for builds and checks.
function writeContent(directory, docs, references = []) {
  fs.mkdirSync(directory, { recursive: true });
  fs.copyFileSync(path.join(ROOT, "content/ap.json"), path.join(directory, "ap.json"));
  for (const doc of docs) {
    const dir = path.join(directory, "ap", doc.format === A.GUIDE_FORMAT ? "guides" : "assessments", doc.courseId);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, doc.id + ".json"), JSON.stringify(doc, null, 2));
    for (const figure of doc.figures || []) {
      const figures = path.join(directory, "ap", "figures", doc.courseId);
      fs.mkdirSync(figures, { recursive: true });
      fs.writeFileSync(path.join(figures, figure.id + ".svg"), FIGURE_SVG);
    }
  }
  for (const ref of references) {
    fs.mkdirSync(path.join(directory, "ap", "references"), { recursive: true });
    fs.writeFileSync(path.join(directory, "ap", "references", ref.courseId + ".json"), JSON.stringify(ref, null, 2));
    for (const figure of ref.figures || []) {
      const figures = path.join(directory, "ap", "figures", ref.courseId);
      fs.mkdirSync(figures, { recursive: true });
      fs.writeFileSync(path.join(figures, figure.id + ".svg"), FIGURE_SVG);
    }
  }
  return directory;
}

module.exports = { plan, FIGURE_SVG, unitTest, practiceExam, mixedSet, frSet, physicsFrSet, guide, reference, writeContent, topicsOf, firstUnitNumber };
