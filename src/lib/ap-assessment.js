/* Pure model for the AP® course pages: unit tests, practice exams, mixed
   multiple-choice sets and free-response sets (`liminal-ap-assessment` v1), their student and key
   projections, raw-point tallies, blueprint and answer-key checks; exam-prep
   guides (`liminal-ap-guide` v1) and the course's optional `prep` block in
   content/ap.json; the claims lint; and ap.html routing. No DOM access;
   loads in Node and the browser.

   Document: { format, version, courseId, id, kind, unitId?, title, author,
   directions, figures?: [{ id, alt, caption?, notToScale?, svg? }],
   stimuli?: [{ id, title?, text, figureIds? }],
   sections: [{ id, title, kind: "mc" | "fr", parts: [{ id, title?, minutes,
   calculator, directions, items }] }] }.
   A multiple-choice item: { id, prompt, choices[4], select?, key, rationale,
   distractorNotes?, topics, stimulusId?, figureIds?, answerFigureIds? }.
   A free-response item: { id, prompt, type?, context?, topics, stimulusId?,
   figureIds?, parts: [{ label, prompt, points, rubric: [{ points, criterion }],
   answer, steps, figureIds?, answerFigureIds? }] }.
   Field names shared with weekly worksheet items (prompt, choices, key,
   points, rubric, answer, steps, figureIds, answerFigureIds) keep their
   weekly meaning. Scores are raw points only: there is no conversion.

   A guide: { format, version, courseId, id, kind: "strategy" | "unit-review"
   | "fr-archetype", unitId? (unit reviews), title, author, summary, minutes,
   figures?, sections: [{ id, title, blocks }] }, where each block is one of
   GUIDE_BLOCKS: text { text }, list { items, ordered? }, table { caption?,
   head, rows }, rule { title, text, conditions? }, trap { text, fix }, model
   { prompt?, text }, example { prompt, answer, steps, figureIds? }, check
   { id, prompt, hint?, answer, steps, figureIds?, see? (the section to study
   when it is missed) }, figure { id }, links
   { items: [{ label, ref }] }. A ref names a page of the course: test:<id>,
   key:<id>, guide:<id>, unit:u<n> or week:<1–36>. */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("./assessment") : root.LiminalAssessment,
    node ? require("./assessment-adapters") : root.LiminalAssessmentAdapters);
  if (node) module.exports = api;
  else root.LiminalAp = api;
})(typeof window === "object" ? window : globalThis, function (Assessment, Adapters) {
  "use strict";
  const FORMAT = "liminal-ap-assessment";
  const REFERENCE_FORMAT = "liminal-ap-reference";
  const GUIDE_FORMAT = "liminal-ap-guide";
  const VERSION = 1;
  const DISCLAIMER = "AP® and Advanced Placement® are trademarks registered by the College Board, which is not affiliated with, and does not endorse, this website.";
  const GROUPS = [
    { id: "mathematics", label: "Mathematics" },
    { id: "computer-science", label: "Computer Science & Cybersecurity" },
    { id: "physics", label: "Physics" },
    { id: "sciences", label: "Biology, Chemistry & Environmental Science" },
    { id: "english", label: "English" },
    { id: "economics-business", label: "Economics & Business" },
    { id: "history-social", label: "History & Social Sciences" },
  ];
  const COURSE_META = [
    { id: "precalculus", group: "mathematics", topicPrefix: "PC", itemPrefix: "pc", topicStyle: "editorial", partOrder: ["graphing", "none"] },
    { id: "calculus-ab", group: "mathematics", topicPrefix: "AB", itemPrefix: "ab", topicStyle: "ced", partOrder: ["graphing", "none"] },
    { id: "calculus-bc", group: "mathematics", topicPrefix: "BC", itemPrefix: "bc", topicStyle: "editorial", partOrder: ["graphing", "none"] },
    { id: "statistics", group: "mathematics", topicPrefix: "ST", itemPrefix: "st", topicStyle: "editorial", partOrder: ["graphing"] },
    { id: "computer-science-principles", group: "computer-science", topicPrefix: "CSP", itemPrefix: "csp", topicStyle: "editorial", partOrder: ["none"] },
    { id: "computer-science-a", group: "computer-science", topicPrefix: "CSA", itemPrefix: "csa", topicStyle: "editorial", partOrder: ["none"] },
    { id: "cybersecurity", group: "computer-science", topicPrefix: "CYB", itemPrefix: "cyb", topicStyle: "editorial", partOrder: ["none"] },
    { id: "physics-1", group: "physics", topicPrefix: "P1", itemPrefix: "p1", topicStyle: "ced", partOrder: ["any"] },
    { id: "physics-2", group: "physics", topicPrefix: "P2", itemPrefix: "p2", topicStyle: "editorial", partOrder: ["any"] },
    { id: "physics-c-mechanics", group: "physics", topicPrefix: "CM", itemPrefix: "cm", topicStyle: "ced", partOrder: ["any"] },
    { id: "physics-c-em", group: "physics", topicPrefix: "EM", itemPrefix: "em", topicStyle: "editorial", partOrder: ["any"] },
    { id: "biology", group: "sciences", topicPrefix: "BIO", itemPrefix: "bio", topicStyle: "editorial", partOrder: ["scientific"] },
    { id: "chemistry", group: "sciences", topicPrefix: "CH", itemPrefix: "ch", topicStyle: "editorial", partOrder: ["any"] },
    { id: "environmental-science", group: "sciences", topicPrefix: "ES", itemPrefix: "es", topicStyle: "editorial", partOrder: ["scientific"] },
    { id: "english-language", group: "english", topicPrefix: "ELANG", itemPrefix: "elang", topicStyle: "editorial", partOrder: ["none"] },
    { id: "english-literature", group: "english", topicPrefix: "ELIT", itemPrefix: "elit", topicStyle: "editorial", partOrder: ["none"] },
    { id: "macroeconomics", group: "economics-business", topicPrefix: "MAC", itemPrefix: "mac", topicStyle: "editorial", choiceCount: 5, partOrder: ["four-function"] },
    { id: "microeconomics", group: "economics-business", topicPrefix: "MIC", itemPrefix: "mic", topicStyle: "editorial", choiceCount: 5, partOrder: ["four-function"] },
    { id: "business-personal-finance", group: "economics-business", topicPrefix: "BPF", itemPrefix: "bpf", topicStyle: "editorial", partOrder: ["any"] },
    { id: "psychology", group: "history-social", topicPrefix: "PSY", itemPrefix: "psy", topicStyle: "editorial", partOrder: ["none"] },
    { id: "us-government", group: "history-social", topicPrefix: "USGOV", itemPrefix: "usgov", topicStyle: "editorial", partOrder: ["none"] },
    { id: "comparative-government", group: "history-social", topicPrefix: "CGOV", itemPrefix: "cgov", topicStyle: "editorial", partOrder: ["none"] },
    { id: "human-geography", group: "history-social", topicPrefix: "HG", itemPrefix: "hg", topicStyle: "editorial", choiceCount: 5, partOrder: ["none"] },
    { id: "us-history", group: "history-social", topicPrefix: "USH", itemPrefix: "ush", topicStyle: "editorial", partOrder: ["none", "none"] },
    { id: "world-history", group: "history-social", topicPrefix: "WH", itemPrefix: "wh", topicStyle: "editorial", partOrder: ["none", "none"] },
    { id: "european-history", group: "history-social", topicPrefix: "EH", itemPrefix: "eh", topicStyle: "editorial", partOrder: ["none", "none"] },
  ];
  const COURSES = COURSE_META.map(c => c.id);
  const TOPIC_PREFIX = Object.fromEntries(COURSE_META.map(c => [c.id, c.topicPrefix]));
  const ITEM_PREFIX = Object.fromEntries(COURSE_META.map(c => [c.id, c.itemPrefix]));
  const COURSE_GROUP = Object.fromEntries(COURSE_META.map(c => [c.id, c.group]));
  const COURSE_TOPIC_STYLE = Object.fromEntries(COURSE_META.map(c => [c.id, c.topicStyle]));
  const COURSE_CHOICE_COUNT = Object.fromEntries(COURSE_META.map(c => [c.id, c.choiceCount || 4]));
  // Default order calculator policies take within Section II when a course record omits exam.sections.
  const COURSE_PART_ORDER = Object.fromEntries(COURSE_META.map(c => [c.id, c.partOrder]));
  const GROUP_IDS = GROUPS.map(g => g.id);
  const PREFIXES = new Set(COURSE_META.map(c => c.topicPrefix));
  const LETTERS = ["A", "B", "C", "D"];
  const ALL_LETTERS = ["A", "B", "C", "D", "E"];
  const CALCULATOR = {
    none: "No calculator",
    "four-function": "Four-function calculator",
    scientific: "Four-function or scientific calculator",
    graphing: "Graphing calculator",
    any: "Calculator allowed",
  };
  const FR_TYPES = {
    MR: "Mathematical Routines",
    TBR: "Translation Between Representations",
    EDA: "Experimental Design and Analysis",
    QQT: "Qualitative/Quantitative Translation",
    FC: "Function Concepts",
    MNPC: "Modeling a Non-Periodic Context",
    MPC: "Modeling a Periodic Context",
    SM: "Symbolic Manipulations",
    P12: "Exploring & Collecting Data",
    P34: "Probability & Distributions",
    INF: "Statistical Inference",
    MF: "Multi-Focus Synthesis",
    MCS: "Methods and Control Structures",
    CD: "Class Design",
    AL: "Data Analysis with ArrayList",
    "2DA": "2D Array",
    WR: "Create PT Written Response",
    DSA: "Device Security Analysis",
    LONG: "Long Free Response",
    SHORT: "Short Free Response",
    DI: "Design an Investigation",
    AQD: "Analyze an Environmental Problem and Propose a Solution",
    APPS: "Analyze an Environmental Problem and Propose a Solution Doing Calculations",
    SYN: "Synthesis Essay",
    RA: "Rhetorical Analysis Essay",
    ARG: "Argument Essay",
    POE: "Poetry Analysis Essay",
    PRO: "Prose Fiction Analysis Essay",
    LA: "Literary Argument Essay",
    AAQ: "Article Analysis Question",
    EBQ: "Evidence-Based Question",
    CA: "Concept Application",
    QA: "Quantitative Analysis",
    SCOTUS: "SCOTUS Comparison",
    CON: "Conceptual Analysis",
    COMP: "Comparative Analysis",
    FRNS: "Free Response (No Stimulus)",
    FR1S: "Free Response (One Stimulus)",
    FR2S: "Free Response (Two Stimuli)",
    SAQ: "Short-Answer Question",
    DBQ: "Document-Based Question",
    LEQ: "Long Essay Question",
    BCV: "Business Canvas Validation",
    CASE: "Business and Personal Finance Case Analysis",
  };
  const KIND_LABEL = { "unit-test": "Unit test", "practice-exam": "Practice exam", "mixed-set": "Mixed set", "fr-set": "Free-response set" };
  const GUIDE_KINDS = { strategy: "Exam strategy", "unit-review": "Unit review", "fr-archetype": "Free-response workshop" };
  const GUIDE_BLOCKS = ["text", "list", "table", "rule", "trap", "model", "example", "check", "figure", "links"];
  const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
  // Practice exams beyond the course's own (week 33) are forms b, c, …;
  // mixed multiple-choice sets are mixed-<n>; free-response sets are
  // fr-<archetype>.
  const PRACTICE_EXAM_ID = /^practice-exam(?:-[b-z])?$/;
  const MIXED_SET_ID = /^mixed-[1-9][0-9]?$/;
  const FR_SET_ID = /^fr-[a-z0-9]+(?:-[a-z0-9]+)*$/;
  // Key balance: each letter keys 15–35% of 4-choice (or 10–30% of 5-choice)
  // multiple-choice key slots, and the key is the unique longest choice in at
  // most 40% of single-select items.
  const KEY_SHARE = [0.15, 0.35];
  const KEY_SHARE_5 = [0.10, 0.30];
  const LONGEST_SHARE = 0.4;
  // Two- to five-character prefix, unit 1–15, then either a numeric CED topic
  // (AB.1.2, P2.9.1) or an uppercase editorial-objective slug (BC.10.ENDPOINT_TESTS).
  const TOPIC_RE = /^([A-Z][A-Z0-9]{1,4})\.([1-9]|1[0-5])\.([1-9][0-9]*|[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*)$/;

  function own(object, key) { return !!object && Object.prototype.hasOwnProperty.call(object, key); }
  function isMc(item) { return !!item && Array.isArray(item.choices); }
  function isCalculus(courseId) { return courseId === "calculus-ab" || courseId === "calculus-bc"; }
  function itemSelect(item) { return Number.isInteger(item && item.select) && item.select > 1 ? item.select : 1; }
  function itemKeyLetters(item) {
    if (!item) return [];
    if (Array.isArray(item.key)) return item.key.slice();
    return typeof item.key === "string" ? [item.key] : [];
  }
  function formatKey(key) { return Array.isArray(key) ? key.join(", ") : String(key || ""); }
  function calculatorLabel(policy) { return own(CALCULATOR, policy) ? CALCULATOR[policy] : ""; }
  function kindLabel(kind) { return own(KIND_LABEL, kind) ? KIND_LABEL[kind] : ""; }
  function guideKindLabel(kind) { return own(GUIDE_KINDS, kind) ? GUIDE_KINDS[kind] : ""; }
  function frTypeLabel(type, course) {
    if (course && course.frTypes && own(course.frTypes, type)) {
      const entry = course.frTypes[type];
      return typeof entry === "string" ? entry : (entry && entry.label) || "";
    }
    return own(FR_TYPES, type) ? FR_TYPES[type] : "";
  }
  function referenceId(course) {
    if (!course || !course.reference) return null;
    return typeof course.reference === "string" ? course.reference : (course.reference.id || null);
  }
  function referenceLabel(course) {
    if (!course || !course.reference) return "";
    return typeof course.reference === "object" && course.reference.label ? course.reference.label : "Formula reference";
  }
  function hasWeekly(course) { return !!course && course.hasWeekly !== false; }
  function assessedUnits(course) { return (course && course.units || []).filter(u => u.unit !== null && u.assessed !== false); }
  function courseGroup(course) {
    if (!course) return "";
    if (typeof course === "string") return own(COURSE_GROUP, course) ? COURSE_GROUP[course] : "";
    return course.group || (own(COURSE_GROUP, course.id) ? COURSE_GROUP[course.id] : "");
  }
  function frTypePoints(course, blueprint) {
    if (blueprint && blueprint.frTypes && typeof blueprint.frTypes === "object") return blueprint.frTypes;
    if (course && course.frTypes && typeof course.frTypes === "object") {
      return Object.fromEntries(Object.entries(course.frTypes).map(([code, meta]) => [code, typeof meta === "number" ? meta : meta.points]));
    }
    return null;
  }
  function frTypeMinutes(course, rule) {
    if (rule && rule.minutesByType && typeof rule.minutesByType === "object") return rule.minutesByType;
    if (course && course.frTypes && typeof course.frTypes === "object") {
      return Object.fromEntries(Object.entries(course.frTypes).map(([code, meta]) => [code, meta && meta.minutes]));
    }
    return null;
  }
  function choiceCountFor(courseOrDoc) {
    if (!courseOrDoc) return 4;
    if (typeof courseOrDoc === "string") return own(COURSE_CHOICE_COUNT, courseOrDoc) ? COURSE_CHOICE_COUNT[courseOrDoc] : 4;
    if (courseOrDoc.choiceCount === 4 || courseOrDoc.choiceCount === 5) return courseOrDoc.choiceCount;
    if (courseOrDoc.id && own(COURSE_CHOICE_COUNT, courseOrDoc.id)) return COURSE_CHOICE_COUNT[courseOrDoc.id];
    if (courseOrDoc.courseId && own(COURSE_CHOICE_COUNT, courseOrDoc.courseId)) return COURSE_CHOICE_COUNT[courseOrDoc.courseId];
    if (Array.isArray(courseOrDoc.sections)) {
      const firstMc = entries(courseOrDoc).map(e => e.item).find(isMc);
      if (firstMc && firstMc.choices.length === 5) return 5;
    }
    return 4;
  }
  function lettersFor(courseOrDoc) {
    return ALL_LETTERS.slice(0, choiceCountFor(courseOrDoc));
  }
  function frExamPolicies(course) {
    const sections = course && course.exam && Array.isArray(course.exam.sections) ? course.exam.sections : null;
    const sec2 = sections && sections.find(s => s.id === "II");
    if (sec2 && Array.isArray(sec2.parts) && sec2.parts.length) {
      const policies = sec2.parts.map(p => p.calculator).filter(Boolean);
      if (policies.length) return policies;
    }
    return course && own(COURSE_PART_ORDER, course.id) ? COURSE_PART_ORDER[course.id].slice() : [];
  }
  function frPartOrder(course) {
    const seen = [];
    frExamPolicies(course).forEach(p => { if (!seen.includes(p)) seen.push(p); });
    return seen;
  }
  function isSubsequence(sub, seq) {
    let i = 0;
    for (const value of seq) if (i < sub.length && sub[i] === value) i += 1;
    return i === sub.length;
  }

  // Handles 2–3 letter prefixes across all 13 courses, units 1–15, and both
  // CED numeric (AB.1.2, P2.9.1) and editorial-objective (BC.10.ENDPOINT_TESTS,
  // ST.1.EXPLORE_ONE_VAR) IDs. BC stays editorial-only within units 1–10.
  function topicUnit(topic) {
    const match = TOPIC_RE.exec(String(topic || ""));
    if (!match || !PREFIXES.has(match[1])) return null;
    const prefix = match[1], unit = Number(match[2]), tail = match[3];
    if (prefix === "BC" && (/^\d+$/.test(tail) || unit > 10)) return null;
    return unit;
  }
  function isAssessmentTopic(standard, courseId, course) {
    if (!standard || !own(TOPIC_PREFIX, courseId) || typeof standard.id !== "string") return false;
    const prefix = (course && course.topicPrefix) || TOPIC_PREFIX[courseId];
    if (!standard.id.startsWith(prefix + ".") || topicUnit(standard.id) === null) return false;
    const style = (course && course.topicStyle) || COURSE_TOPIC_STYLE[courseId];
    const tail = standard.id.slice(standard.id.indexOf(".", prefix.length + 1) + 1);
    if (style === "editorial") return standard.kind === "editorial-objective" && /^[A-Z]/.test(tail);
    return standard.kind === "content" && /^\d+$/.test(tail);
  }
  function topicsForUnit(plan, courseId, unit) {
    const course = (plan && plan.courses || []).find(c => c.id === courseId) || null;
    return (plan && plan.standards || []).filter(standard => isAssessmentTopic(standard, courseId, course) && topicUnit(standard.id) === unit);
  }
  // An item counts toward the unit of its first (primary) topic.
  function primaryUnit(item) { return item && Array.isArray(item.topics) ? topicUnit(item.topics[0]) : null; }
  function assessmentId(kind, unit) { return kind === "practice-exam" ? "practice-exam" : "unit-" + unit; }
  // The ID segment an assessment's items and figures carry: unit-3 → u3,
  // practice-exam → pe, practice-exam-b → peb, mixed-2 → mixed-2, fr-polar →
  // fr-polar. A guide's checks and figures carry the guide ID itself.
  function segment(id) {
    const value = String(id || "");
    const unit = /^unit-([1-9][0-9]?)$/.exec(value);
    if (unit) return "u" + unit[1];
    if (PRACTICE_EXAM_ID.test(value)) return "pe" + value.slice("practice-exam-".length);
    return MIXED_SET_ID.test(value) || FR_SET_ID.test(value) ? value : "";
  }

  // The optional `prep` block of a course in content/ap.json names the extra
  // practice-exam forms (`exams`, form A being the course's own), mixed
  // multiple-choice sets (`mixed`), the strategy guides, one review guide per
  // assessed content unit (`reviews`: review-u<n>), and the free-response
  // workshop (`workshop`: each fr-<archetype> ID is both a guide and its
  // practice set), plus review plans of sessions and tasks.
  function prepOf(course) { return course && course.prep && typeof course.prep === "object" ? course.prep : null; }
  function ids(list, key) { return (Array.isArray(list) ? list : []).map(entry => key && entry && typeof entry === "object" ? entry[key] : entry).filter(id => typeof id === "string"); }
  function examIds(course) {
    const prep = prepOf(course);
    const formA = (course && course.units || []).some(u => u.test === "practice-exam") ? ["practice-exam"] : [];
    return [...new Set([...formA, ...ids(prep && prep.exams, "id")])];
  }
  function mixedIds(course) { const prep = prepOf(course); return ids(prep && prep.mixed); }
  function setIds(course) { const prep = prepOf(course); return ids(prep && prep.workshop); }
  function assessmentIds(course) {
    return [...new Set([...(course && course.units || []).map(u => u.test).filter(Boolean), ...examIds(course), ...mixedIds(course), ...setIds(course)])];
  }
  // The kind an assessment ID has in its course: what the plan says it is.
  function assessmentKind(course, id) {
    if (!assessmentIds(course).includes(id)) return null;
    if (/^unit-/.test(id)) return "unit-test";
    if (PRACTICE_EXAM_ID.test(id)) return "practice-exam";
    if (MIXED_SET_ID.test(id)) return "mixed-set";
    return FR_SET_ID.test(id) ? "fr-set" : null;
  }
  function guideIds(course) {
    const prep = prepOf(course);
    return prep ? [...new Set([...ids(prep.strategy), ...ids(prep.reviews), ...ids(prep.workshop)])] : [];
  }
  function guideKind(course, id) {
    const prep = prepOf(course);
    if (!prep || !guideIds(course).includes(id)) return null;
    if (ids(prep.workshop).includes(id)) return "fr-archetype";
    if (ids(prep.reviews).includes(id)) return "unit-review";
    return "strategy";
  }
  // Self-checks in reading order, numbered from 1 as printed.
  function guideChecks(doc) {
    const out = [];
    (doc && Array.isArray(doc.sections) ? doc.sections : []).forEach(section => (Array.isArray(section && section.blocks) ? section.blocks : [])
      .forEach(block => { if (block && block.type === "check") out.push({ section, block, number: out.length + 1 }); }));
    return out;
  }
  // test:<assessment>, key:<assessment>, guide:<guide>, unit:u<n>, week:<n>.
  const REF = /^(test|key|guide|unit|week):([a-z0-9-]+)$/;
  function parseRef(ref) { const match = REF.exec(String(ref || "")); return match ? { kind: match[1], id: match[2] } : null; }
  function refHref(courseId, ref) {
    const parsed = parseRef(ref);
    if (!parsed || !COURSES.includes(courseId)) return "";
    if (parsed.kind === "week") return /^[1-9][0-9]?$/.test(parsed.id) && Number(parsed.id) <= 36 ? "weeks.html#ap/" + courseId + "/" + parsed.id : "";
    return route(courseId, { test: "student", key: "key", guide: "guide", unit: "unit" }[parsed.kind], parsed.id);
  }
  function itemPoints(item) {
    return item ? Assessment.maximum(Adapters.apItem(item).scoring) : 0;
  }
  function rubricPoints(rubric) { return (Array.isArray(rubric) ? rubric : []).reduce((sum, row) => sum + (Number.isInteger(row.points) ? row.points : 0), 0); }

  // Every item in reading order with its printed number: multiple choice is
  // numbered 1…n across Section I, free response 1…m across Section II.
  function entries(doc) {
    return Assessment.entries(Adapters.apDocument(doc)).map(entry => ({
      section: entry.section.source, part: entry.part.source, item: entry.item.source, number: entry.number,
    }));
  }
  function minutes(doc) { return Assessment.totals(Adapters.apDocument(doc)).minutes; }
  function counts(doc) {
    const model = Adapters.apDocument(doc), list = Assessment.entries(model), total = Assessment.totals(model);
    const mc = list.filter(entry => entry.item.scoring.kind === "binary").length;
    return { mc, fr: total.items - mc, minutes: total.minutes, points: total.points };
  }

  // Maximum raw points by section and by unit (primary topic). A tally is a
  // record of raw points earned; it is never converted to a score.
  function tally(doc) {
    const model = Adapters.apDocument(doc), list = Assessment.entries(model);
    const bySection = new Map(Assessment.groupTotals(list, entry => entry.section.id).map(row => [row.key, row]));
    const sections = model.sections.map(section => {
      const row = bySection.get(section.id) || { items: 0, points: 0 };
      return { id: section.id, title: section.source.title, kind: section.source.kind, items: row.items, points: row.points };
    });
    const units = Assessment.groupTotals(list, entry => primaryUnit(entry.item.source))
      .map(row => ({ unit: row.key, items: row.items, points: row.points })).sort((a, b) => (a.unit || 0) - (b.unit || 0));
    const total = Assessment.totals(model);
    return { sections, units, total: { items: total.items, points: total.points } };
  }
  // Raw points earned from recorded responses: { mc: { <number>: "B" | ["A", "C"] },
  // fr: { <itemId>: { <label>: points } } }. Unanswered counts as zero.
  function rawPoints(doc, responses = {}) {
    const result = tally(doc);
    const list = Assessment.entries(Adapters.apDocument(doc));
    const outcomes = list.map(({ item, number }) => Assessment.outcome(item.scoring,
      item.scoring.kind === "binary" ? responses.mc && responses.mc[number] : responses.fr && responses.fr[item.source.id]));
    const earned = new Map(Assessment.groupTotals(list, entry => entry.section.id, outcomes).map(row => [row.key, row.earned]));
    const byUnit = new Map(Assessment.groupTotals(list, entry => primaryUnit(entry.item.source), outcomes).map(row => [row.key, row.earned]));
    return { sections: result.sections.map(s => ({ id: s.id, title: s.title, earned: earned.get(s.id) || 0, points: s.points })),
      units: result.units.map(u => ({ unit: u.unit, earned: byUnit.get(u.unit) || 0, points: u.points })) };
  }

  function copyFigure(figure) {
    return { id: figure.id, alt: figure.alt, ...(figure.caption ? { caption: figure.caption } : {}),
      ...(figure.notToScale === true ? { notToScale: true } : {}), ...(typeof figure.svg === "string" ? { svg: figure.svg } : {}) };
  }
  function copyStimulus(stimulus) {
    return { id: stimulus.id, ...(stimulus.title ? { title: stimulus.title } : {}), text: stimulus.text,
      ...(Array.isArray(stimulus.figureIds) && stimulus.figureIds.length ? { figureIds: stimulus.figureIds.slice() } : {}) };
  }
  function figureRefs(item) {
    return [...(item.figureIds || []), ...(item.answerFigureIds || []), ...(item.parts || []).flatMap(p => [...(p.figureIds || []), ...(p.answerFigureIds || [])])];
  }
  function project(doc, key) {
    const { sections } = Assessment.project(Adapters.apDocument(doc), key);
    const allItems = sections.flatMap(s => s.parts.flatMap(p => p.items));
    const usedStimuli = new Set(allItems.map(i => i.stimulusId).filter(Boolean));
    const stimuli = (doc.stimuli || []).filter(s => s && usedStimuli.has(s.id)).map(copyStimulus);
    const used = new Set([...allItems.flatMap(figureRefs), ...stimuli.flatMap(s => s.figureIds || [])]);
    const figures = (doc.figures || []).filter(f => used.has(f.id)).map(copyFigure);
    const result = tally(doc);
    return { format: key ? "liminal-ap-answer-key" : "liminal-ap-student-booklet", version: VERSION,
      courseId: doc.courseId, id: doc.id, kind: doc.kind, ...(doc.unitId ? { unitId: doc.unitId } : {}), title: doc.title,
      directions: doc.directions, ...(stimuli.length ? { stimuli } : {}), sections, ...(figures.length ? { figures } : {}),
      answerSheet: answerSheet(doc),
      tally: key ? result : { sections: result.sections, total: result.total } };
  }
  function studentCopy(doc) { return project(doc, false); }
  function keyCopy(doc) { return project(doc, true); }
  // The separate answer sheet: a bubble row per multiple-choice question and
  // the free-response parts, which are answered in the booklet's workspace.
  function answerSheet(doc) {
    const list = entries(doc);
    const defaultLetters = lettersFor(doc);
    return { mc: list.filter(e => isMc(e.item)).map(e => {
        const count = e.item.choices.length === 4 || e.item.choices.length === 5 ? e.item.choices.length : defaultLetters.length;
        return { number: e.number, section: e.section.id, part: e.part.id, letters: ALL_LETTERS.slice(0, count),
          ...(itemSelect(e.item) > 1 ? { select: itemSelect(e.item) } : {}) };
      }),
      fr: list.filter(e => !isMc(e.item)).map(e => ({ number: e.number, section: e.section.id, part: e.part.id, labels: e.item.parts.map(p => p.label), points: itemPoints(e.item) })) };
  }

  // Answer-key tells across one test's multiple choice (supports both single-select
  // and multi-select choose-2 items, and 4-choice A–D or 5-choice A–E courses).
  function keyBalance(doc, course) {
    const mc = entries(doc).map(e => e.item).filter(isMc);
    const activeLetters = lettersFor(course || doc);
    const bounds = activeLetters.length === 5 ? KEY_SHARE_5 : KEY_SHARE;
    const letters = Object.fromEntries(activeLetters.map(l => [l, 0]));
    let longest = 0;
    let singleCount = 0;
    let slots = 0;
    mc.forEach(item => {
      const keyedLetters = itemKeyLetters(item);
      keyedLetters.forEach(letter => {
        if (own(letters, letter)) { letters[letter] += 1; slots += 1; }
      });
      if (itemSelect(item) === 1 && keyedLetters.length === 1) {
        singleCount += 1;
        const lengths = item.choices.map(c => String(c).trim().length);
        const keyed = lengths[activeLetters.indexOf(keyedLetters[0])];
        if (keyed !== undefined && lengths.filter(n => n >= keyed).length === 1) longest += 1;
      }
    });
    const problems = [];
    if (slots) {
      const loPct = Math.round(bounds[0] * 100), hiPct = Math.round(bounds[1] * 100);
      activeLetters.forEach(l => {
        const share = letters[l] / slots;
        if (share < bounds[0] || share > bounds[1]) {
          problems.push(`key ${l} is ${letters[l]} of ${slots} multiple-choice items; keep each letter between ${loPct}% and ${hiPct}%`);
        }
      });
    }
    if (singleCount && longest / singleCount > LONGEST_SHARE) {
      problems.push(`the key is the unique longest choice in ${longest} of ${singleCount} items; keep it at or below 40%`);
    }
    return { total: mc.length, slots, letters, longest, problems };
  }

  // Blueprint problems for one document against its course plan (content/ap.json).
  function blueprintProblems(doc, course) {
    const problems = [];
    if (!course || !course.blueprints) return ["no course blueprint for " + (doc && doc.courseId)];
    if (doc.kind === "fr-set") return frSetProblems(doc, course);
    if (doc.kind === "mixed-set") return mixedSetProblems(doc, course);
    const exam = doc.kind === "practice-exam";
    const blueprint = exam ? course.blueprints.practiceExam : course.blueprints.unitTest;
    const shape = exam ? course.exam.sections.map(s => ({ id: s.id, kind: s.id === "I" ? "mc" : "fr", parts: s.parts })) : blueprint.sections;
    const label = doc.id + ": ";
    if (doc.sections.length !== shape.length) problems.push(label + `expected ${shape.length} sections, found ${doc.sections.length}`);
    shape.forEach((expected, i) => {
      const section = doc.sections[i];
      if (!section) return;
      if (section.id !== expected.id || section.kind !== expected.kind) problems.push(label + `section ${i + 1} should be ${expected.id} (${expected.kind})`);
      if (section.parts.length !== expected.parts.length) { problems.push(label + `section ${expected.id} needs ${expected.parts.length} parts`); return; }
      expected.parts.forEach((want, j) => {
        const part = section.parts[j];
        const where = label + `section ${expected.id} part ${want.id}`;
        if (part.id !== want.id) problems.push(where + ` is labeled ${part.id}`);
        if (part.items.length !== want.questions) problems.push(where + ` has ${part.items.length} questions; the blueprint has ${want.questions}`);
        if (part.calculator !== want.calculator) problems.push(where + ` calculator is ${part.calculator}; the blueprint has ${want.calculator}`);
        if (Number.isInteger(want.minutes) && part.minutes !== want.minutes) problems.push(where + ` is ${part.minutes} minutes; the exam allows ${want.minutes}`);
        part.items.forEach(item => { if (isMc(item) !== (expected.kind === "mc")) problems.push(where + ` holds the wrong item kind: ${item.id}`); });
        if (want.frTypeCounts && typeof want.frTypeCounts === "object") {
          Object.entries(want.frTypeCounts).forEach(([type, count]) => {
            const got = part.items.filter(item => !isMc(item) && item.type === type).length;
            if (got !== count) problems.push(where + ` needs ${count} ${type} free-response question${count === 1 ? "" : "s"}; found ${got}`);
          });
        }
      });
    });
    if (!exam && Array.isArray(blueprint.minutes)) {
      const total = minutes(doc);
      if (total < blueprint.minutes[0] || total > blueprint.minutes[1]) problems.push(label + `takes ${total} minutes; unit tests take ${blueprint.minutes[0]}–${blueprint.minutes[1]}`);
    }
    const items = entries(doc).map(e => e.item);
    const mcItems = items.filter(isMc);
    const fr = items.filter(item => !isMc(item));
    if (Number.isInteger(blueprint.multiSelectCount)) {
      const multiCount = mcItems.filter(item => itemSelect(item) === 2).length;
      if (multiCount !== blueprint.multiSelectCount) {
        problems.push(label + `has ${multiCount} multi-select multiple-choice questions; the blueprint has ${blueprint.multiSelectCount}`);
      }
    }
    const typed = frTypePoints(course, blueprint);
    const usesTypes = !!(blueprint.frTypes || blueprint.frTypeCounts || blueprint.distinctFrTypes || blueprint.oneOfEachFrType || (course.frTypes && !Number.isInteger(blueprint.frPoints)));
    fr.forEach(item => {
      const points = itemPoints(item);
      if (Number.isInteger(blueprint.frPoints) && points !== blueprint.frPoints) problems.push(label + `${item.id} is worth ${points} points; free response is worth ${blueprint.frPoints}`);
      if (usesTypes && typed) {
        if (!own(typed, item.type)) problems.push(label + `${item.id} needs a free-response type (${Object.keys(typed).join(", ")})`);
        else if (points !== typed[item.type]) problems.push(label + `${item.id} (${item.type}) is worth ${points} points; that type is worth ${typed[item.type]}`);
      } else if (item.type !== undefined) problems.push(label + `${item.id} has an unexpected free-response type`);
    });
    const types = fr.map(item => item.type);
    if (blueprint.distinctFrTypes && new Set(types).size !== types.length) problems.push(label + "free-response types must differ");
    if (blueprint.oneOfEachFrType && typed && Object.keys(typed).some(type => types.filter(t => t === type).length !== 1)) problems.push(label + "needs exactly one free-response question of each type");
    if (blueprint.frTypeCounts && typeof blueprint.frTypeCounts === "object") {
      Object.entries(blueprint.frTypeCounts).forEach(([type, want]) => {
        const got = types.filter(t => t === type).length;
        if (got !== want) problems.push(label + `needs ${want} ${type} free-response question${want === 1 ? "" : "s"}; found ${got}`);
      });
    }
    if (Number.isInteger(blueprint.minContextFr) && fr.filter(item => item.context === true).length < blueprint.minContextFr) problems.push(label + `needs at least ${blueprint.minContextFr} free-response questions in real-world contexts`);
    if (exam) {
      const byUnit = {};
      mcItems.forEach(item => { const unit = primaryUnit(item); byUnit[unit] = (byUnit[unit] || 0) + 1; });
      const want = blueprint.mcByUnit;
      new Set([...Object.keys(want), ...Object.keys(byUnit)]).forEach(unit => {
        if ((byUnit[unit] || 0) !== (want[unit] || 0)) problems.push(label + `unit ${unit} has ${byUnit[unit] || 0} multiple-choice questions; the blueprint has ${want[unit] || 0}`);
      });
    } else {
      const tested = Number(String(doc.unitId || "").slice(1));
      items.forEach(item => {
        if (primaryUnit(item) !== tested) problems.push(label + `${item.id}'s first topic must be in unit ${tested}`);
        (item.topics || []).forEach(topic => { if (topicUnit(topic) > tested) problems.push(label + `${item.id} uses later topic ${topic}`); });
      });
    }
    return problems;
  }

  // A free-response set: one Section II whose parts keep the exam's calculator
  // order, at the exam's pace per question (either uniform `minutesPerQuestion`
  // or typed `minutesByType` / `course.frTypes`). When `singleType` is set
  // (or legacy `frTypes` without `singleType: false`), every item shares one type.
  function frSetProblems(doc, course) {
    const problems = [], label = doc.id + ": ", rule = course.blueprints.frSet;
    if (!rule) return [label + "the course has no free-response set blueprint"];
    const section = doc.sections[0];
    if (doc.sections.length !== 1 || !section || section.id !== "II" || section.kind !== "fr") return [label + "a free-response set is one section II of kind fr"];
    const examPolicies = frExamPolicies(course);
    const policies = section.parts.map(part => part.calculator);
    if (section.parts.some((part, i) => part.id !== String.fromCharCode(65 + i))) problems.push(label + "parts are A, B, … in order");
    if (!policies.length || !isSubsequence(policies, examPolicies)) {
      problems.push(label + "parts must follow the exam's order (" + examPolicies.join(", then ") + ")");
    }
    const typed = frTypePoints(course, rule);
    const usesTypes = !!(rule.frTypes || rule.minutesByType || rule.singleType || (course.frTypes && !Number.isInteger(rule.frPoints)));
    const minutesMap = usesTypes ? frTypeMinutes(course, rule) : null;
    const pace = item => minutesMap ? (own(minutesMap, item.type) ? minutesMap[item.type] : 0) : rule.minutesPerQuestion;
    section.parts.forEach(part => {
      const want = part.items.reduce((sum, item) => sum + pace(item), 0);
      if (part.minutes !== want) problems.push(label + `part ${part.id} is ${part.minutes} minutes; ${part.items.length} questions take ${want}`);
    });
    const items = section.parts.flatMap(part => part.items);
    if (items.length < rule.questions[0] || items.length > rule.questions[1]) problems.push(label + `has ${items.length} questions; sets hold ${rule.questions[0]}–${rule.questions[1]}`);
    items.forEach(item => {
      if (isMc(item)) problems.push(label + item.id + " is multiple choice; sets hold free response only");
      else if (usesTypes && typed) {
        if (!own(typed, item.type)) problems.push(label + `${item.id} needs a free-response type (${Object.keys(typed).join(", ")})`);
        else if (itemPoints(item) !== typed[item.type]) problems.push(label + `${item.id} (${item.type}) is worth ${itemPoints(item)} points; that type is worth ${typed[item.type]}`);
      } else if (itemPoints(item) !== rule.frPoints) problems.push(label + `${item.id} is worth ${itemPoints(item)} points; free response is worth ${rule.frPoints}`);
    });
    const singleType = rule.singleType === true || (usesTypes && rule.singleType !== false);
    if (singleType && new Set(items.filter(item => !isMc(item)).map(item => item.type)).size > 1) {
      problems.push(label + "a typed free-response set practises one question type");
    }
    return problems;
  }

  // A mixed set: one Section I with the blueprint's parts, drawing its
  // questions' primary topics from at least `minUnits` different units.
  function mixedSetProblems(doc, course) {
    const problems = [], label = doc.id + ": ", rule = course.blueprints.mixedSet;
    if (!rule) return [label + "the course has no mixed-set blueprint"];
    const section = doc.sections[0];
    if (doc.sections.length !== 1 || !section || section.id !== "I" || section.kind !== "mc") return [label + "a mixed set is one section I of kind mc"];
    if (section.parts.length !== rule.parts.length) return [label + `needs ${rule.parts.length} parts`];
    rule.parts.forEach((want, i) => {
      const part = section.parts[i], where = label + "part " + want.id;
      if (part.id !== want.id) problems.push(where + ` is labeled ${part.id}`);
      if (part.items.length !== want.questions) problems.push(where + ` has ${part.items.length} questions; the blueprint has ${want.questions}`);
      if (part.minutes !== want.minutes) problems.push(where + ` is ${part.minutes} minutes; the blueprint has ${want.minutes}`);
      if (part.calculator !== want.calculator) problems.push(where + ` calculator is ${part.calculator}; the blueprint has ${want.calculator}`);
      part.items.forEach(item => { if (!isMc(item)) problems.push(where + ` holds free response: ${item.id}`); });
    });
    const allItems = section.parts.flatMap(part => part.items);
    if (Number.isInteger(rule.multiSelectCount)) {
      const multiCount = allItems.filter(item => isMc(item) && itemSelect(item) === 2).length;
      if (multiCount !== rule.multiSelectCount) {
        problems.push(label + `has ${multiCount} multi-select multiple-choice questions; the blueprint has ${rule.multiSelectCount}`);
      }
    }
    const units = new Set(allItems.map(primaryUnit).filter(Boolean));
    if (units.size < rule.minUnits) problems.push(label + `draws on ${units.size} units; mixed sets draw on at least ${rule.minUnits}`);
    return problems;
  }

  // Claims lint. A sentence fails when it makes a promise, prediction or
  // endorsement claim; it passes when the claim is negated (the disclaimer,
  // "not an AP score", "does not predict"). College Board and Bluebook
  // sentences may say "official" when they refer to College Board's materials.
  const CLAIMS = [
    // "Guarantee" fails only beside an outcome the site must not promise
    // (scores, passing, the exam, credit, grades, results). Existence theorems
    // and conservation laws "guarantee" things legitimately.
    { id: "guarantee", pattern: /^(?=.*\b[Gg]uarantee(?:s|d)?\b)(?=.*(?:\b[Ss]cor(?:e|es|ed|ing)\b|\b[Pp]ass(?:es|ed|ing)?\b|\b[Ee]xams?\b|\bAP(?![A-Za-z])|\b[Cc]redit\b|\b[Gg]rades?\b|\b[Rr]esults?\b|\b[Ss]uccess(?:ful)?\b|\ba\s+[345](?:\s+on\b|[.!?,;]|\s*$)))/ },
    { id: "predict-score", pattern: /\bpredict(?:s|ed|ion|ions|ive|or)?\b[^.]*\bscores?\b|\bscores?\b[^.]*\bpredict(?:s|ed|ion|ions|ive|or)?\b/i },
    { id: "score-of-5", pattern: /\b(?:score|scored|scoring|earn|earns|earned|get|gets|got|achieve|achieves)\s+(?:of\s+|an?\s+)[345](?![\s-]*(?:points?|pts)\b)\b|\ba\s+[345]\s+on\s+the\b|\b[345]s\s+on\s+the\s+(?:AP|exam)\b/i },
    { id: "score-scale", pattern: /\b1\s*(?:[–-]|to)\s*5\s+(?:scale|score)|\bscaled score|\bscore (?:conversion|estimate|calculator)\b|\bequivalent AP®? score/i },
    { id: "official", pattern: /\bofficial(?:ly)?\b/i, allow: /\bCollege Board\b|\bBluebook\b|\bCreate Performance Task\b|\bBusiness Canvas\b/ },
    { id: "endorsement", pattern: /\bendorse[ds]?\b|\bendorsement\b|\bCollege Board[- ]approved\b|\bapproved by\b|\bauthori[sz]ed\b|\bcertified\b|\baccredited\b|\bsponsored by\b/i },
    { id: "pass-or-credit", pattern: /\bpass(?:es|ing)? the (?:AP )?exam\b|\b(?:earn|earns|get|gets|receive)\b[^.]*\bcollege credit\b/i },
    { id: "mark-as-noun", pattern: /\bAP®?(?:'s|’s)\b|\bAPs\b/ },
  ];
  const NEGATION = /\b(?:not|no|never|neither|nor|without|cannot)\b|n['’]t\b/i;
  // No lookbehind: this file loads in browsers older than Safari 16.4.
  function sentences(text) { return String(text).replace(/([.!?])\s+/g, "$1\n").split(/\n+/).filter(s => s.trim()); }
  function claimProblems(text) {
    const found = [];
    sentences(text).forEach(sentence => {
      if (sentence.includes(DISCLAIMER)) return;
      CLAIMS.forEach(claim => {
        if (!claim.pattern.test(sentence)) return;
        if (claim.id !== "mark-as-noun" && (NEGATION.test(sentence) || claim.allow && claim.allow.test(sentence))) return;
        found.push({ claim: claim.id, sentence: sentence.trim() });
      });
    });
    return found;
  }
  // Every string in a JSON value, with its path.
  function strings(value, where = "", out = []) {
    if (typeof value === "string") out.push({ where, text: value });
    else if (Array.isArray(value)) value.forEach((v, i) => strings(v, where + "[" + i + "]", out));
    else if (value && typeof value === "object") Object.entries(value).forEach(([k, v]) => strings(v, where ? where + "." + k : k, out));
    return out;
  }

  // Displayed identity for duplicate checks across weeks, tests and exams:
  // normalized prompt text, choices (order-free), figure drawings, and optional
  // shared stimulus and multi-select cardinality.
  function normalized(value) { return String(value || "").normalize("NFKC").toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim(); }
  function identity(item, figures = [], stimuli = []) {
    const svg = id => { const figure = figures.find(f => f.id === id); return figure && figure.svg ? normalized(figure.svg) : id; };
    const base = [normalized(item.prompt), (item.choices || []).map(normalized).sort(), (item.figureIds || []).map(svg).sort(),
      (item.parts || []).map(p => [normalized(p.prompt), (p.figureIds || []).map(svg).sort()])];
    if (item && item.stimulusId) {
      const stim = (stimuli || []).find(s => s && s.id === item.stimulusId);
      base.push(stim ? [normalized(stim.title || ""), normalized(stim.text), (stim.figureIds || []).map(svg).sort()] : item.stimulusId);
    }
    if (itemSelect(item) > 1) base.push("select:" + itemSelect(item));
    return JSON.stringify(base);
  }

  // ap.html routes: "" (all courses), "group/<group>", "<course>", "<course>/u<n>",
  // "<course>/test/<id>", "<course>/test/<id>/key", "<course>/reference",
  // "<course>/prep" (exam preparation) and "<course>/guide/<id>".
  const ASSESSMENT_ID = /^(?:unit-[1-9][0-9]?|practice-exam(?:-[b-z])?|mixed-[1-9][0-9]?|fr-[a-z0-9]+(?:-[a-z0-9]+)*)$/;
  function route(courseId, view, id) {
    if (courseId === undefined || courseId === null || courseId === "") return "#";
    if (courseId === "group") return GROUP_IDS.includes(view) ? "#group/" + view : "";
    if (!COURSES.includes(courseId)) return "";
    if (!view) return "#" + courseId;
    if (view === "unit") return /^u[1-9][0-9]?$/.test(id || "") ? "#" + courseId + "/" + id : "";
    if (view === "reference") return "#" + courseId + "/reference";
    if (view === "prep") return "#" + courseId + "/prep";
    if (view === "guide") return SLUG.test(id || "") ? "#" + courseId + "/guide/" + id : "";
    if (view === "student" || view === "key") return ASSESSMENT_ID.test(id || "") ? "#" + courseId + "/test/" + id + (view === "key" ? "/key" : "") : "";
    return "";
  }
  function planCourses(plan) { return COURSES.map(id => (plan && plan.courses || []).find(c => c.id === id)).filter(Boolean); }
  function resolve(plan, hash) {
    const raw = String(hash || "").replace(/^#/, "");
    const parts = raw ? raw.split("/") : [];
    const none = { view: "hub", group: null, course: null, unitId: null, assessmentId: null, copy: null, guideId: null, invalid: !!raw };
    if (!parts.length) return { ...none, invalid: false };
    if (parts.length === 2 && parts[0] === "group" && GROUP_IDS.includes(parts[1])) {
      return { ...none, group: parts[1], invalid: false };
    }
    const course = planCourses(plan).find(c => c.id === parts[0]);
    if (!course) return none;
    const plain = { view: "plan", group: null, course, unitId: null, assessmentId: null, copy: null, guideId: null, invalid: false };
    if (parts.length === 1) return plain;
    if (parts.length === 2 && parts[1] === "reference" && referenceId(course)) return { ...plain, view: "reference" };
    if (parts.length === 2 && parts[1] === "prep" && prepOf(course)) return { ...plain, view: "prep" };
    if (parts.length === 2 && course.units.some(u => u.id === parts[1])) return { ...plain, unitId: parts[1] };
    if (parts.length === 3 && parts[1] === "guide" && guideIds(course).includes(parts[2])) return { ...plain, view: "guide", guideId: parts[2] };
    const expected = new Set(assessmentIds(course));
    if (parts[1] === "test" && expected.has(parts[2]) && (parts.length === 3 || parts.length === 4 && parts[3] === "key")) {
      return { ...plain, view: "assessment", assessmentId: parts[2], copy: parts.length === 4 ? "key" : "student" };
    }
    return { ...plain, invalid: true };
  }
  return { FORMAT, REFERENCE_FORMAT, GUIDE_FORMAT, VERSION, DISCLAIMER, GROUPS, GROUP_IDS, COURSE_META, COURSES,
    TOPIC_PREFIX, ITEM_PREFIX, COURSE_GROUP, COURSE_TOPIC_STYLE, COURSE_CHOICE_COUNT, LETTERS, ALL_LETTERS, CALCULATOR, FR_TYPES,
    KEY_SHARE, KEY_SHARE_5, LONGEST_SHARE, CLAIMS, GUIDE_KINDS, GUIDE_BLOCKS, SLUG, COURSE_PART_ORDER,
    isMc, isCalculus, itemSelect, itemKeyLetters, formatKey, choiceCountFor, lettersFor, referenceId, referenceLabel, hasWeekly, assessedUnits, courseGroup,
    frTypePoints, frTypeMinutes, frExamPolicies, frPartOrder, isAssessmentTopic, topicsForUnit, calculatorLabel, kindLabel, guideKindLabel, frTypeLabel,
    topicUnit, primaryUnit, assessmentId, segment, itemPoints, rubricPoints, entries, minutes, counts,
    prepOf, examIds, mixedIds, setIds, assessmentIds, assessmentKind, guideIds, guideKind, guideChecks, parseRef, refHref,
    tally, rawPoints, studentCopy, keyCopy, answerSheet, keyBalance, blueprintProblems, claimProblems, strings, normalized, identity,
    route, resolve, planCourses };
});
