#!/usr/bin/env node
"use strict";

// Validates the AP® course modules: the plan metadata (content/ap.json, with
// each course's optional exam-prep block), unit tests, practice exams, mixed
// sets and free-response sets (content/ap/assessments/<course>/<id>.json,
// format liminal-ap-assessment v1), exam-prep guides
// (content/ap/guides/<course>/<id>.json, format liminal-ap-guide v1), course
// references (content/ap/references/<course>.json), their figures
// (content/ap/figures/<course>/<figureId>.svg), duplicates against the AP
// weekly courses, topic coverage, the claims lint, and the trademark
// disclaimer on pages that use the marks.
//
//   node tools/check-ap.js               # everything that exists must be valid
//   node tools/check-ap.js --complete    # also require every test, exam, reference and full coverage
//   node tools/check-ap.js --course <id> # validate plan plus one course's files and coverage
//   node tools/check-ap.js --content <dir> --pages <dir>   # alternate roots (tests, built dist/)

const fs = require("node:fs");
const path = require("node:path");
const A = require("../src/lib/ap-assessment");
const { checkFigureSvg, FIGURE_ID } = require("./lib/weekly-figures");

const ROOT = path.resolve(__dirname, "..");
const MAX_ASSESSMENT_BYTES = 1024 * 1024;
// Fields each guide block may carry, beyond its type. Anything else fails, so
// a new field cannot reach the page without a decision about how it shows.
const BLOCK_FIELDS = {
  text: ["text"], list: ["items", "ordered"], table: ["caption", "head", "rows"], rule: ["title", "text", "conditions"],
  trap: ["text", "fix"], model: ["prompt", "text"], example: ["prompt", "answer", "steps", "figureIds"],
  check: ["id", "prompt", "hint", "answer", "steps", "figureIds", "see"], figure: ["id"], links: ["items"],
};
const MIN_REVIEW_CHECKS = 4;

// Authoring guard, mirroring tools/build-weekly.js: content is plain text
// (the browser inserts text nodes), with no HTML/SVG markup or LaTeX delimiters,
// while admitting Java generic type arguments such as ArrayList<String>,
// List<Integer>, and Comparable<T>.
const assignedAttribute = String.raw`[a-z_:][a-z0-9_.:-]*\s*=\s*(?:"[^"<>]*"|'[^'<>]*'|[^\s"'=<>\x60]+)`;
const booleanAttribute = "(?:allowfullscreen|async|autofocus|autoplay|checked|controls|default|defer|disabled|formnovalidate|hidden|inert|ismap|itemscope|loop|multiple|muted|nomodule|novalidate|open|playsinline|readonly|required|reversed|selected)";
const htmlTagLower = "(?:a|abbr|address|area|article|aside|audio|b|base|bdi|bdo|blockquote|body|br|button|canvas|caption|circle|cite|clipPath|code|col|colgroup|data|datalist|dd|defs|del|details|dfn|dialog|div|dl|dt|ellipse|em|embed|fieldset|figcaption|figure|footer|foreignObject|form|g|h[1-6]|head|header|hgroup|hr|html|i|iframe|image|img|input|ins|kbd|label|legend|li|line|link|main|map|mark|marker|math|menu|meta|meter|nav|noscript|object|ol|optgroup|option|output|p|param|path|picture|polygon|polyline|pre|progress|q|rect|rp|rt|ruby|s|samp|script|search|section|select|slot|small|source|span|strong|style|sub|summary|sup|svg|table|tbody|td|template|text|textarea|tfoot|th|thead|time|title|tr|track|tspan|u|ul|use|var|video|wbr)";
const htmlTagUpper = "(?:BR|HR|DIV|SPAN|SCRIPT|STYLE|IMG|SVG|IFRAME|OBJECT|EMBED|FORM|INPUT|BUTTON|HTML|HEAD|BODY|TABLE|THEAD|TBODY|TR|TD|TH|UL|OL|LI|PRE|CODE|STRONG|EM|H[1-6]|SECTION|ARTICLE|HEADER|FOOTER|NAV|MAIN|LINK|META|TITLE)";
const MARKUP_PATTERNS = [
  /<!--|<!doctype\b/i,
  /<\/[a-z][a-z0-9:-]*\s*>/i,
  new RegExp(String.raw`<[a-z][a-z0-9:-]*\s+(?:${assignedAttribute}|${booleanAttribute})(?:\s+(?:${assignedAttribute}|${booleanAttribute}))*\s*\/?>`, "i"),
  new RegExp(String.raw`<(?:${htmlTagLower}|${htmlTagUpper})\s*\/?>`),
];
function hasMarkup(value) { return MARKUP_PATTERNS.some(pattern => pattern.test(value)); }

function safeHttps(value) {
  if (typeof value !== "string" || !/^https:\/\/[^/?#]/.test(value) || /[\s\\<>"'\u0000-\u001f\u007f]/.test(value)) return false;
  try { const url = new URL(value); return url.protocol === "https:" && !!url.hostname && !url.username && !url.password; } catch { return false; }
}
function validDate(value) {
  const time = Date.parse(value);
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}
function courseCalculators(course) {
  return course && Array.isArray(course.calculators) && course.calculators.length ? course.calculators : [];
}
function own(obj, key) { return !!obj && Object.prototype.hasOwnProperty.call(obj, key); }

function collector() {
  const problems = [];
  const fail = (where, message) => problems.push(where + ": " + message);
  const check = (condition, where, message) => { if (!condition) fail(where, message); return !!condition; };
  const text = (value, where) => check(typeof value === "string" && value.trim().length > 0, where, "missing text");
  const list = (value, minimum, where) => check(Array.isArray(value) && value.length >= minimum && value.every(v => typeof v === "string" && v.trim()), where, `needs at least ${minimum} text entries`);
  const unique = (values, where) => check(new Set(values).size === values.length, where, "duplicate IDs");
  const records = (value, where) => check(Array.isArray(value) && value.every(v => v && typeof v === "object" && !Array.isArray(v)), where, "needs a list of objects");
  function plain(value, where) {
    for (const { where: at, text: string } of A.strings(value, where)) {
      if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(string) || hasMarkup(string)) fail(at, "non-plain text (markup or control characters)");
      if (/\\[()[\]]|\$\$/.test(string)) fail(at, "LaTeX delimiters");
      if (/<[^>]*placeholder[^>]*>|\b(?:TODO|TBD|FIXME)\b/i.test(string)) fail(at, "unresolved placeholder text");
    }
  }
  function claims(value, where) {
    for (const { where: at, text: string } of A.strings(value, where)) {
      for (const found of A.claimProblems(string)) fail(at, `banned claim (${found.claim}): "${found.sentence.slice(0, 120)}"`);
    }
  }
  return { problems, fail, check, text, list, unique, records, plain, claims };
}

function readJson(file, c) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch (error) { c.fail(path.relative(ROOT, file), "unreadable JSON (" + error.message + ")"); return null; }
}

// content/ap.json: the plan contract shared with the weekly build's named-track
// plans (units, standards, sources), plus AP metadata, schedule, exam and blueprints.
function planShape(plan, c) {
  const before = c.problems.length;
  for (const key of ["sources", "standards", "courses"]) if (!c.records(plan[key], "ap." + key)) return false;
  plan.standards.forEach((standard, i) => c.text(standard.id, "ap.standards[" + i + "].id"));
  plan.courses.forEach((course, n) => {
    const where = "ap.courses[" + n + "]";
    if (course.prerequisiteLinks !== undefined) c.records(course.prerequisiteLinks, where + ".prerequisiteLinks");
    if (c.records(course.units, where + ".units")) course.units.forEach((unit, i) => {
      c.list(unit.standards, 1, where + ".units[" + i + "].standards");
      c.check(Number.isInteger(unit.weeks) && unit.weeks > 0 && unit.weeks <= 36, where + ".units[" + i + "].weeks", "needs a whole week count from 1 to 36");
    });
    if (c.records(course.schedule, where + ".schedule")) course.schedule.forEach((entry, i) => c.list(entry.standards, 1, where + ".schedule[" + i + "].standards"));
    const exam = course.exam;
    if (!c.check(exam && typeof exam === "object" && !Array.isArray(exam), where + ".exam", "needs exam facts")) return;
    if (c.records(exam.sections, where + ".exam.sections")) exam.sections.forEach((section, i) => c.records(section.parts, where + ".exam.sections[" + i + "].parts"));
    const blueprints = course.blueprints;
    if (!c.check(blueprints && typeof blueprints === "object", where + ".blueprints", "needs assessment blueprints")) return;
    for (const kind of ["unitTest", "practiceExam"]) c.check(blueprints[kind] && typeof blueprints[kind] === "object" && !Array.isArray(blueprints[kind]), where + ".blueprints." + kind, "needs a blueprint");
    if (blueprints.unitTest && c.records(blueprints.unitTest.sections, where + ".blueprints.unitTest.sections")) {
      blueprints.unitTest.sections.forEach((section, i) => c.records(section.parts, where + ".blueprints.unitTest.sections[" + i + "].parts"));
    }
    const prep = course.prep;
    if (prep === undefined) return;
    if (!c.check(prep && typeof prep === "object" && !Array.isArray(prep), where + ".prep", "must be an object")) return;
    c.records(prep.exams, where + ".prep.exams");
    for (const key of ["mixed", "strategy", "reviews", "workshop"]) c.list(prep[key], 1, where + ".prep." + key);
    if (c.records(prep.plans, where + ".prep.plans")) prep.plans.forEach((entry, i) => {
      if (c.records(entry.sessions, where + ".prep.plans[" + i + "].sessions")) entry.sessions.forEach((session, j) => c.records(session.tasks, where + ".prep.plans[" + i + "].sessions[" + j + "].tasks"));
    });
  });
  return c.problems.length === before;
}

function validatePlan(plan, c) {
  if (!c.check(plan && plan.version === 1 && plan.track && plan.track.id === "ap", "content/ap.json", "needs version 1 and track ap")) return;
  if (!planShape(plan, c)) return;
  c.plain(plan, "ap");
  c.claims(plan, "ap");
  for (const key of ["title", "description", "scopeNote"]) c.text(plan.track[key], "ap.track." + key);
  c.check(plan.notice === A.DISCLAIMER, "ap.notice", "must be the exact trademark disclaimer");
  if (plan.checked !== undefined) c.check(validDate(plan.checked), "ap.checked", "needs a date (YYYY-MM-DD)");
  c.check(Array.isArray(plan.sources) && Array.isArray(plan.standards) && Array.isArray(plan.courses), "ap", "needs sources, standards and courses");
  if (!Array.isArray(plan.sources) || !Array.isArray(plan.standards) || !Array.isArray(plan.courses)) return;
  c.unique(plan.sources.map(s => s.id), "ap.sources");
  c.unique(plan.standards.map(s => s.id), "ap.standards");
  for (const source of plan.sources) {
    for (const key of ["id", "title", "publisher", "edition", "note"]) c.text(source[key], "source " + source.id + "." + key);
    c.check(safeHttps(source.url), "source " + source.id, "needs an https URL");
    c.check(validDate(source.accessed), "source " + source.id, "needs an accessed date (YYYY-MM-DD)");
  }
  c.check(JSON.stringify(plan.courses.map(course => course.id)) === JSON.stringify(A.COURSES), "ap.courses", "must be " + A.COURSES.join(", ") + " in order");
  const courseByPrefix = new Map(plan.courses.map(course => [A.TOPIC_PREFIX[course.id], course]).filter(([p]) => p));
  const usedSources = new Set();
  for (const standard of plan.standards) {
    for (const key of ["id", "label", "locator", "gradeBand"]) c.text(standard[key], "reference " + standard.id + "." + key);
    const src = plan.sources.find(s => s.id === standard.sourceId);
    c.check(!!src, "reference " + standard.id, "unresolved source");
    if (src) usedSources.add(src.id);
    c.check(["content", "editorial-objective"].includes(standard.kind), "reference " + standard.id, "kind must be content or editorial-objective");
    const prefix = String(standard.id || "").split(".")[0];
    const owner = courseByPrefix.get(prefix);
    if (!c.check(!!owner, "reference " + standard.id, "unknown course prefix " + prefix)) continue;
    const style = owner.topicStyle || A.COURSE_TOPIC_STYLE[owner.id];
    if (style === "editorial") {
      c.check(standard.kind === "editorial-objective", "reference " + standard.id, prefix + " references are editorial objectives, not numbered CED topics");
      const editorialNonUnit = new RegExp("^" + prefix + "\\.[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*$").test(standard.id);
      c.check(A.isAssessmentTopic(standard, owner.id, owner) || editorialNonUnit, "reference " + standard.id, prefix + " objectives use " + prefix + ".<unit>.<DESCRIPTIVE_UPPERCASE_SLUG>");
      if (A.isAssessmentTopic(standard, owner.id, owner)) {
        c.check(src && /^https:\/\/(?:apcentral|apstudents)\.collegeboard\.org\/courses\/ap-[a-z0-9-]+\/?(?:#.*)?$/.test(src.url),
          "reference " + standard.id, prefix + " objectives cite the official HTML course unit overview");
      }
    } else if (standard.kind === "content") {
      c.check(A.isAssessmentTopic(standard, owner.id, owner), "reference " + standard.id, "content references look like " + prefix + ".1.2");
    }
  }
  const covered = new Set();
  for (const course of plan.courses) {
    const where = "ap." + course.id;
    if (!A.COURSES.includes(course.id)) continue;
    const prefix = A.TOPIC_PREFIX[course.id];
    for (const key of ["title", "shortTitle", "examName", "summary", "scopeNote", "nextStep", "referenceNote", "calculatorNote"]) c.text(course[key], where + "." + key);
    c.check(A.GROUP_IDS.includes(course.group) && course.group === A.COURSE_GROUP[course.id], where + ".group", "must be " + A.COURSE_GROUP[course.id]);
    c.check(course.topicPrefix === prefix, where + ".topicPrefix", "must be " + prefix);
    c.check(course.itemPrefix === A.ITEM_PREFIX[course.id], where + ".itemPrefix", "must be " + A.ITEM_PREFIX[course.id]);
    c.check(["ced", "editorial"].includes(course.topicStyle), where + ".topicStyle", "must be ced or editorial");
    c.check(typeof course.hasWeekly === "boolean", where + ".hasWeekly", "must be a boolean");
    const calcs = courseCalculators(course);
    c.check(calcs.length > 0 && calcs.every(p => own(A.CALCULATOR, p)), where + ".calculators", "needs valid calculator policies");
    if (course.choiceCount !== undefined) {
      c.check((course.choiceCount === 4 || course.choiceCount === 5) && course.choiceCount === A.choiceCountFor(course.id),
        where + ".choiceCount", "must be " + A.choiceCountFor(course.id));
    }
    c.check(course.investigationMode === null || ["lab-science", "performance-task", "essay-self-scored"].includes(course.investigationMode),
      where + ".investigationMode", "must be null, lab-science, performance-task, or essay-self-scored");
    if (c.list(course.sourceIds, 1, where + ".sourceIds")) {
      c.unique(course.sourceIds, where + ".sourceIds");
      course.sourceIds.forEach(id => {
        c.check(plan.sources.some(s => s.id === id), where + ".sourceIds", "unresolved source " + id);
        usedSources.add(id);
      });
    }
    if (course.frTypes !== undefined) {
      if (c.check(course.frTypes && typeof course.frTypes === "object" && !Array.isArray(course.frTypes) && Object.keys(course.frTypes).length > 0, where + ".frTypes", "needs a map of free-response types")) {
        Object.entries(course.frTypes).forEach(([code, meta]) => {
          const at = where + ".frTypes." + code;
          c.check(meta && typeof meta === "object" && !Array.isArray(meta), at, "needs label, points and minutes");
          if (!meta || typeof meta !== "object") return;
          c.text(meta.label, at + ".label");
          c.check(Number.isInteger(meta.points) && meta.points > 0, at + ".points", "needs whole points");
          c.check(Number.isInteger(meta.minutes) && meta.minutes > 0, at + ".minutes", "needs whole minutes");
        });
      }
    }
    if (course.extraUnitStandards !== undefined) {
      if (c.check(course.extraUnitStandards && typeof course.extraUnitStandards === "object" && !Array.isArray(course.extraUnitStandards), where + ".extraUnitStandards", "must be a map")) {
        Object.entries(course.extraUnitStandards).forEach(([u, ids]) => c.list(ids, 1, where + ".extraUnitStandards." + u));
      }
    }
    c.list(course.prerequisites, 1, where + ".prerequisites");
    c.list(course.outcomes, 1, where + ".outcomes");
    c.check(course.grade === undefined && course.source === undefined, where, "named plans have no grade or source alias");
    c.check(/^Course for AP® /.test(course.title), where + ".title", "reads \"Course for AP® …\" (referential use)");
    (course.prerequisiteLinks || []).forEach((entry, i) => {
      c.text(entry.label, where + ".prerequisiteLinks." + i);
      c.check(/^(?:high-school|ap)\.html#[a-z0-9-]+$/.test(entry.href || ""), where + ".prerequisiteLinks." + i, "links to a local plan page");
    });
    if (A.isCalculus(course.id)) {
      c.check(course.reference === null, where + ".reference", "Calculus has no formula reference");
    } else if (course.reference !== null) {
      const refId = A.referenceId(course);
      c.check(refId === course.id, where + ".reference", "reference ID must match the course ID (" + course.id + ")");
      if (typeof course.reference === "object") c.text(course.reference.label, where + ".reference.label");
    }
    if (course.investigationMode === "lab-science") {
      c.check(typeof course.labNote === "string" && /25%/.test(course.labNote) && /do not replace/i.test(course.labNote), where + ".labNote", "must state that paper investigations do not replace the required 25% hands-on lab work");
    } else if (course.investigationMode === "performance-task") {
      const taskRe = course.id === "computer-science-principles" ? /Create Performance Task/i
        : course.id === "business-personal-finance" ? /Business Canvas/i
        : /performance task|project/i;
      c.check(typeof course.labNote === "string" && taskRe.test(course.labNote) && /do not replace/i.test(course.labNote), where + ".labNote", "must state that practice prompts do not replace a student's own performance task or project");
    } else if (course.investigationMode === "essay-self-scored") {
      c.check(typeof course.labNote === "string" && /rubric/i.test(course.labNote) && /(?:self|teacher)/i.test(course.labNote) && /(?:not|no)\b/i.test(course.labNote), where + ".labNote", "must state that analytical/essay rubrics are for self- or teacher-guided practice, not official scoring or score predictions");
    }
    if (!c.check(Array.isArray(course.units) && course.units.length > 1, where, "needs units")) continue;
    c.unique(course.units.map(u => u.id), where + ".units");
    c.check(course.units.reduce((sum, u) => sum + u.weeks, 0) === 36, where, "units must total 36 weeks");
    const contentUnits = course.units.filter(u => u.unit !== null);
    const assessedUnits = A.assessedUnits(course);
    const review = course.units[course.units.length - 1];
    const firstUnit = contentUnits[0] ? contentUnits[0].unit : 1;
    c.check(Number.isInteger(firstUnit) && firstUnit >= 1, where + ".units", "first content unit needs a positive integer unit number");
    if (course.id === "calculus-bc") {
      c.check(contentUnits.length === 10 && course.units.length === 11, where + ".units", "BC needs ten instructional units and a final review unit");
      const weights = ["5–10%", "5–10%", "5–10%", "5–10%", "10–15%", "15–20%", "5–10%", "5–10%", "10–15%", "15–20%"];
      c.check(JSON.stringify(contentUnits.map(u => u.mcWeight)) === JSON.stringify(weights), where + ".units", "BC weights must match the sourced course overview");
    }
    course.units.forEach((unit, index) => {
      const at = where + "." + unit.id;
      const expectedNum = firstUnit + index;
      c.check(unit.id === "u" + expectedNum, at, "units are u" + firstUnit + ", u" + (firstUnit + 1) + ", … in order");
      c.check(Number.isInteger(unit.weeks) && unit.weeks > 0, at, "needs a positive week count");
      c.check(unit.assessed === undefined || typeof unit.assessed === "boolean", at + ".assessed", "assessed is boolean or absent");
      for (const key of ["title", "focus", "bridge"]) c.text(unit[key], at + "." + key);
      for (const key of ["learning", "standards", "activities", "evidence"]) c.list(unit[key], 1, at + "." + key);
      c.unique(unit.standards || [], at + ".standards");
      (unit.standards || []).forEach(ref => {
        const standard = plan.standards.find(s => s.id === ref);
        if (!c.check(standard, at, "unresolved reference " + ref)) return;
        c.check(ref.startsWith(prefix + "."), at, "reference from another course " + ref);
        covered.add(ref);
        if (A.isAssessmentTopic(standard, course.id, course)) c.check(A.topicUnit(ref) === unit.unit, at, ref + " belongs to unit " + A.topicUnit(ref));
      });
      if (unit.unit !== null) {
        const extra = course.extraUnitStandards && Array.isArray(course.extraUnitStandards[String(unit.unit)]) ? course.extraUnitStandards[String(unit.unit)] : [];
        const expected = [...A.topicsForUnit(plan, course.id, unit.unit).map(s => s.id), ...extra];
        c.check(JSON.stringify([...unit.standards].sort()) === JSON.stringify(expected.sort()), at + ".standards",
          (course.topicStyle === "editorial" ? "must contain exactly the unit's course objectives" : "must contain exactly the unit's framework topics") + (extra.length ? " and " + extra.join(", ") : ""));
      }
      c.check(unit.test === (unit === review ? "practice-exam" : "unit-" + unit.unit), at + ".test", "content units name unit-<n>; the final review unit names practice-exam");
    });
    c.check(review.unit === null && contentUnits.length === course.units.length - 1, where, "the last unit is the editorial review unit (unit: null)");
    c.check(contentUnits.every((u, i) => u.unit === firstUnit + i), where, "content units follow consecutive framework unit numbers");
    // Schedule: one entry per week with topic references inside its unit.
    const pacing = course.units.flatMap(u => Array(u.weeks).fill(u));
    if (c.check(Array.isArray(course.schedule) && course.schedule.length === 36, where + ".schedule", "needs 36 weeks")) {
      const placed = new Map();
      course.schedule.forEach((entry, index) => {
        const at = where + ".schedule.week-" + (index + 1);
        c.check(entry.week === index + 1, at, "weeks run 1–36 in order");
        c.check(pacing[index] && entry.unitId === pacing[index].id, at, "wrong unit for the pacing (expected " + (pacing[index] && pacing[index].id) + ")");
        c.text(entry.title, at + ".title");
        c.check(Array.isArray(entry.standards) && entry.standards.length > 0 && entry.standards.every(ref => pacing[index] && pacing[index].standards.includes(ref)), at, "references must belong to the week's unit");
        if (entry.assessment !== undefined) {
          c.check(!placed.has(entry.assessment), at, "assessment placed twice: " + entry.assessment);
          placed.set(entry.assessment, entry.week);
        }
        c.check(entry.investigation === undefined || entry.investigation === true, at, "investigation is true or absent");
      });
      course.units.forEach(unit => {
        const end = pacing.lastIndexOf(unit) + 1;
        if (unit.test === "practice-exam") c.check(placed.has("practice-exam") && course.schedule[placed.get("practice-exam") - 1]?.unitId === unit.id, where, "the practice exam is placed in the review unit");
        else c.check(placed.get(unit.test) === end, where, unit.test + " is placed in the unit's last week (" + end + ")");
      });
      c.check(placed.get("practice-exam") === 33, where + ".schedule", "the practice exam is placed in week 33");
      c.check(placed.size === course.units.length, where + ".schedule", "every unit's assessment is placed once");
      const scheduled = new Set(course.schedule.flatMap(entry => entry.standards || []));
      plan.standards.filter(s => s.id.startsWith(prefix + ".")).forEach(s => c.check(scheduled.has(s.id), where + ".schedule", "no week covers " + s.id));
      if (course.investigationMode === "lab-science") contentUnits.forEach(unit => c.check(course.schedule.some(e => e.unitId === unit.id && e.investigation), where + "." + unit.id, "needs at least one paper investigation week"));
    }
    // Exam facts and blueprints.
    const exam = course.exam;
    if (c.check(exam && Array.isArray(exam.sections) && exam.sections.length === 2, where + ".exam", "needs two sections")) {
      for (const key of ["name", "effective", "delivery", "calculator", "reference"]) c.text(exam[key], where + ".exam." + key);
      c.list(exam.notes, 1, where + ".exam.notes");
      c.check(plan.sources.some(s => s.id === exam.sourceId), where + ".exam", "unresolved source");
      if (exam.sourceId) usedSources.add(exam.sourceId);
      c.check(validDate(exam.checked), where + ".exam.checked", "needs a date");
      exam.sections.forEach((section, i) => {
        c.check(section.id === ["I", "II"][i], where + ".exam", "sections are I and II in order");
        c.text(section.title, where + ".exam." + section.id + ".title");
        c.text(section.weight, where + ".exam." + section.id + ".weight");
        c.check(section.parts.length > 0, where + ".exam." + section.id, "needs parts");
        section.parts.forEach((part, j) => {
          c.check(part.id === String.fromCharCode(65 + j), where + ".exam." + section.id, "parts are A, B, … in order");
          c.check(Number.isInteger(part.questions) && part.questions > 0 && Number.isInteger(part.minutes) && part.minutes > 0, where + ".exam." + section.id + part.id, "needs question and minute counts");
          c.check(calcs.includes(part.calculator), where + ".exam." + section.id + part.id, "calculator policy not allowed for the course");
          if (part.title !== undefined) c.text(part.title, where + ".exam." + section.id + part.id + ".title");
          if (part.weight !== undefined) c.text(part.weight, where + ".exam." + section.id + part.id + ".weight");
          if (part.frTypeCounts !== undefined) {
            const pat = where + ".exam." + section.id + part.id + ".frTypeCounts";
            if (c.check(part.frTypeCounts && typeof part.frTypeCounts === "object" && !Array.isArray(part.frTypeCounts) && course.frTypes, pat, "needs a count map of known free-response types")) {
              const entries = Object.entries(part.frTypeCounts);
              entries.forEach(([code, n]) => {
                c.check(own(course.frTypes, code), pat + "." + code, "unknown free-response type");
                c.check(Number.isInteger(n) && n > 0, pat + "." + code, "needs a positive whole count");
              });
              c.check(entries.reduce((s, [, n]) => s + (Number.isInteger(n) ? n : 0), 0) === part.questions, pat, "frTypeCounts must total " + part.questions);
            }
          }
        });
      });
      if (course.id === "calculus-bc") {
        const shape = sections => sections.map(s => s.parts.map(p => [p.questions, p.minutes, p.calculator]));
        c.check(JSON.stringify(shape(exam.sections)) === JSON.stringify([[[29, 62, "none"], [13, 38, "graphing"]], [[2, 30, "graphing"], [4, 60, "none"]]]), where + ".exam", "BC exam parts must match the May 2027 counts, minutes and calculator policies");
      }
      const mc = exam.sections[0].parts.reduce((s, p) => s + p.questions, 0);
      const frCount = exam.sections[1].parts.reduce((s, p) => s + p.questions, 0);
      const blueprint = course.blueprints && course.blueprints.practiceExam;
      if (c.check(blueprint && blueprint.mcByUnit, where + ".blueprints.practiceExam", "needs mcByUnit")) {
        c.check(typeof blueprint.mcByUnit === "object" && !Array.isArray(blueprint.mcByUnit) && Object.values(blueprint.mcByUnit).every(n => Number.isInteger(n) && n > 0), where + ".blueprints.practiceExam.mcByUnit", "needs positive whole question counts");
        const units = Object.keys(blueprint.mcByUnit).map(Number).sort((a, b) => a - b);
        c.check(JSON.stringify(units) === JSON.stringify(assessedUnits.map(u => u.unit)), where + ".blueprints.practiceExam", "mcByUnit names every assessed content unit");
        c.check(units.reduce((s, u) => s + blueprint.mcByUnit[u], 0) === mc, where + ".blueprints.practiceExam", "mcByUnit must total " + mc);
        const ranges = assessedUnits.map(unit => ({ unit, match: /^(\d+(?:\.\d+)?)(?:–(\d+(?:\.\d+)?))?%$/.exec(unit.mcWeight || "") }));
        const strictMinSum = ranges.reduce((sum, r) => sum + (r.match ? Math.ceil(Number(r.match[1]) * mc / 100) : 0), 0);
        const strictMaxSum = ranges.reduce((sum, r) => sum + (r.match ? Math.floor(Number(r.match[2] || r.match[1]) * mc / 100) : 0), 0);
        ranges.forEach(({ unit, match }) => {
          if (!c.check(match, where + "." + unit.id + ".mcWeight", "needs a weighting like 10–15%")) return;
          const lo = Number(match[1]), hi = Number(match[2] || match[1]);
          const count = blueprint.mcByUnit[unit.unit];
          const minQ = strictMinSum > mc ? Math.floor(lo * mc / 100) : Math.ceil(lo * mc / 100);
          const maxQ = strictMaxSum < mc ? Math.ceil(hi * mc / 100) : Math.floor(hi * mc / 100);
          const share = count / mc * 100;
          c.check(count >= minQ && count <= maxQ, where + ".blueprints.practiceExam", `unit ${unit.unit} share ${share.toFixed(1)}% (${count}/${mc}) is outside ${unit.mcWeight}`);
        });
        contentUnits.filter(u => u.assessed === false).forEach(unit => {
          c.check(unit.mcWeight === null, where + "." + unit.id + ".mcWeight", "unassessed units set mcWeight to null");
        });
      }
      const unitTest = course.blueprints && course.blueprints.unitTest;
      if (course.id === "calculus-bc") {
        const shape = unitTest.sections.map(s => s.parts.map(p => [p.questions, p.calculator]));
        c.check(JSON.stringify(shape) === JSON.stringify([[[8, "none"], [4, "graphing"]], [[1, "graphing"], [1, "none"]]]), where + ".blueprints.unitTest", "BC unit tests require the calculus four-part blueprint");
      }
      c.check(Array.isArray(unitTest.minutes) && unitTest.minutes.length === 2 && unitTest.minutes.every(n => Number.isInteger(n) && n > 0) && unitTest.minutes[0] <= unitTest.minutes[1], where + ".blueprints.unitTest", "needs a valid minutes range");
      c.check(unitTest.sections.length === 2, where + ".blueprints.unitTest", "needs two sections");
      unitTest.sections.forEach((section, i) => {
        const at = where + ".blueprints.unitTest." + section.id;
        c.check(section.id === ["I", "II"][i] && section.kind === ["mc", "fr"][i], at, "sections are I (mc) and II (fr) in order");
        c.check(section.parts.length > 0, at, "needs parts");
        section.parts.forEach((part, j) => {
          c.check(part.id === String.fromCharCode(65 + j), at, "parts are A, B, … in order");
          c.check(Number.isInteger(part.questions) && part.questions > 0, at, "needs whole question counts");
          c.check(calcs.includes(part.calculator), at, "calculator policy not allowed for the course");
        });
      });
      const unitTestFrCount = unitTest.sections[1] ? unitTest.sections[1].parts.reduce((s, p) => s + p.questions, 0) : 0;
      for (const [kind, rule] of Object.entries(course.blueprints)) {
        if (!["unitTest", "practiceExam"].includes(kind)) continue;
        const at = where + ".blueprints." + kind;
        const expectedFr = kind === "practiceExam" ? frCount : unitTestFrCount;
        const typed = A.frTypePoints(course, rule);
        if (course.frTypes) {
          c.check(rule.frTypes && typeof rule.frTypes === "object" && !Array.isArray(rule.frTypes)
            && JSON.stringify(Object.keys(rule.frTypes).sort()) === JSON.stringify(Object.keys(course.frTypes).sort())
            && Object.values(rule.frTypes).every(n => Number.isInteger(n) && n > 0), at,
            "needs whole point values for every free-response type");
          if (rule.frTypeCounts !== undefined) {
            if (c.check(rule.frTypeCounts && typeof rule.frTypeCounts === "object" && !Array.isArray(rule.frTypeCounts), at + ".frTypeCounts", "needs a count map")) {
              const entries = Object.entries(rule.frTypeCounts);
              entries.forEach(([code, n]) => {
                c.check(own(course.frTypes, code), at + ".frTypeCounts." + code, "unknown free-response type");
                c.check(Number.isInteger(n) && n > 0, at + ".frTypeCounts." + code, "needs a positive whole count");
              });
              c.check(entries.reduce((s, [, n]) => s + (Number.isInteger(n) ? n : 0), 0) === expectedFr, at + ".frTypeCounts", "frTypeCounts must total " + expectedFr);
            }
          }
          if (course.group === "physics") {
            c.check(kind === "unitTest" ? rule.distinctFrTypes === true : rule.oneOfEachFrType === true, at, "must require distinct free-response types");
            if (kind === "unitTest") c.check(Number.isInteger(rule.minTypeUsesAcrossUnitTests) && rule.minTypeUsesAcrossUnitTests >= 3, at, "must require every free-response type in at least three unit tests");
          }
        } else {
          c.check(Number.isInteger(rule.frPoints) && rule.frPoints > 0, at, "needs whole free-response points");
          if (course.id === "calculus-bc") c.check(rule.frPoints === 9, at, "BC free-response questions are worth nine points");
          if (kind === "practiceExam" && A.isCalculus(course.id)) c.check(Number.isInteger(rule.minContextFr) && rule.minContextFr >= 2, at, "must require at least two free-response questions in context");
        }
        if (rule.multiSelectCount !== undefined) {
          c.check(Number.isInteger(rule.multiSelectCount) && rule.multiSelectCount > 0, at + ".multiSelectCount", "needs a positive whole count");
        }
      }
    }
  }
  plan.standards.forEach(s => c.check(covered.has(s.id), "reference " + s.id, "not mapped to any unit"));
  plan.sources.forEach(s => c.check(usedSources.has(s.id), "source " + s.id, "not referenced by any course or standard"));
  plan.courses.forEach(course => { if (course.prep !== undefined) validatePrep(course, c); });
}

// A course's exam-prep block: practice-exam forms, guides by kind, the
// free-response workshop and review plans whose tasks link to course pages.
function validatePrep(course, c) {
  const where = "ap." + course.id + ".prep", prep = course.prep;
  const calcs = courseCalculators(course);
  for (const key of ["title", "summary"]) c.text(prep[key], where + "." + key);
  c.list(prep.steps, 1, where + ".steps");
  const exams = prep.exams.map(e => e.id);
  c.unique(exams, where + ".exams");
  c.check(exams[0] === "practice-exam", where + ".exams", "form A is the course's own practice-exam and comes first");
  prep.exams.forEach((entry, i) => {
    c.check(/^practice-exam(?:-[b-z])?$/.test(entry.id || ""), where + ".exams[" + i + "]", "IDs are practice-exam, practice-exam-b, practice-exam-c, …");
    for (const key of ["label", "note"]) c.text(entry[key], where + ".exams[" + i + "]." + key);
  });
  const assessed = A.assessedUnits(course);
  c.check(JSON.stringify(prep.reviews) === JSON.stringify(assessed.map(u => "review-u" + u.unit)), where + ".reviews", "names one review guide per assessed content unit, in order");
  prep.strategy.forEach(id => c.check(A.SLUG.test(id) && !/^(?:review|fr)-/.test(id), where + ".strategy", "strategy guide IDs are lowercase slugs not starting review- or fr-: " + id));
  prep.workshop.forEach(id => c.check(/^fr-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id), where + ".workshop", "workshop IDs look like fr-<archetype>: " + id));
  c.check(JSON.stringify(prep.mixed) === JSON.stringify(prep.mixed.map((_, i) => "mixed-" + (i + 1))), where + ".mixed", "mixed sets are mixed-1, mixed-2, … in order");
  const mixed = course.blueprints.mixedSet;
  if (c.check(mixed && typeof mixed === "object" && Array.isArray(mixed.parts) && mixed.parts.length > 0, where, "mixed sets need blueprints.mixedSet with parts")) {
    mixed.parts.forEach((part, i) => {
      const at = "ap." + course.id + ".blueprints.mixedSet.parts[" + i + "]";
      c.check(part.id === String.fromCharCode(65 + i), at, "parts are A, B, … in order");
      c.check(Number.isInteger(part.questions) && part.questions > 0 && Number.isInteger(part.minutes) && part.minutes > 0, at, "needs question and minute counts");
      c.check(calcs.includes(part.calculator), at, "calculator policy not allowed for the course");
    });
    c.check(Number.isInteger(mixed.minUnits) && mixed.minUnits > 1, "ap." + course.id + ".blueprints.mixedSet", "needs minUnits above 1");
  }
  c.unique([...prep.strategy, ...prep.reviews, ...prep.workshop], where + " guides");
  const rule = course.blueprints.frSet;
  if (c.check(rule && typeof rule === "object", where, "a workshop needs blueprints.frSet")) {
    const at = "ap." + course.id + ".blueprints.frSet";
    if (course.frTypes) {
      const expectedPoints = A.frTypePoints(course, course.blueprints.practiceExam);
      if (rule.frTypes !== undefined) {
        c.check(JSON.stringify(rule.frTypes) === JSON.stringify(expectedPoints), at, "frTypes match the practice exam's");
      }
      const minutes = A.frTypeMinutes(course, rule);
      c.check(minutes && typeof minutes === "object" && JSON.stringify(Object.keys(minutes).sort()) === JSON.stringify(Object.keys(course.frTypes).sort())
        && Object.values(minutes).every(n => Number.isInteger(n) && n > 0), at, "needs whole minutes for every free-response type");
      if (rule.singleType !== undefined) c.check(typeof rule.singleType === "boolean", at + ".singleType", "must be boolean");
    } else {
      c.check(rule.frPoints === course.blueprints.practiceExam.frPoints, at, "frPoints match the practice exam's");
      c.check(Number.isInteger(rule.minutesPerQuestion) && rule.minutesPerQuestion > 0, at, "needs whole minutes per question");
    }
    c.check(Array.isArray(rule.questions) && rule.questions.length === 2 && rule.questions.every(n => Number.isInteger(n) && n > 0) && rule.questions[0] <= rule.questions[1], at, "needs a [least, most] question range");
  }
  if (!c.check(prep.plans.length > 0, where + ".plans", "needs at least one review plan")) return;
  c.unique(prep.plans.map(p => p.id), where + ".plans");
  prep.plans.forEach(entry => {
    const at = where + ".plans." + entry.id;
    c.check(A.SLUG.test(entry.id || ""), at, "plan IDs are lowercase slugs");
    for (const key of ["title", "summary"]) c.text(entry[key], at + "." + key);
    c.check(entry.sessions.length > 0, at, "needs sessions");
    entry.sessions.forEach((session, i) => {
      for (const key of ["label", "title"]) c.text(session[key], at + ".sessions[" + i + "]." + key);
      c.check(session.tasks.length > 0, at + ".sessions[" + i + "]", "needs tasks");
      session.tasks.forEach((task, j) => {
        c.text(task.text, at + ".sessions[" + i + "].tasks[" + j + "].text");
        if (task.ref !== undefined) refProblem(course, task.ref, at + ".sessions[" + i + "].tasks[" + j + "]", c);
      });
    });
  });
}

// A ref resolves to a page the course plan names. Courses without weekly work
// cannot emit week:N links.
function refProblem(course, ref, where, c) {
  const parsed = A.parseRef(ref);
  if (!c.check(parsed && A.refHref(course.id, ref), where, "unresolved ref " + ref)) return;
  if (parsed.kind === "week" && !A.hasWeekly(course)) {
    c.fail(where, "week ref is not allowed when hasWeekly is false: " + ref);
    return;
  }
  const known = parsed.kind === "test" || parsed.kind === "key" ? A.assessmentIds(course)
    : parsed.kind === "guide" ? A.guideIds(course) : parsed.kind === "unit" ? course.units.map(u => u.id) : null;
  if (known) c.check(known.includes(parsed.id), where, "ref names nothing in the course plan: " + ref);
}

function figureReferences(item) {
  return { given: [...(item.figureIds || []), ...(item.parts || []).flatMap(p => p.figureIds || [])],
    answer: [...(item.answerFigureIds || []), ...(item.parts || []).flatMap(p => p.answerFigureIds || [])] };
}

// Reject malformed collections before traversing them. Validation must report
// authoring errors instead of throwing from a projection or duplicate check.
function assessmentShape(doc, where, c) {
  const before = c.problems.length;
  if (doc.figures !== undefined) c.records(doc.figures, where + ".figures");
  if (doc.stimuli !== undefined && c.records(doc.stimuli, where + ".stimuli")) {
    doc.stimuli.forEach((stim, idx) => {
      if (stim.figureIds !== undefined) c.list(stim.figureIds, 0, where + ".stimuli[" + idx + "].figureIds");
    });
  }
  const references = (value, at) => {
    for (const key of ["figureIds", "answerFigureIds"]) if (value[key] !== undefined) c.list(value[key], 0, at + "." + key);
  };
  if (c.records(doc.sections, where + ".sections")) doc.sections.forEach((section, s) => {
    const at = where + ".sections[" + s + "]";
    if (c.records(section.parts, at + ".parts")) section.parts.forEach((part, p) => {
      const pat = at + ".parts[" + p + "]";
      if (c.records(part.items, pat + ".items")) part.items.forEach((item, i) => {
        const it = pat + ".items[" + i + "]";
        references(item, it);
        if (item.topics !== undefined) c.list(item.topics, 0, it + ".topics");
        if (item.choices !== undefined) c.list(item.choices, 0, it + ".choices");
        if (item.parts !== undefined && c.records(item.parts, it + ".parts")) item.parts.forEach((subpart, n) => {
          const sub = it + ".parts[" + n + "]";
          references(subpart, sub);
          if (subpart.rubric !== undefined) c.records(subpart.rubric, sub + ".rubric");
        });
      });
    });
  });
  return c.problems.length === before;
}

// One unit test, practice exam, mixed set or free-response set.
function validateAssessment(doc, expected, ctx, c) {
  const where = expected.courseId + "/" + expected.id;
  if (!c.check(doc && doc.format === A.FORMAT && doc.version === A.VERSION, where, "needs format " + A.FORMAT + " version 1")) return;
  if (!assessmentShape(doc, where, c)) return;
  c.plain(doc, where);
  c.claims(doc, where);
  const course = ctx.plan.courses.find(entry => entry.id === expected.courseId);
  if (!c.check(course && doc.courseId === expected.courseId && doc.id === expected.id, where, "courseId and id must match the file path")) return;
  const kind = A.assessmentKind(course, doc.id);
  if (!c.check(kind, where, "is not an assessment in the course plan")) return;
  const unit = kind === "unit-test" ? course.units.find(u => u.test === doc.id) : null;
  c.check(doc.kind === kind, where + ".kind", "must be " + kind);
  c.check(unit ? doc.unitId === unit.id : doc.unitId === undefined, where + ".unitId", unit ? "must be " + unit.id : "only unit tests have a unitId");
  for (const key of ["title", "author", "directions"]) c.text(doc[key], where + "." + key);
  const prefix = A.ITEM_PREFIX[doc.courseId] + "-" + A.segment(doc.id);
  const calcs = courseCalculators(course);
  const expectedChoices = A.choiceCountFor(course);
  const validLetters = A.lettersFor(course);
  const choiceWord = expectedChoices === 5 ? "five" : "four";
  const letterRange = validLetters[0] + "–" + validLetters[validLetters.length - 1];
  const letterChoicePrompt = validLetters.slice(0, -1).join(", ") + " or " + validLetters[validLetters.length - 1];
  const allowsMulti = Number.isInteger(course.blueprints && course.blueprints.practiceExam && course.blueprints.practiceExam.multiSelectCount)
    && course.blueprints.practiceExam.multiSelectCount > 0;
  // Figures: declared once, used, resolved to an admissible file.
  const { figures, svgs, declared } = declareFigures(doc, prefix, where, ctx, c);
  const referenced = new Set();
  const givenFigures = new Set(), answerFigures = new Set();
  // Shared stimuli (optional): declared once, used by item.stimulusId.
  const stimuli = Array.isArray(doc.stimuli) ? doc.stimuli : [];
  const declaredStimuli = new Set();
  const usedStimuli = new Set();
  if (stimuli.length) {
    c.unique(stimuli.map(s => s.id), where + ".stimuli");
    stimuli.forEach(stim => {
      const sat = where + ".stimuli." + stim.id;
      c.check(typeof stim.id === "string" && new RegExp("^" + prefix + "-s[1-9][0-9]*$").test(stim.id), sat, "stimulus IDs look like " + prefix + "-s1");
      c.text(stim.text, sat + ".text");
      if (stim.title !== undefined) c.text(stim.title, sat + ".title");
      (stim.figureIds || []).forEach(id => {
        givenFigures.add(id);
        referenced.add(id);
        c.check(declared.has(id), sat, "undeclared figure " + id);
      });
      declaredStimuli.add(stim.id);
    });
  }
  // Sections, parts and items.
  if (!c.check(Array.isArray(doc.sections) && doc.sections.length > 0, where, "needs sections")) return;
  c.unique(doc.sections.map(s => s.id), where + ".sections");
  const itemIds = [];
  doc.sections.forEach(section => {
    const at = where + ".section-" + section.id;
    c.text(section.title, at + ".title");
    c.check(["mc", "fr"].includes(section.kind), at, "kind is mc or fr");
    if (!c.check(Array.isArray(section.parts) && section.parts.length > 0, at, "needs parts")) return;
    c.unique(section.parts.map(p => p.id), at + ".parts");
    section.parts.forEach(part => {
      const pat = at + part.id;
      c.check(typeof part.id === "string" && /^[A-Z]$/.test(part.id), pat, "part IDs are capital letters");
      c.check(Number.isInteger(part.minutes) && part.minutes > 0, pat + ".minutes", "needs whole minutes");
      c.check(calcs.includes(part.calculator), pat + ".calculator", "must be one of " + calcs.join(", "));
      c.text(part.directions, pat + ".directions");
      if (part.title !== undefined) c.text(part.title, pat + ".title");
      c.check(part.items.length > 0, pat, "needs items");
    });
  });
  A.entries(doc).forEach(({ section, item, number }) => {
    const at = where + "/" + (item && item.id || "item-" + number);
    if (!c.check(item && typeof item === "object", at, "invalid item")) return;
    itemIds.push(item.id);
    c.text(item.prompt, at + ".prompt");
    if (item.stimulusId !== undefined) {
      c.check(typeof item.stimulusId === "string" && declaredStimuli.has(item.stimulusId), at + ".stimulusId", "undeclared stimulus " + item.stimulusId);
      usedStimuli.add(item.stimulusId);
    }
    if (c.check(Array.isArray(item.topics) && item.topics.length > 0, at + ".topics", "needs topic references")) {
      c.unique(item.topics, at + ".topics");
      item.topics.forEach(ref => {
        const standard = ctx.plan.standards.find(s => s.id === ref);
        c.check(A.isAssessmentTopic(standard, doc.courseId, course), at + ".topics",
          (course.topicStyle === "editorial" ? "not a course objective of this course: " : "not a framework topic of this course: ") + ref);
        // Coverage belongs to the course's own unit tests and practice exam A;
        // exam-prep sets and later forms are extra practice, not the record.
        if (kind === "unit-test" || doc.id === "practice-exam") ctx.testedTopics.add(ref);
      });
    }
    const refs = figureReferences(item);
    refs.given.forEach(id => givenFigures.add(id));
    refs.answer.forEach(id => answerFigures.add(id));
    [...refs.given, ...refs.answer].forEach(id => { referenced.add(id); c.check(declared.has(id), at, "undeclared figure " + id); });
    c.check(refs.given.every(id => !refs.answer.includes(id)), at, "a figure cannot be both given and answer-only");
    if (A.isMc(item)) {
      c.check(section.kind === "mc", at, "multiple choice belongs in a multiple-choice section");
      c.check(new RegExp("^" + prefix + "-mc" + String(number).padStart(2, "0") + "$").test(item.id || ""), at, "ID must be " + prefix + "-mc" + String(number).padStart(2, "0"));
      if (c.check(item.choices.length === expectedChoices && item.choices.every(choice => typeof choice === "string" && choice.trim()), at + ".choices", "needs exactly " + choiceWord + " choices")) {
        c.check(new Set(item.choices.map(A.normalized)).size === expectedChoices, at + ".choices", "choices must be distinct");
      }
      if (item.select !== undefined) {
        c.check(item.select === 2, at + ".select", "select must be 2 or omitted");
        c.check(allowsMulti, at + ".select", "multi-select is not enabled for " + doc.courseId);
      }
      const multi = item.select === 2;
      if (multi) {
        const validKey = Array.isArray(item.key) && item.key.length === 2
          && item.key.every(l => validLetters.includes(l))
          && item.key[0] < item.key[1];
        c.check(validKey, at + ".key", "multi-select key must be two distinct sorted letters from " + letterRange + " (e.g. [\"A\", \"C\"])");
      } else {
        c.check(validLetters.includes(item.key), at + ".key", "must be " + letterChoicePrompt);
      }
      c.text(item.rationale, at + ".rationale");
      const keyedLetters = A.itemKeyLetters(item);
      if (item.distractorNotes !== undefined) {
        const wrong = validLetters.filter(l => !keyedLetters.includes(l));
        c.check(item.distractorNotes && JSON.stringify(Object.keys(item.distractorNotes).sort()) === JSON.stringify(wrong), at + ".distractorNotes", "needs a note for each wrong choice (" + wrong.join(", ") + ")");
        wrong.forEach(l => item.distractorNotes && c.text(item.distractorNotes[l], at + ".distractorNotes." + l));
        if (item.distractorNotes && wrong.length > 1 && wrong.every(l => typeof item.distractorNotes[l] === "string" && item.distractorNotes[l].trim())) {
          c.check(new Set(wrong.map(l => A.normalized(item.distractorNotes[l]))).size === wrong.length, at + ".distractorNotes", "distractor notes must be distinct for each wrong choice");
        }
      }
      for (const key of ["parts", "type", "context", "points", "rubric", "answer", "steps"]) c.check(item[key] === undefined, at, "multiple choice has no " + key);
      // Alt text describes the drawing without stating any keyed choice.
      keyedLetters.forEach(letter => {
        const keyed = A.normalized(item.choices[validLetters.indexOf(letter)]);
        if (keyed.length >= 4) refs.given.forEach(id => { const f = figures.find(x => x.id === id); c.check(!f || !A.normalized(f.alt).includes(keyed), at, "figure " + id + " alt text states the answer"); });
      });
    } else {
      c.check(section.kind === "fr", at, "free response belongs in a free-response section");
      c.check(new RegExp("^" + prefix + "-fr" + number + "$").test(item.id || ""), at, "ID must be " + prefix + "-fr" + number);
      for (const key of ["key", "select", "rationale", "distractorNotes", "answer", "steps", "rubric"]) c.check(item[key] === undefined, at, "free-response answers and rubrics belong to its parts, not " + key);
      if (course.frTypes) c.check(own(course.frTypes, item.type), at + ".type", "free response needs a type: " + Object.keys(course.frTypes).join(", "));
      else c.check(item.type === undefined, at + ".type", (A.isCalculus(doc.courseId) ? "Calculus" : "This course") + " free response has no type");
      c.check(item.context === undefined || typeof item.context === "boolean", at + ".context", "is true, false or absent");
      if (course.investigationMode === "lab-science" && item.type === "EDA") {
        const combined = [item.prompt, ...(Array.isArray(item.parts) ? item.parts.map(p => p && p.prompt || "") : [])].join(" ");
        c.check(/(?:hands-on|lab work)/i.test(combined) && /replace/i.test(combined), at, "lab-science EDA item must state that paper investigations do not replace hands-on lab work");
      }
      if (!c.check(Array.isArray(item.parts) && item.parts.length > 0, at + ".parts", "needs parts")) return;
      item.parts.forEach((part, index) => {
        const pat = at + "(" + (part && part.label) + ")";
        c.check(part.label === String.fromCharCode(97 + index), pat, "part labels run a, b, c, …");
        for (const key of ["prompt", "answer"]) c.text(part[key], pat + "." + key);
        c.list(part.steps, 1, pat + ".steps");
        c.check(Number.isInteger(part.points) && part.points > 0, pat + ".points", "needs whole points");
        if (c.check(Array.isArray(part.rubric) && part.rubric.length > 0, pat + ".rubric", "needs rubric rows")) {
          part.rubric.forEach((row, i) => { c.check(Number.isInteger(row.points) && row.points > 0, pat + ".rubric." + i, "needs whole points"); c.text(row.criterion, pat + ".rubric." + i + ".criterion"); });
          c.check(A.rubricPoints(part.rubric) === part.points, pat + ".rubric", `rubric totals ${A.rubricPoints(part.rubric)} points; the part is worth ${part.points}`);
        }
      });
    }
    // Duplicate displayed items across every course's tests, exams and weeks.
    const identity = A.identity(item, figures.map(f => ({ id: f.id, svg: svgs.get(f.id) })), stimuli);
    const normPrompt = A.normalized(item.prompt);
    if (ctx.identities.has(identity)) c.fail(at, "duplicates " + ctx.identities.get(identity));
    else {
      ctx.identities.set(identity, at);
      if (A.isMc(item) && !refs.given.length && !item.stimulusId && normPrompt.length >= 30) {
        if (ctx.nonFigurePrompts.has(normPrompt)) c.fail(at, "repeats the non-figure prompt of " + ctx.nonFigurePrompts.get(normPrompt));
        else ctx.nonFigurePrompts.set(normPrompt, at);
      }
    }
    if (!ctx.prompts.has(normPrompt)) ctx.prompts.set(normPrompt, at);
  });
  c.unique(itemIds, where + " item IDs");
  stimuli.forEach(s => c.check(usedStimuli.has(s.id), where + ".stimuli." + s.id, "declared but never used"));
  for (const id of givenFigures) c.check(!answerFigures.has(id), where + ".figures." + id, "a figure cannot be both given and answer-only anywhere in the assessment");
  figures.forEach(f => c.check(referenced.has(f.id), where + ".figures." + f.id, "declared but never used"));
  const shaped = doc.sections.every(s => Array.isArray(s.parts) && s.parts.every(p => Array.isArray(p.items) && p.items.every(i => i && typeof i === "object")));
  if (!shaped) return;
  A.blueprintProblems(doc, course).forEach(problem => c.fail(where, "blueprint: " + problem));
  A.keyBalance(doc, course).problems.forEach(problem => c.fail(where, "key balance: " + problem));
}

// Figures declared once, named for their document, present and admissible.
function declareFigures(doc, prefix, where, ctx, c, letter = "f") {
  const figures = Array.isArray(doc.figures) ? doc.figures : [];
  c.check(doc.figures === undefined || Array.isArray(doc.figures), where + ".figures", "must be a list");
  c.unique(figures.map(f => f.id), where + ".figures");
  const svgs = ctx.figures.get(doc.courseId) || new Map();
  figures.forEach(figure => {
    const at = where + ".figures." + figure.id;
    c.check(typeof figure.id === "string" && FIGURE_ID.test(figure.id) && new RegExp("^" + prefix + "-" + letter + "[1-9][0-9]*$").test(figure.id), at, "figure IDs look like " + prefix + "-" + letter + "1");
    c.text(figure.alt, at + ".alt");
    if (figure.caption !== undefined) c.text(figure.caption, at + ".caption");
    c.check(figure.svg === undefined, at, "SVG lives in content/ap/figures/" + doc.courseId + "/" + figure.id + ".svg, not inline");
    c.check(figure.notToScale === undefined || figure.notToScale === true, at, "notToScale is true or absent");
    if (c.check(svgs.has(figure.id), at, "missing file content/ap/figures/" + doc.courseId + "/" + figure.id + ".svg")) ctx.usedFigures.add(doc.courseId + "/" + figure.id);
  });
  return { figures, svgs, declared: new Set(figures.map(f => f.id)) };
}

// One exam-prep guide: sections of typed blocks, self-checks numbered in
// reading order, figures, and links that resolve to pages of the course.
function validateGuide(doc, expected, ctx, c) {
  const where = expected.courseId + "/guide/" + expected.id;
  if (!c.check(doc && doc.format === A.GUIDE_FORMAT && doc.version === A.VERSION, where, "needs format " + A.GUIDE_FORMAT + " version 1")) return;
  if (!c.check(doc.courseId === expected.courseId && doc.id === expected.id, where, "courseId and id must match the file path")) return;
  if (!c.records(doc.sections, where + ".sections") || !c.check(doc.sections.every(s => c.records(s.blocks, where + ".sections." + s.id + ".blocks")), where, "every section needs a list of blocks")) return;
  c.plain(doc, where);
  c.claims(doc, where);
  const course = ctx.plan.courses.find(entry => entry.id === expected.courseId);
  const kind = A.guideKind(course, doc.id);
  if (!c.check(kind, where, "is not a guide in the course's prep block")) return;
  c.check(doc.kind === kind, where + ".kind", "must be " + kind);
  const unit = kind === "unit-review" ? course.units.find(u => "review-u" + u.unit === doc.id) : null;
  c.check(unit ? doc.unitId === unit.id : doc.unitId === undefined, where + ".unitId", unit ? "must be " + unit.id : "only unit reviews have a unitId");
  for (const key of ["title", "author", "summary"]) c.text(doc[key], where + "." + key);
  c.check(Number.isInteger(doc.minutes) && doc.minutes >= 5 && doc.minutes <= 240, where + ".minutes", "needs whole suggested minutes from 5 to 240");
  const allowed = ["format", "version", "courseId", "id", "kind", "unitId", "title", "author", "summary", "minutes", "figures", "sections"];
  Object.keys(doc).forEach(key => c.check(allowed.includes(key), where, "unknown field " + key));
  const prefix = A.ITEM_PREFIX[doc.courseId] + "-" + doc.id;
  // Guide figures are -g<n>, so an archetype's guide and set (one ID) never collide.
  const { figures, svgs, declared } = declareFigures(doc, prefix, where, ctx, c, "g");
  const referenced = new Set();
  const figureList = (ids, at) => {
    if (ids === undefined) return;
    if (c.list(ids, 1, at + ".figureIds")) ids.forEach(id => { referenced.add(id); c.check(declared.has(id), at, "undeclared figure " + id); });
  };
  if (!c.check(doc.sections.length > 0, where, "needs sections")) return;
  c.unique(doc.sections.map(s => s.id), where + ".sections");
  let checks = 0;
  doc.sections.forEach(section => {
    const at = where + "." + section.id;
    c.check(A.SLUG.test(section.id || ""), at, "section IDs are lowercase slugs");
    c.text(section.title, at + ".title");
    c.check(section.blocks.length > 0, at, "needs blocks");
    section.blocks.forEach((block, i) => {
      const bat = at + "[" + i + "]";
      if (!c.check(A.GUIDE_BLOCKS.includes(block.type), bat, "unknown block type " + block.type)) return;
      Object.keys(block).forEach(key => c.check(key === "type" || BLOCK_FIELDS[block.type].includes(key), bat, block.type + " blocks have no field " + key));
      const t = block.type;
      if (["text", "rule", "trap", "model"].includes(t)) c.text(block.text, bat + ".text");
      if (t === "list") { c.list(block.items, 1, bat + ".items"); c.check(block.ordered === undefined || block.ordered === true, bat, "ordered is true or absent"); }
      if (t === "table") {
        if (block.caption !== undefined) c.text(block.caption, bat + ".caption");
        if (c.list(block.head, 1, bat + ".head") && c.check(Array.isArray(block.rows) && block.rows.length > 0, bat + ".rows", "needs rows")) {
          block.rows.forEach((row, r) => c.check(Array.isArray(row) && row.length === block.head.length && row.every(v => typeof v === "string" && v.trim()), bat + ".rows[" + r + "]", "needs one text cell per column"));
        }
      }
      if (t === "rule") { c.text(block.title, bat + ".title"); if (block.conditions !== undefined) c.list(block.conditions, 1, bat + ".conditions"); }
      if (t === "trap") c.text(block.fix, bat + ".fix");
      if (t === "model" && block.prompt !== undefined) c.text(block.prompt, bat + ".prompt");
      if (t === "example" || t === "check") {
        for (const key of ["prompt", "answer"]) c.text(block[key], bat + "." + key);
        c.list(block.steps, 1, bat + ".steps");
        figureList(block.figureIds, bat);
        const identity = A.identity(block, figures.map(f => ({ id: f.id, svg: svgs.get(f.id) })));
        if (ctx.identities.has(identity)) c.fail(bat, "duplicates " + ctx.identities.get(identity));
        else ctx.identities.set(identity, bat);
        // A check has no choices, so a copied stem would escape the full
        // identity: compare the prompt alone with every item and guide prompt.
        const prompt = A.normalized(block.prompt);
        if (ctx.prompts.has(prompt)) c.fail(bat, "repeats the prompt of " + ctx.prompts.get(prompt));
        else ctx.prompts.set(prompt, bat);
      }
      if (t === "check") {
        checks += 1;
        c.check(block.id === prefix + "-c" + checks, bat, "check IDs run " + prefix + "-c1, -c2, … in reading order; expected " + prefix + "-c" + checks);
        if (block.hint !== undefined) c.text(block.hint, bat + ".hint");
        // see: the section of this guide to study when the check is missed.
        if (block.see !== undefined) c.check(doc.sections.some(s => s.id === block.see && s !== section), bat + ".see", "names another section of this guide");
        if (kind === "unit-review") c.check(block.see !== undefined, bat + ".see", "unit-review checks name the section to study when missed");
      }
      if (t === "figure" && c.text(block.id, bat + ".id")) { referenced.add(block.id); c.check(declared.has(block.id), bat, "undeclared figure " + block.id); }
      if (t === "links" && c.records(block.items, bat + ".items") && c.check(block.items.length > 0, bat, "needs links")) {
        block.items.forEach((entry, j) => { c.text(entry.label, bat + ".items[" + j + "].label"); refProblem(course, entry.ref, bat + ".items[" + j + "]", c); });
      }
    });
  });
  // Unit reviews are retrieval first: the opening section asks before it tells.
  if (kind === "unit-review") {
    c.check(checks >= MIN_REVIEW_CHECKS, where, `unit reviews need at least ${MIN_REVIEW_CHECKS} self-checks; found ${checks}`);
    const opening = doc.sections[0].blocks;
    c.check(opening.some(b => b.type === "check") && opening.every(b => b.type === "text" || b.type === "check"), where + "." + doc.sections[0].id, "a unit review opens with a section of checks (and text only), before any summary");
  }
  figures.forEach(f => c.check(referenced.has(f.id), where + ".figures." + f.id, "declared but never used"));
}

// Course references: Liminal's own grouping of relations/formulas/tables,
// supporting legacy { relation, meaning, units } rows, flexible columns/rows
// tables (Bio, Stats, CSA, CSP, Chem), and optional diagrams (e.g. Periodic Table).
function validateReference(ref, courseOrId, ctx, c) {
  // Backwards-compatible signature: validateReference(ref, courseId, c) or (ref, course, ctx, c).
  let course, context, out;
  if (typeof courseOrId === "string") {
    course = { id: courseOrId, reference: courseOrId };
    context = null;
    out = ctx;
  } else {
    course = courseOrId;
    context = ctx;
    out = c;
  }
  const courseId = course.id;
  const where = "reference " + courseId;
  if (!out.check(ref && ref.format === A.REFERENCE_FORMAT && ref.version === 1 && ref.courseId === courseId, where, "needs format " + A.REFERENCE_FORMAT + " version 1 and the course ID")) return;
  out.check(A.referenceId(course) === courseId, where, "this course has no reference in content/ap.json");
  out.plain(ref, where);
  out.claims(ref, where);
  for (const key of ["title", "intro"]) out.text(ref[key], where + "." + key);
  if (ref.notes !== undefined) out.list(ref.notes, 1, where + ".notes");
  const { figures, declared } = ref.figures !== undefined && context
    ? declareFigures(ref, A.ITEM_PREFIX[courseId] + "-ref", where, context, out, "f")
    : { figures: [], declared: new Set() };
  const referenced = new Set();
  if (!out.records(ref.groups, where + ".groups") || !out.check(ref.groups.length > 0, where, "needs groups")) return;
  out.unique(ref.groups.map(g => g.id), where + ".groups");
  ref.groups.forEach(group => {
    const at = where + "." + group.id;
    out.check(typeof group.id === "string" && /^[a-z0-9][a-z0-9-]*$/.test(group.id), at, "invalid group ID");
    out.text(group.title, at + ".title");
    if (group.note !== undefined) out.text(group.note, at + ".note");
    if (group.kind !== undefined) out.check(["table", "code", "reference"].includes(group.kind), at + ".kind", "kind must be table, code, or reference");
    const hasRows = group.rows !== undefined;
    const hasFigs = group.figureIds !== undefined;
    out.check(hasRows || hasFigs, at, "group needs rows or figureIds");
    if (hasFigs) {
      if (out.list(group.figureIds, 1, at + ".figureIds")) {
        group.figureIds.forEach(id => { referenced.add(id); out.check(declared.has(id), at, "undeclared figure " + id); });
      }
    }
    if (hasRows) {
      if (group.columns !== undefined) {
        if (out.list(group.columns, 2, at + ".columns") && out.check(Array.isArray(group.rows) && group.rows.length > 0, at + ".rows", "needs rows")) {
          group.rows.forEach((row, i) => {
            out.check(Array.isArray(row) && row.length === group.columns.length && row.every(v => typeof v === "string" && v.trim()),
              at + ".rows[" + i + "]", "needs one text cell per column (" + group.columns.length + ")");
          });
        }
      } else if (out.records(group.rows, at + ".rows") && out.check(group.rows.length > 0, at, "needs rows")) {
        group.rows.forEach((row, i) => { for (const key of ["relation", "meaning", "units"]) out.text(row[key], at + "." + i + "." + key); });
      }
    }
  });
  figures.forEach(f => out.check(referenced.has(f.id), where + ".figures." + f.id, "declared but never used"));
}

// Weekly AP courses (content/weekly/ap/<course>.json) feed duplicates and coverage.
function weeklyItems(course) {
  const out = [];
  (course.weeks || []).forEach(week => {
    (week.examples || []).forEach((item, i) => out.push({ where: "week " + week.week + " example " + (i + 1), item, week }));
    (week.worksheets || []).forEach(sheet => (sheet.items || []).forEach(item => out.push({ where: "week " + week.week + " sheet " + sheet.id + " " + item.id, item, week })));
  });
  return out;
}

// Pages that show the marks must carry the exact disclaimer.
function disclaimerProblems(pagesDir) {
  const problems = [];
  if (!fs.existsSync(pagesDir)) return problems;
  for (const name of fs.readdirSync(pagesDir).filter(n => n.endsWith(".html")).sort()) {
    // Visible text: tags removed, so "AP<span>®</span>" still counts as the mark.
    const html = fs.readFileSync(path.join(pagesDir, name), "utf8").replace(/<[^>]*>/g, "").replace(/&reg;|&#174;|&#xae;/gi, "®").replace(/&amp;/g, "&");
    if (/AP®|Advanced Placement/.test(html) && !html.includes(A.DISCLAIMER)) problems.push(name + ": uses the AP® marks without the exact disclaimer");
  }
  const weekly = path.join(pagesDir, "lib", "weekly.js");
  if (fs.existsSync(weekly)) {
    const constant = /AP_DISCLAIMER\s*=\s*"([^"]+)"/.exec(fs.readFileSync(weekly, "utf8"));
    if (constant && constant[1] !== A.DISCLAIMER) problems.push("lib/weekly.js: AP_DISCLAIMER differs from the exact disclaimer");
  }
  return problems;
}
// The AP page's own copy: visible text in ap.html and string literals in app/ap*.js.
function pageClaimProblems(pagesDir) {
  const problems = [];
  const files = [path.join(pagesDir, "ap.html"), ...(fs.existsSync(path.join(pagesDir, "app")) ? fs.readdirSync(path.join(pagesDir, "app")).filter(n => /^ap(?:-[a-z-]+)?\.js$/.test(n)).map(n => path.join(pagesDir, "app", n)) : [])];
  for (const file of files.filter(f => fs.existsSync(f))) {
    const source = fs.readFileSync(file, "utf8");
    const texts = file.endsWith(".html") ? [source.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, " ")]
      : [...source.matchAll(/"((?:[^"\\\n]|\\.)*)"/g)].map(m => m[1]);
    texts.forEach(text => A.claimProblems(text).forEach(found => problems.push(path.basename(file) + `: banned claim (${found.claim}): "${found.sentence.slice(0, 100)}"`)));
  }
  return problems;
}

function loadSvgDirectory(directory, c, where) {
  const figures = new Map();
  if (!fs.existsSync(directory)) return figures;
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const name = entry.name;
    if (name === ".gitkeep") continue;
    if (!entry.isFile() || !name.endsWith(".svg") || !FIGURE_ID.test(name.slice(0, -4))) { c.fail(where, "unexpected entry " + name); continue; }
    const svg = fs.readFileSync(path.join(directory, name), "utf8");
    try { checkFigureSvg(svg, where + "/" + name); figures.set(name.slice(0, -4), svg); } catch (error) { c.fail(where + "/" + name, error.message); }
  }
  return figures;
}

// Loads and validates everything under a content root (or one course when
// `courseId` is given). Returns the parsed plan, assessments (figures carry
// their SVG), guides, references (with optional figures inlined), a report of
// what is pending, and every problem found.
function loadAp({ contentDir = path.join(ROOT, "content"), pagesDir = path.join(ROOT, "src"), complete = false, courseId } = {}) {
  const c = collector();
  const planFile = path.join(contentDir, "ap.json");
  const result = { plan: null, assessments: [], guides: [], references: [], pending: [], problems: c.problems, counts: {} };
  if (courseId !== undefined && !A.COURSES.includes(courseId)) {
    c.fail("ap", "unknown course " + courseId + " (expected one of " + A.COURSES.join(", ") + ")");
    return result;
  }
  if (!fs.existsSync(planFile)) { c.fail("content/ap.json", "missing"); return result; }
  const plan = readJson(planFile, c);
  validatePlan(plan, c);
  if (c.problems.length) return result;
  result.plan = plan;
  const targetCourses = courseId ? plan.courses.filter(course => course.id === courseId) : plan.courses;
  const targetIds = targetCourses.map(course => course.id);
  const apDir = path.join(contentDir, "ap");
  const ctx = { plan, figures: new Map(), usedFigures: new Set(), identities: new Map(), prompts: new Map(), nonFigurePrompts: new Map(), testedTopics: new Set() };
  for (const entry of fs.existsSync(apDir) ? fs.readdirSync(apDir, { withFileTypes: true }) : []) {
    c.check(entry.isDirectory() && ["assessments", "guides", "references", "figures"].includes(entry.name) || entry.name === ".gitkeep", "content/ap", "unexpected entry " + entry.name);
  }
  for (const id of targetIds) ctx.figures.set(id, loadSvgDirectory(path.join(apDir, "figures", id), c, "content/ap/figures/" + id));
  if (!courseId) {
    for (const group of ["assessments", "figures", "guides"]) {
      for (const name of fs.existsSync(path.join(apDir, group)) ? fs.readdirSync(path.join(apDir, group)) : []) c.check(A.COURSES.includes(name) || name === ".gitkeep", "content/ap/" + group, "unexpected entry " + name);
    }
  }
  // Weekly items first, so a test item repeating a worksheet item is reported at the test.
  const weeklyDir = path.join(contentDir, "weekly", "ap");
  const weekly = new Map();
  for (const id of targetIds) {
    const file = path.join(weeklyDir, id + ".json");
    if (!fs.existsSync(file)) continue;
    const course = readJson(file, c);
    if (!course) continue;
    weekly.set(id, course);
    const figureDir = path.join(contentDir, "weekly", "figures", "ap", id);
    const figureSvgs = (course.weeks || []).flatMap(week => (week.figures || []).map(f => {
      const svgFile = path.join(figureDir, f.id + ".svg");
      return { id: f.id, svg: fs.existsSync(svgFile) ? fs.readFileSync(svgFile, "utf8") : undefined };
    }));
    weeklyItems(course).forEach(({ where, item }) => {
      const identity = A.identity(item, figureSvgs);
      if (!ctx.identities.has(identity)) ctx.identities.set(identity, id + " weekly " + where);
      if (!ctx.prompts.has(A.normalized(item.prompt))) ctx.prompts.set(A.normalized(item.prompt), id + " weekly " + where);
    });
    c.claims(course, "weekly/ap/" + id);
  }
  for (const course of targetCourses) {
    const dir = path.join(apDir, "assessments", course.id);
    const expected = A.assessmentIds(course);
    for (const name of fs.existsSync(dir) ? fs.readdirSync(dir).filter(n => n !== ".gitkeep") : []) {
      if (!c.check(name.endsWith(".json") && expected.includes(name.slice(0, -5)), "content/ap/assessments/" + course.id, "unexpected file " + name)) continue;
      const file = path.join(dir, name);
      c.check(fs.statSync(file).size <= MAX_ASSESSMENT_BYTES, "content/ap/assessments/" + course.id + "/" + name, "exceeds 1 MB");
      const doc = readJson(file, c);
      if (!doc) continue;
      const before = c.problems.length;
      validateAssessment(doc, { courseId: course.id, id: name.slice(0, -5) }, ctx, c);
      if (c.problems.length === before) {
        const svgs = ctx.figures.get(course.id);
        result.assessments.push({ ...doc, ...(doc.figures ? { figures: doc.figures.map(f => ({ ...f, svg: svgs.get(f.id) })) } : {}) });
      }
    }
    const present = new Set(result.assessments.filter(d => d.courseId === course.id).map(d => d.id));
    expected.filter(id => !present.has(id)).forEach(id => result.pending.push(course.id + "/" + id));
    // Exam-prep guides named by the course's prep block.
    const guideDir = path.join(apDir, "guides", course.id);
    const guideIds = A.guideIds(course);
    const guides = new Set();
    for (const name of fs.existsSync(guideDir) ? fs.readdirSync(guideDir).filter(n => n !== ".gitkeep") : []) {
      if (!c.check(name.endsWith(".json") && guideIds.includes(name.slice(0, -5)), "content/ap/guides/" + course.id, "unexpected file " + name)) continue;
      const file = path.join(guideDir, name);
      c.check(fs.statSync(file).size <= MAX_ASSESSMENT_BYTES, "content/ap/guides/" + course.id + "/" + name, "exceeds 1 MB");
      const doc = readJson(file, c);
      if (!doc) continue;
      const before = c.problems.length;
      validateGuide(doc, { courseId: course.id, id: name.slice(0, -5) }, ctx, c);
      if (c.problems.length === before) {
        const svgs = ctx.figures.get(course.id);
        guides.add(doc.id);
        result.guides.push({ ...doc, ...(doc.figures ? { figures: doc.figures.map(f => ({ ...f, svg: svgs.get(f.id) })) } : {}) });
      }
    }
    guideIds.filter(id => !guides.has(id)).forEach(id => result.pending.push(course.id + "/guide/" + id));
    const refId = A.referenceId(course);
    if (refId) {
      const file = path.join(apDir, "references", refId + ".json");
      if (fs.existsSync(file)) {
        const ref = readJson(file, c);
        const before = c.problems.length;
        validateReference(ref, course, ctx, c);
        if (ref && c.problems.length === before) {
          const svgs = ctx.figures.get(course.id);
          result.references.push({ ...ref, ...(ref.figures ? { figures: ref.figures.map(f => ({ ...f, svg: svgs.get(f.id) })) } : {}) });
        }
      } else result.pending.push(course.id + "/reference");
    }
    // Coverage: every framework topic / editorial objective in at least one test item
    // (and in at least one weekly week when hasWeekly is true).
    const topics = plan.standards.filter(s => A.isAssessmentTopic(s, course.id, course)).map(s => s.id);
    const untested = topics.filter(t => !ctx.testedTopics.has(t));
    if (untested.length) result.pending.push(`${course.id}: ${untested.length} of ${topics.length} topics not yet in a test item`);
    if (complete && untested.length) c.fail(course.id, "topics without a test item: " + untested.slice(0, 10).join(", ") + (untested.length > 10 ? ", …" : ""));
    if (A.hasWeekly(course)) {
      const weeklyCourse = weekly.get(course.id);
      const taught = new Set(weeklyCourse ? (weeklyCourse.weeks || []).flatMap(w => w.standards || []) : []);
      const unweekly = topics.filter(t => !taught.has(t));
      if (!weeklyCourse) result.pending.push(course.id + ": weekly course not present");
      else if (unweekly.length) result.pending.push(`${course.id}: ${unweekly.length} topics not in any weekly week`);
      if (complete && unweekly.length) c.fail(course.id, "topics without a week: " + unweekly.slice(0, 10).join(", ") + (unweekly.length > 10 ? ", …" : ""));
    }
    // Courses with FR type rotation across unit tests (e.g. physics: each type >= 3 times).
    const rule = course.blueprints.unitTest.minTypeUsesAcrossUnitTests;
    if (rule) {
      const typeKeys = Object.keys(A.frTypePoints(course, course.blueprints.unitTest) || {});
      const types = result.assessments.filter(d => d.courseId === course.id && d.kind === "unit-test").flatMap(d => A.entries(d).filter(e => !A.isMc(e.item)).map(e => e.item.type));
      const short = typeKeys.filter(type => types.filter(t => t === type).length < rule);
      if (complete && short.length) c.fail(course.id, `unit tests need each free-response type at least ${rule} times; short: ${short.join(", ")}`);
    }
  }
  if (complete) result.pending.filter(p => /^[a-z0-9-]+\/(?:guide\/)?[a-z0-9-]+$/.test(p)).forEach(p => c.fail(p, "missing (required by --complete)"));
  // Figure files nobody uses.
  for (const [id, svgs] of ctx.figures) for (const fid of svgs.keys()) c.check(ctx.usedFigures.has(id + "/" + fid), "content/ap/figures/" + id + "/" + fid + ".svg", "orphan figure");
  disclaimerProblems(pagesDir).forEach(p => c.fail("pages", p));
  pageClaimProblems(pagesDir).forEach(p => c.fail("pages", p));
  result.counts = { assessments: result.assessments.length, guides: result.guides.length, references: result.references.length,
    mc: result.assessments.reduce((s, d) => s + A.counts(d).mc, 0), fr: result.assessments.reduce((s, d) => s + A.counts(d).fr, 0) };
  return result;
}

function main(argv = process.argv.slice(2)) {
  const pathOption = name => { const i = argv.indexOf(name); return i >= 0 ? path.resolve(argv[i + 1]) : undefined; };
  const stringOption = name => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  const complete = argv.includes("--complete");
  const courseId = stringOption("--course");
  const result = loadAp({ contentDir: pathOption("--content"), pagesDir: pathOption("--pages"), complete, courseId });
  if (result.problems.length) {
    console.error(`AP check failed: ${result.problems.length} problem(s).`);
    result.problems.slice(0, 25).forEach(p => console.error("  " + p));
    if (result.problems.length > 25) console.error(`  … and ${result.problems.length - 25} more`);
    return 1;
  }
  const { counts } = result;
  const scope = courseId ? `course ${courseId}` : `${result.plan.courses.length} courses`;
  console.log(`AP check passed: plan for ${scope}; ${counts.assessments} assessments (${counts.mc} MC, ${counts.fr} FR); ${counts.guides} guides; ${counts.references} references.`);
  if (!complete && result.pending.length) console.log(`Pending (fails only with --complete): ${result.pending.length} — ${result.pending.slice(0, 6).join("; ")}${result.pending.length > 6 ? "; …" : ""}`);
  return 0;
}

module.exports = { loadAp, validatePlan, validateAssessment, validateGuide, validateReference, disclaimerProblems, pageClaimProblems, hasMarkup, main };
if (require.main === module) process.exitCode = main();
