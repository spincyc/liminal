// The student's practice record: attempts, marks, template history, finished
// sets, and plan, stored in one localStorage key. Pure logic with no DOM
// access: storage is injected (anything with getItem, setItem), so the same
// code runs in Node tests and in the browser (window.LiminalProgress, after
// window.LiminalTemplateMask and window.LiminalQuestionIdentity).
//
// Schema v3 (key liminal:progress:v3):
//   attempts  every answer a set showed, including unanswered ones
//             (answered: false, correct: false); append-only, unique by id.
//             A re-practice of an earlier miss carries reviewOf (the missed
//             question's id); the review schedule is derived from these.
//             Generated answers carry visibleIdentity of the displayed item,
//             independent of seed and choice order. An answer to an item
//             answered before carries repeat: true
//             (set when it is recorded, and once for older records), and
//             the accuracy model leaves it out: it tests memory of the
//             question, not the skill.
//   marked    question ids currently marked for review.
//   errorLog  { [attemptId]: { reason, rule?, at } }.
//   history   per section: a serve counter, the counter value each template
//             (or bank question) was last served at, the scenes each
//             template has shown, bounded section-wide recentItems and
//             recentScenes (oldest first), and the union mask of templates.
//   sessions  one summary per finished set.
//   plan      per test: { SAT?: { testDate?, weeklyQuestions? }, ACT?: … }.
//             A plan kept before plans were per test ({ testDate?,
//             weeklyQuestions? }) applied to both tests, so it becomes both.
//   officialScores  scores the student reported from official tests (a
//             Bluebook practice test or a real SAT), oldest first:
//             { id, date, kind, label?, readingWriting?, math?, at }. They
//             are only ever shown beside practice accuracy, never predicted.
//   officialChecks  results the student reported from College Board's
//             Student Question Bank for one skill, oldest first:
//             { id, sectionKey, skill, difficulty ("Medium" | "Hard"),
//             attempted (1-50), correct (0-attempted), date, at? }. They
//             check a skill's practice target on official questions
//             (lib/analytics.js); a record without the field has none.
//   planLedger  per section with a plan: a checkpoint of the plan's
//             replay (lib/analytics.js planState), so the plan's pass,
//             budgets, departures and gate windows survive the cap on
//             attempts: { [sectionKey]: { version, from, at, orderFrom?, pass,
//             flownThisPass, inFlight, skills, departures } }. Derived,
//             rewritten with every save; across tabs and restores the later
//             checkpoint wins.
// Fields this version does not know are kept as they are, so a newer
// build's additions survive a save from this one.
// v2 (liminal:progress:v2) is migrated on first load and left untouched as a
// backup.
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const Mask = node ? require("./template-mask") : root.LiminalTemplateMask;
  const Identity = node ? require("./question-identity") : root.LiminalQuestionIdentity;
  const api = factory(Mask, Identity);
  if (node) module.exports = api;
  else root.LiminalProgress = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (Mask, Identity) {
  "use strict";

  const STORAGE_KEY = "liminal:progress:v3";
  const LEGACY_KEY = "liminal:progress:v2";
  const VERSION = 3;
  // Bounds that keep the record well inside a browser's storage quota, which
  // every site under one github.io account shares.
  const LIMITS = {
    attempts: 5000,
    sessions: 500,
    scenesPerTemplate: 30,
    recentScenes: 120,
    recentItems: 400,
    servedPerSection: 400,
    officialScores: 200,
    officialChecks: 500,
    // A plan ledger's departures, and its window of Medium first answers
    // per skill (lib/analytics.js GATE.window).
    planDepartures: 200,
    planWindow: 30,
    // What a save falls back to when the quota is hit.
    attemptsWhenFull: 2000,
  };
  const SOURCES = ["template", "bank", "legacy-bank"];
  const ERROR_REASONS = ["content", "process", "careless", "time"];
  const DIFFICULTIES = ["Easy", "Medium", "Hard"];
  // Sections built from templates; a generated question's id is
  // "<section>:<template>:<seed>", or "sat-math-hard:<family>:<seed>" from
  // before templates had registry bits.
  const TEMPLATE_SECTIONS = ["sat-math", "sat-reading-writing"];
  const LEGACY_HARD_PREFIX = "sat-math-hard:";

  /* ------------------------------------------------------------ identity */

  // "SAT" or "ACT" from a section key or a question id; both start with it.
  function testOf(key) {
    const text = String(key || "");
    if (text.startsWith("sat-")) return "SAT";
    if (text.startsWith("act-")) return "ACT";
    return null;
  }

  // { sectionKey, templateId, seed, legacy } for a generated question id,
  // else null.
  function parseQuestionId(id) {
    const text = String(id || "");
    const legacy = text.startsWith(LEGACY_HARD_PREFIX);
    const parts = (legacy ? `sat-math:${text.slice(LEGACY_HARD_PREFIX.length)}` : text).split(":");
    if (parts.length !== 3 || !TEMPLATE_SECTIONS.includes(parts[0]) || !parts[1] || !parts[2]) {
      return null;
    }
    return { sectionKey: parts[0], templateId: parts[1], seed: parts[2], legacy };
  }

  // Bank ids are "<section>-0001".
  function sectionOfId(id) {
    const generated = parseQuestionId(id);
    if (generated) return generated.sectionKey;
    const match = /^([a-z]+(?:-[a-z]+)+)-\d+$/.exec(String(id || ""));
    return match ? match[1] : null;
  }

  // Generated questions carry their template; SAT questions without one come
  // from the retired fixed banks, whose Hard labels were inflated.
  function sourceOf(question) {
    if (!question) return "bank";
    if (question.templateId || parseQuestionId(question.id)) return "template";
    return testOf(question.sectionKey || question.id) === "SAT" ? "legacy-bank" : "bank";
  }

  // Fixed bank IDs survive editorial changes. Record the actual question
  // shown, including its resolved passage and answer key, independently of
  // taxonomy and release labels. This compact checksum is an identity aid,
  // not a security signature. Sorted object keys survive JSON round trips.
  function contentIdentity(question) {
    const fields = ["responseType", "stem", "choices", "correctAnswer", "stimulus", "figure",
      "hint", "explanation", "solutionSteps", "distractorRationales", "strategy", "trap", "calculatorPolicy"];
    const canonical = (value) => {
      if (Array.isArray(value)) return value.map(canonical);
      if (value && typeof value === "object") return Object.fromEntries(Object.keys(value).sort()
        .filter((key) => value[key] !== undefined).map((key) => [key, canonical(value[key])]));
      return value === undefined ? null : value;
    };
    const text = JSON.stringify(fields.map((key) => canonical(question && question[key])));
    let hash = 0xcbf29ce484222325n;
    for (let index = 0; index < text.length; index += 1) {
      hash = BigInt.asUintN(64, (hash ^ BigInt(text.charCodeAt(index))) * 0x100000001b3n);
    }
    return `q1-${hash.toString(16).padStart(16, "0")}`;
  }

  // Historical responses must never be attached to changed choices. Old
  // bank records without a checksum remain readable as outcome history,
  // but cannot establish which current question their response answered.
  function questionMatchesAttempt(question, attempt) {
    if (!question || !attempt || question.id !== attempt.questionId) return false;
    if (sourceOf(question) === "template") {
      return !attempt.updated && Number(attempt.templateVersion) > 0 &&
        Number(question.templateVersion) === Number(attempt.templateVersion);
    }
    return typeof attempt.contentIdentity === "string" && attempt.contentIdentity === contentIdentity(question);
  }

  let idCounter = 0;
  function newId(prefix) {
    idCounter = (idCounter + 1) % 1296;
    return `${prefix || ""}${Date.now().toString(36)}${idCounter.toString(36).padStart(2, "0")}` +
      Math.floor(Math.random() * 36 ** 4).toString(36).padStart(4, "0");
  }

  /* --------------------------------------------------------------- shape */

  function empty(options) {
    return {
      version: VERSION,
      epoch: (options && options.epoch) || newId("e"),
      attempts: [],
      marked: [],
      errorLog: {},
      history: {},
      sessions: [],
      plan: {},
      officialScores: [],
      officialChecks: [],
      planLedger: {},
    };
  }

  // The record's own fields; anything else in a stored record is kept.
  const KNOWN_FIELDS = ["version", "epoch", "attempts", "marked", "errorLog", "history", "sessions", "plan",
    "officialScores", "officialChecks", "planLedger"];
  const UNSAFE_KEYS = ["__proto__", "constructor", "prototype"];

  const isObject = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);
  const strings = (list) => (Array.isArray(list) ? list.filter((item) => typeof item === "string") : []);
  const unique = (list) => [...new Set(list)];
  // The last occurrence wins, so an item served again becomes most recent.
  const recent = (list, limit) => unique(strings(list).filter(Boolean).reverse()).reverse().slice(-limit);

  function historyRecents(entry) {
    // Older records have only per-template scene lists. Their exact section
    // chronology is unknown; last-served template order is the best retained
    // evidence, and these inferred scenes precede explicitly recorded ones.
    const legacyScenes = Object.keys(entry.scenes || {})
      .sort((left, right) => ((entry.lastServed || {})[left] || 0) - ((entry.lastServed || {})[right] || 0))
      .flatMap((id) => strings(entry.scenes[id]));
    return {
      recentItems: recent(strings(entry.recentItems).filter(Identity.isVisibleIdentity), LIMITS.recentItems),
      recentScenes: recent(legacyScenes.concat(strings(entry.recentScenes)), LIMITS.recentScenes),
    };
  }

  function normalizeHistory(raw) {
    const history = {};
    if (!isObject(raw)) return history;
    Object.keys(raw).forEach((sectionKey) => {
      if (!testOf(sectionKey)) return;
      const entry = raw[sectionKey];
      if (!isObject(entry)) return;
      const lastServed = {};
      if (isObject(entry.lastServed)) {
        Object.keys(entry.lastServed).forEach((id) => {
          const value = Number(entry.lastServed[id]);
          if (Number.isFinite(value) && value >= 0) lastServed[id] = value;
        });
      }
      const scenes = {};
      if (isObject(entry.scenes)) {
        Object.keys(entry.scenes).forEach((id) => {
          const list = recent(entry.scenes[id], LIMITS.scenesPerTemplate);
          if (list.length) scenes[id] = list;
        });
      }
      history[sectionKey] = Object.assign({
        serve: Object.values(lastServed).reduce((highest, value) => Math.max(highest, value),
          Number.isFinite(Number(entry.serve)) ? Math.max(0, Number(entry.serve)) : 0),
        lastServed,
        scenes,
        mask: typeof entry.mask === "string" && entry.mask ? entry.mask : "0",
      }, historyRecents(Object.assign({}, entry, { scenes, lastServed })));
    });
    return history;
  }

  // Makes any parsed v3 value safe to use, dropping what cannot be read.
  function normalize(raw) {
    if (!isObject(raw) || raw.version !== VERSION) return null;
    const progress = empty({ epoch: typeof raw.epoch === "string" && raw.epoch ? raw.epoch : "e0" });
    const seen = new Set();
    progress.attempts = markRepeats((Array.isArray(raw.attempts) ? raw.attempts : []).filter((attempt) => {
      if (!isObject(attempt) || typeof attempt.id !== "string" || typeof attempt.questionId !== "string") {
        return false;
      }
      if (seen.has(attempt.id)) return false;
      seen.add(attempt.id);
      return true;
    }).map(completionOnly));
    progress.marked = unique(strings(raw.marked));
    progress.errorLog = isObject(raw.errorLog) ? Object.assign({}, raw.errorLog) : {};
    progress.history = normalizeHistory(raw.history);
    progress.sessions = (Array.isArray(raw.sessions) ? raw.sessions : [])
      .filter((session) => isObject(session) && typeof session.id === "string");
    progress.attempts = classAttempts(progress.attempts, progress.sessions);
    progress.plan = planShape(raw.plan);
    progress.officialScores = (Array.isArray(raw.officialScores) ? raw.officialScores : [])
      .filter((score) => isObject(score) && typeof score.id === "string");
    progress.officialChecks = officialCheckList(raw.officialChecks);
    progress.planLedger = cleanPlanLedger(raw.planLedger);
    // A field from a newer build (officialChecks was one) passes through,
    // so saving from this build does not erase it.
    Object.keys(raw).forEach((key) => {
      if (!KNOWN_FIELDS.includes(key) && !UNSAFE_KEYS.includes(key)) progress[key] = raw[key];
    });
    return progress;
  }

  /* ---------------------------------------------------------- plan ledger */

  const finiteNumber = (value) => typeof value === "number" && Number.isFinite(value);
  const wholeNumber = (value) => (Number.isSafeInteger(value) && value >= 0 ? value : 0);
  const timeOrNull = (value) => (finiteNumber(value) ? value : null);
  const textOrNull = (value) => (typeof value === "string" && value ? value : null);

  // One section's plan checkpoint, or null when it cannot be read. Only the
  // fields the replay restores are kept.
  function cleanLedgerEntry(raw) {
    if (!isObject(raw) || raw.version !== 1 || !finiteNumber(raw.from) || !finiteNumber(raw.at) || raw.at < raw.from) return null;
    if (!Number.isSafeInteger(raw.pass) || raw.pass < 1 || !isObject(raw.skills) || !isObject(raw.inFlight)) return null;
    const skills = {};
    Object.keys(raw.skills).forEach((skill) => {
      const saved = raw.skills[skill];
      if (!skill || UNSAFE_KEYS.includes(skill) || !isObject(saved)) return;
      skills[skill] = {
        attempted: wholeNumber(saved.attempted),
        medium: (Array.isArray(saved.medium) ? saved.medium : [])
          .filter((item) => Array.isArray(item) && (item[0] === 0 || item[0] === 1) && typeof item[1] === "string" &&
            typeof item[2] === "string")
          .slice(-LIMITS.planWindow).map((item) => [item[0], item[1], item[2]]),
        flown: saved.flown === true,
        practised: saved.practised === true,
        pass: wholeNumber(saved.pass),
        entry: textOrNull(saved.entry),
        enteredAt: timeOrNull(saved.enteredAt),
        enteredWith: wholeNumber(saved.enteredWith),
        spent: wholeNumber(saved.spent),
        leftAt: timeOrNull(saved.leftAt),
        leftBy: textOrNull(saved.leftBy),
        movedOn: saved.movedOn === true,
        reachedTarget: saved.reachedTarget === true,
        reachedAt: timeOrNull(saved.reachedAt),
        firstEnteredAt: timeOrNull(saved.firstEnteredAt),
        drillAnswers: wholeNumber(saved.drillAnswers),
        aboveEasy: saved.aboveEasy === true,
        lowAtTarget: saved.lowAtTarget === true,
        firstReachedAt: timeOrNull(saved.firstReachedAt),
        firstDrillAt: timeOrNull(saved.firstDrillAt),
        extraGiven: saved.extraGiven === true,
        turnAboveEasy: saved.turnAboveEasy === true,
      };
      if (Number.isSafeInteger(saved.budget) && saved.budget > 0) skills[skill].budget = saved.budget;
    });
    const inFlight = {};
    Object.keys(raw.inFlight).forEach((track) => {
      if (!UNSAFE_KEYS.includes(track)) inFlight[track] = textOrNull(raw.inFlight[track]);
    });
    return {
      version: 1,
      from: raw.from,
      at: raw.at,
      ...(finiteNumber(raw.orderFrom) ? { orderFrom: raw.orderFrom } : {}),
      pass: raw.pass,
      flownThisPass: unique(strings(raw.flownThisPass)),
      inFlight,
      skills,
      departures: (Array.isArray(raw.departures) ? raw.departures : [])
        .filter((item) => isObject(item) && typeof item.skill === "string" && finiteNumber(item.at) &&
          Number.isSafeInteger(item.pass) && typeof item.by === "string")
        .map((item) => ({ skill: item.skill, track: textOrNull(item.track), pass: item.pass, at: item.at, by: item.by }))
        .slice(-LIMITS.planDepartures),
    };
  }

  function cleanPlanLedger(raw) {
    const ledger = {};
    if (!isObject(raw)) return ledger;
    Object.keys(raw).forEach((sectionKey) => {
      if (!TEMPLATE_SECTIONS.includes(sectionKey)) return;
      const entry = cleanLedgerEntry(raw[sectionKey]);
      if (entry) ledger[sectionKey] = entry;
    });
    return ledger;
  }

  // Two ledgers joined: per section, the later checkpoint (`at`); the
  // first argument's on a tie.
  function mergePlanLedger(first, second) {
    const result = Object.assign({}, cleanPlanLedger(first));
    const other = cleanPlanLedger(second);
    Object.keys(other).forEach((sectionKey) => {
      if (!result[sectionKey] || other[sectionKey].at > result[sectionKey].at) result[sectionKey] = other[sectionKey];
    });
    return result;
  }

  // Stores a section's checkpoint (planState's `checkpoint`); an unreadable
  // one, or one older than the stored, changes nothing.
  function setPlanLedger(progress, sectionKey, checkpoint) {
    const entry = TEMPLATE_SECTIONS.includes(sectionKey) ? cleanLedgerEntry(checkpoint) : null;
    const current = (progress.planLedger || {})[sectionKey];
    if (!entry || (current && current.at > entry.at)) return progress;
    if (current && JSON.stringify(current) === JSON.stringify(entry)) return progress;
    return Object.assign({}, progress, { planLedger: Object.assign({}, progress.planLedger, { [sectionKey]: entry }) });
  }

  /* ---------------------------------------------------- official scores */

  const ACT_SCORE_KINDS = ["act-practice", "act"];
  const SAT_SCORE_KINDS = ["practice", "sat"];
  const PSAT_NMSQT_KINDS = ["psat-nmsqt-practice", "psat-nmsqt"];
  const PSAT_10_KINDS = ["psat-10-practice", "psat-10"];
  const PSAT_SCORE_KINDS = [...PSAT_NMSQT_KINDS, ...PSAT_10_KINDS];
  const ACT_SECTION_SCORE = { min: 1, max: 36, step: 1 };
  const ACT_WRITING_SCORE = { min: 2, max: 12, step: 1 };
  const PSAT_SECTION_SCORE = { min: 160, max: 760, step: 10 };
  const PSAT_TOTAL_SCORE = { min: 320, max: 1520, step: 10 };
  const NMSC_INDEX_RANGE = { min: 48, max: 228 };
  const SCORE_LABEL_MAX = 60;

  // SAT and PSAT share the same reviewed template sections ("sat-reading-writing"
  // and "sat-math"), while plans and official scores stay separate per test.
  function contentTest(test) {
    return test === "PSAT" ? "SAT" : test;
  }

  function officialScoreTest(score) {
    if (!isObject(score)) return null;
    if (score.test === "ACT" || ACT_SCORE_KINDS.includes(score.kind)) return "ACT";
    if (score.test === "PSAT" || PSAT_SCORE_KINDS.includes(score.kind)) return "PSAT";
    if (score.test === "SAT" || SAT_SCORE_KINDS.includes(score.kind)) return "SAT";
    if (score.composite !== undefined || score.english !== undefined || score.reading !== undefined ||
        score.science !== undefined || score.writing !== undefined) return "ACT";
    return "SAT";
  }

  // Official NMSC Selection Index: (2 * Reading & Writing + Math) / 10 (48-228).
  // Applies strictly to logged PSAT/NMSQT score reports with valid section
  // scores; PSAT 10 does not qualify for National Merit and always returns null.
  // Never computed or estimated from Liminal practice accuracy.
  function nmscSelectionIndex(score) {
    if (!isObject(score) || !PSAT_NMSQT_KINDS.includes(score.kind)) return null;
    const rw = boundedWholeScore(score.readingWriting, PSAT_SECTION_SCORE);
    const math = boundedWholeScore(score.math, PSAT_SECTION_SCORE);
    if (!rw.ok || !math.ok || rw.value === null || math.value === null) return null;
    return (2 * rw.value + math.value) / 10;
  }

  function officialScoresFor(progress, test) {
    const list = (progress && Array.isArray(progress.officialScores)) ? progress.officialScores : [];
    return test ? list.filter((score) => officialScoreTest(score) === test) : list.slice();
  }

  function boundedWholeScore(value, range) {
    if (value === undefined || value === null || String(value).trim() === "") return { value: null, ok: true };
    const number = Number(value);
    const ok = Number.isInteger(number) && number >= range.min && number <= range.max &&
      (range.step <= 1 || number % range.step === 0);
    return { value: ok ? number : null, ok };
  }

  function parseCalendarDate(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text || ""));
    if (!match) return null;
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }

  // An official ACT score record: Composite, English, Math, Reading, optional
  // Science (each 1-36), optional Writing (2-12), real date (not after
  // options.now when given), kind ("act-practice" | "act"), optional label.
  // Returns { score, errors }; score is null when anything is invalid.
  function cleanActOfficialScore(input, options) {
    const raw = isObject(input) ? input : {};
    const settings = options || {};
    const errors = [];
    const date = parseCalendarDate(raw.date);
    if (!date) errors.push("date");
    else if (settings.now !== undefined) {
      const today = new Date(Number(settings.now));
      const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
      if (date.getTime() > limit) errors.push("date");
    }
    if (!ACT_SCORE_KINDS.includes(raw.kind)) errors.push("kind");
    const fields = {
      composite: boundedWholeScore(raw.composite, ACT_SECTION_SCORE),
      english: boundedWholeScore(raw.english, ACT_SECTION_SCORE),
      math: boundedWholeScore(raw.math, ACT_SECTION_SCORE),
      reading: boundedWholeScore(raw.reading, ACT_SECTION_SCORE),
      science: boundedWholeScore(raw.science, ACT_SECTION_SCORE),
      writing: boundedWholeScore(raw.writing, ACT_WRITING_SCORE),
    };
    Object.entries(fields).forEach(([name, parsed]) => {
      if (!parsed.ok) errors.push(name);
    });
    const anyScore = Object.values(fields).some((parsed) => parsed.value !== null);
    if (Object.values(fields).every((parsed) => parsed.ok) && !anyScore) errors.push("scores");
    if (errors.length) return { score: null, errors };
    const score = { test: "ACT", date: String(raw.date), kind: raw.kind };
    const label = typeof raw.label === "string" ? raw.label.trim().replace(/\s+/g, " ").slice(0, SCORE_LABEL_MAX) : "";
    if (label) score.label = label;
    Object.entries(fields).forEach(([name, parsed]) => {
      if (parsed.value !== null) score[name] = parsed.value;
    });
    if (typeof raw.id === "string" && raw.id) score.id = raw.id;
    if (Number.isFinite(Number(raw.at)) && Number(raw.at) > 0) score.at = Number(raw.at);
    return { score, errors };
  }

  // An official PSAT/NMSQT or PSAT 10 score record: Total (320-1520 step 10),
  // Reading and Writing (160-760 step 10), Math (160-760 step 10), real date
  // (not after options.now when given), kind in PSAT_SCORE_KINDS, optional
  // label. When both section scores are given, total defaults to RW + Math and
  // any explicitly entered total must match RW + Math.
  function cleanPsatOfficialScore(input, options) {
    const raw = isObject(input) ? input : {};
    const settings = options || {};
    const errors = [];
    const date = parseCalendarDate(raw.date);
    if (!date) errors.push("date");
    else if (settings.now !== undefined) {
      const today = new Date(Number(settings.now));
      const limit = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
      if (date.getTime() > limit) errors.push("date");
    }
    if (!PSAT_SCORE_KINDS.includes(raw.kind)) errors.push("kind");
    const total = boundedWholeScore(raw.total, PSAT_TOTAL_SCORE);
    const readingWriting = boundedWholeScore(raw.readingWriting, PSAT_SECTION_SCORE);
    const math = boundedWholeScore(raw.math, PSAT_SECTION_SCORE);
    if (!total.ok) errors.push("total");
    if (!readingWriting.ok) errors.push("readingWriting");
    if (!math.ok) errors.push("math");
    if (total.ok && readingWriting.ok && math.ok) {
      if (total.value === null && readingWriting.value === null && math.value === null) {
        errors.push("scores");
      } else if (total.value !== null && readingWriting.value !== null && math.value !== null &&
          total.value !== readingWriting.value + math.value) {
        errors.push("total-mismatch");
      } else if (total.value !== null && readingWriting.value !== null && math.value === null) {
        const impliedMath = total.value - readingWriting.value;
        if (impliedMath < PSAT_SECTION_SCORE.min || impliedMath > PSAT_SECTION_SCORE.max) {
          errors.push("total-mismatch");
        }
      } else if (total.value !== null && math.value !== null && readingWriting.value === null) {
        const impliedRw = total.value - math.value;
        if (impliedRw < PSAT_SECTION_SCORE.min || impliedRw > PSAT_SECTION_SCORE.max) {
          errors.push("total-mismatch");
        }
      }
    }
    if (errors.length) return { score: null, errors };
    const score = { test: "PSAT", date: String(raw.date), kind: raw.kind };
    const label = typeof raw.label === "string" ? raw.label.trim().replace(/\s+/g, " ").slice(0, SCORE_LABEL_MAX) : "";
    if (label) score.label = label;
    if (readingWriting.value !== null) score.readingWriting = readingWriting.value;
    if (math.value !== null) score.math = math.value;
    if (total.value !== null) score.total = total.value;
    else if (readingWriting.value !== null && math.value !== null) {
      score.total = readingWriting.value + math.value;
    }
    if (typeof raw.id === "string" && raw.id) score.id = raw.id;
    if (Number.isFinite(Number(raw.at)) && Number(raw.at) > 0) score.at = Number(raw.at);
    return { score, errors };
  }

  /* ------------------------------------------------------ official checks */

  const CHECK_DIFFICULTIES = ["Medium", "Hard"];
  // The most questions one check records: a Student Question Bank session
  // on one skill, not a whole test.
  const CHECK_MAX_QUESTIONS = 50;
  const CHECK_TEXT_MAX = 120;

  function realDate(text) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text || ""));
    if (!match) return false;
    const [year, month, day] = match.slice(1).map(Number);
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  // An official check as stored, or null when any field is missing or out
  // of range: a SAT template section, a skill name, Medium or Hard, a whole
  // number of questions (1-CHECK_MAX_QUESTIONS) and of right answers (no
  // more than that), and a real date. Only these fields are kept.
  function cleanOfficialCheck(raw) {
    if (!isObject(raw)) return null;
    const id = typeof raw.id === "string" ? raw.id : "";
    const skill = typeof raw.skill === "string" ? raw.skill.trim().replace(/\s+/g, " ") : "";
    const { attempted, correct } = raw;
    if (!id || id.length > CHECK_TEXT_MAX || !skill || skill.length > CHECK_TEXT_MAX) return null;
    if (!TEMPLATE_SECTIONS.includes(raw.sectionKey) || !CHECK_DIFFICULTIES.includes(raw.difficulty)) return null;
    if (!Number.isInteger(attempted) || attempted < 1 || attempted > CHECK_MAX_QUESTIONS) return null;
    if (!Number.isInteger(correct) || correct < 0 || correct > attempted) return null;
    if (!realDate(raw.date)) return null;
    const check = { id, sectionKey: raw.sectionKey, skill, difficulty: raw.difficulty, attempted, correct, date: raw.date };
    if (Number.isFinite(Number(raw.at)) && Number(raw.at) > 0) check.at = Number(raw.at);
    return check;
  }

  function byCheckDate(left, right) {
    return String(left.date).localeCompare(String(right.date)) || (Number(left.at) || 0) - (Number(right.at) || 0);
  }

  // A stored or imported list: readable checks only, one per id (the last
  // wins), in date order, the newest LIMITS.officialChecks.
  function officialCheckList(list) {
    const byId = new Map();
    (Array.isArray(list) ? list : []).forEach((raw) => {
      const check = cleanOfficialCheck(raw);
      if (check) byId.set(check.id, check);
    });
    return [...byId.values()].sort(byCheckDate).slice(-LIMITS.officialChecks);
  }

  // Only the earliest retained answer to an identifiable item can be first.
  // Merging devices can bring two `repeat: false` answers together, so
  // reconcile those too. A true flag survives even without its predecessor
  // (older attempts may have been trimmed).
  // Historical attempts without visibleIdentity still support same-ID repeat
  // checks; do not infer their displayed content from today's template.
  function repeatKeys(attempt) {
    const keys = [`id:${attempt.questionId}`];
    if (attempt.source === "template" && Identity.isVisibleIdentity(attempt.visibleIdentity)) {
      keys.push(`visible:${attempt.visibleIdentity}`);
    }
    return keys;
  }

  function markRepeats(attempts) {
    const firstAt = new Map();
    attempts.forEach((attempt, index) => {
      const at = Number(attempt.timestamp) || 0;
      repeatKeys(attempt).forEach((key) => {
        const earliest = firstAt.get(key);
        // Keep an already counted first answer ahead of an already marked
        // repeat at the same instant. Otherwise a lexical tie-break could
        // mark both repeated, since true flags must survive trimmed history.
        // IDs settle ties among equally eligible imported answers.
        const wasRepeat = attempt.repeat === true;
        if (!earliest || at < earliest.at || (at === earliest.at &&
            (Number(wasRepeat) < Number(earliest.wasRepeat) ||
              (wasRepeat === earliest.wasRepeat && String(attempt.id) < earliest.id)))) {
          firstAt.set(key, { at, index, id: String(attempt.id), wasRepeat });
        }
      });
    });
    let changed = false;
    const marked = attempts.map((attempt, index) => {
      const repeat = attempt.repeat === true || repeatKeys(attempt).some((key) => firstAt.get(key).index !== index);
      if (attempt.repeat === repeat) return attempt;
      changed = true;
      return Object.assign({}, attempt, { repeat });
    });
    return changed ? marked : attempts;
  }

  const PLAN_TESTS = ["SAT", "PSAT", "ACT"];
  const LEGACY_SHARED_PLAN_TESTS = ["SAT", "ACT"];
  const PLAN_FIELDS = ["testDate", "weeklyQuestions"];

  // A plan as { SAT?, PSAT?, ACT? }, each holding only plan fields; the older
  // shared plan (from before per-test plans) becomes SAT and ACT.
  function planShape(raw) {
    if (!isObject(raw)) return {};
    const pick = (value) => (isObject(value)
      ? Object.fromEntries(PLAN_FIELDS.filter((field) => value[field] !== undefined).map((field) => [field, value[field]]))
      : null);
    const shared = pick(raw);
    const plan = {};
    PLAN_TESTS.forEach((test) => {
      const own = pick(raw[test]);
      const fallback = LEGACY_SHARED_PLAN_TESTS.includes(test) && shared && Object.keys(shared).length ? shared : null;
      const chosen = own || fallback;
      if (chosen) plan[test] = Object.assign({}, chosen);
    });
    return plan;
  }

  /* ----------------------------------------------------------- migration */

  // Older records and restored files can predate essay redaction. Writing
  // keeps completion only even when its old response contains the draft.
  function completionOnly(attempt) {
    if (attempt.sectionKey !== "act-writing" && sectionOfId(attempt.questionId) !== "act-writing") return attempt;
    const answered = typeof attempt.answered === "boolean" ? attempt.answered : hasResponse(attempt.response);
    return Object.assign({}, attempt, {
      answered,
      correct: null,
      response: answered ? "[local essay draft]" : null,
      reviewAt: null,
    });
  }

  function migrateAttempt(attempt, index) {
    const generated = parseQuestionId(attempt.questionId);
    const sectionKey = attempt.sectionKey || sectionOfId(attempt.questionId);
    const source = generated ? "template" : testOf(sectionKey || attempt.questionId) === "SAT"
      ? "legacy-bank"
      : "bank";
    const response = attempt.response === undefined ? null : attempt.response;
    const answered = response !== null && response !== "";
    const record = {
      // Deterministic, so two tabs migrating at once agree on every id.
      id: `v2:${index}`,
      questionId: attempt.questionId,
      sectionKey: sectionKey || null,
      test: testOf(sectionKey || attempt.questionId),
      domain: attempt.domain || null,
      skill: attempt.skill || null,
      subskill: attempt.subskill || null,
      difficulty: attempt.difficulty || null,
      source,
      correct: attempt.correct === true ? true : attempt.correct === false ? false : null,
      answered,
      response,
      hinted: false,
      timeMs: null,
      // Unknown for records kept before v3.
      feedback: null,
      sessionId: null,
      timestamp: Number(attempt.timestamp) || 0,
    };
    if (generated) {
      record.templateId = attempt.familyId || generated.templateId;
      // Templates had no versions before v3; every one was version 1.
      record.templateVersion = 1;
      record.seed = attempt.seed === undefined ? generated.seed : String(attempt.seed);
    }
    if (attempt.reviewAt !== undefined) record.reviewAt = attempt.reviewAt;
    return record;
  }

  // v2: { version: 2, attempts, flagged, recentIds, servedIds, templatesSeen }.
  function migrate(v2, options) {
    const progress = empty(options);
    if (!isObject(v2)) return progress;
    progress.attempts = markRepeats((Array.isArray(v2.attempts) ? v2.attempts : [])
      .map((attempt, index) => (isObject(attempt) && typeof attempt.questionId === "string"
        ? completionOnly(migrateAttempt(attempt, index))
        : null))
      .filter(Boolean));
    progress.marked = unique(strings(v2.flagged));
    if (isObject(v2.templatesSeen)) {
      Object.keys(v2.templatesSeen).forEach((sectionKey) => {
        const code = v2.templatesSeen[sectionKey];
        if (typeof code !== "string") return;
        sectionHistory(progress.history, sectionKey).mask = safeMaskCode(code);
      });
    }
    // Bank questions served recently, oldest first: each keeps its order as
    // its serve number so the newest stay avoided.
    strings(v2.servedIds).forEach((id) => {
      const sectionKey = sectionOfId(id);
      if (!sectionKey || parseQuestionId(id)) return;
      const entry = sectionHistory(progress.history, sectionKey);
      entry.serve += 1;
      entry.lastServed[id] = entry.serve;
    });
    return progress;
  }

  /* ------------------------------------------------------------- storage */

  function readKey(storage, key) {
    const text = storage.getItem(key);
    return text === null || text === undefined ? null
      : JSON.parse(text, (key, value) => key === "__proto__" ? undefined : value);
  }

  // { progress, migrated, readable, absent }. `readable` is false when
  // storage itself failed (blocked, or corrupt JSON) and `absent` is true
  // when nothing is stored yet; in both cases a store keeps what it holds in
  // memory rather than trusting an empty read.
  function load(storage, options) {
    try {
      const stored = normalize(readKey(storage, STORAGE_KEY));
      if (stored) return { progress: stored, migrated: false, readable: true, absent: false };
      const legacy = readKey(storage, LEGACY_KEY);
      if (isObject(legacy) && legacy.version === 2) {
        return { progress: migrate(legacy, options), migrated: true, readable: true, absent: false };
      }
      return { progress: empty(options), migrated: false, readable: true, absent: true };
    } catch (error) {
      return { progress: empty(options), migrated: false, readable: false, absent: false };
    }
  }

  function byTimestamp(left, right) {
    return (Number(left.timestamp) || 0) - (Number(right.timestamp) || 0);
  }

  // Answers saved before builds that name their set (setKind, setSkill)
  // are classed by their session alone, and the session cap drops sessions
  // separately from answers. So each such answer takes its set's kind and
  // skill from its session while the session is still kept: on load and
  // before every save. An answer that names its set is left alone, and one
  // whose session is gone stays as it is. Returns `attempts` itself when
  // nothing changes.
  function classAttempts(attempts, sessions) {
    const sessionById = new Map((sessions || []).map((session) => [session.id, session]));
    let changed = false;
    const classed = attempts.map((attempt) => {
      if (typeof attempt.setKind === "string" && attempt.setKind) return attempt;
      const session = typeof attempt.sessionId === "string" && attempt.sessionId ? sessionById.get(attempt.sessionId) : undefined;
      if (!session || typeof session.kind !== "string" || !session.kind) return attempt;
      // A discarded set keeps its own kind in discardedKind.
      const kind = session.kind === "discarded" && typeof session.discardedKind === "string" && session.discardedKind
        ? session.discardedKind : session.kind;
      const record = Object.assign({}, attempt, { setKind: kind });
      if (typeof session.skill === "string" && session.skill && !(typeof attempt.setSkill === "string" && attempt.setSkill)) {
        record.setSkill = session.skill;
      }
      changed = true;
      return record;
    });
    return changed ? classed : attempts;
  }

  // Keeps the newest records within the limits, classing answers by their
  // sessions first (classAttempts) so none outlives the session that
  // classes it.
  function capped(progress, attemptLimit) {
    const limit = attemptLimit || LIMITS.attempts;
    const attempts = classAttempts(progress.attempts, progress.sessions);
    return Object.assign({}, progress, {
      attempts: attempts.length > limit ? attempts.slice(-limit) : attempts,
      sessions: progress.sessions.length > LIMITS.sessions
        ? progress.sessions.slice(-LIMITS.sessions)
        : progress.sessions,
    });
  }

  function save(storage, progress) {
    for (const limit of [LIMITS.attempts, LIMITS.attemptsWhenFull]) {
      const value = capped(progress, limit);
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(value));
        return { ok: true, progress: value };
      } catch (error) {
        /* try again smaller, then give up */
      }
    }
    return { ok: false, progress: capped(progress) };
  }

  function unionById(first, second, order) {
    const seen = new Set(first.map((item) => item.id));
    const merged = first.concat(second.filter((item) => item && !seen.has(item.id) && seen.add(item.id)));
    return order ? merged.slice().sort(order) : merged;
  }

  function mergeHistory(left, right) {
    const history = normalizeHistory(left);
    const normalizedRight = normalizeHistory(right);
    Object.keys(normalizedRight).forEach((sectionKey) => {
      const incoming = normalizedRight[sectionKey];
      const entry = sectionHistory(history, sectionKey);
      // A stale tab must not move old values to the recent end. The higher
      // serve counter supplies the newest ordering; storage wins a tie.
      const newer = incoming.serve > entry.serve ? incoming : entry;
      const older = newer === incoming ? entry : incoming;
      const recents = Object.fromEntries(["recentItems", "recentScenes"].map((field) => [field,
        recent(strings(older[field]).concat(strings(newer[field])), LIMITS[field])]));
      entry.serve = Math.max(entry.serve, incoming.serve || 0);
      Object.keys(incoming.lastServed || {}).forEach((id) => {
        const known = Object.prototype.hasOwnProperty.call(entry.lastServed, id) ? entry.lastServed[id] : 0;
        entry.lastServed[id] = Math.max(known, incoming.lastServed[id]);
      });
      Object.keys(incoming.scenes || {}).forEach((id) => {
        const known = Object.prototype.hasOwnProperty.call(entry.scenes, id) ? entry.scenes[id] : [];
        entry.scenes[id] = unique(known.concat(incoming.scenes[id]))
          .slice(-LIMITS.scenesPerTemplate);
      });
      entry.mask = unionMaskCodes(entry.mask, incoming.mask);
      Object.assign(entry, recents);
    });
    return history;
  }

  // What another tab stored (`stored`) plus what this tab holds (`local`).
  // Attempts and sessions are append-only, so they are unioned by id; history
  // only grows, so it takes the larger of each value. Marks, the error log's
  // existing entries, the plan, official scores and official checks come
  // from storage.
  // createStore overlays only this tab's pending edits after a failed save,
  // so a stale copy cannot resurrect another tab's deletions.
  // A different epoch means the record was cleared since this tab read it,
  // and the clear wins.
  function merge(stored, local) {
    if (!local || stored.epoch !== local.epoch) return stored;
    return Object.assign({}, stored, {
      attempts: markRepeats(unionById(stored.attempts, local.attempts, byTimestamp)),
      sessions: unionById(stored.sessions, local.sessions,
        (left, right) => (left.finishedAt || 0) - (right.finishedAt || 0)),
      history: mergeHistory(stored.history, local.history),
      planLedger: mergePlanLedger(stored.planLedger, local.planLedger),
    });
  }

  // The app's handle on the record. Every change goes through update(),
  // which reads what is stored now (another tab may have written), merges
  // this tab's unsaved records, applies the change, and writes.
  function createStore(storage, options) {
    const settings = options || {};
    const first = load(storage, settings);
    let current = first.progress;
    let lastSaveOk = true;
    let observedEpoch = first.readable && !first.absent ? current.epoch : null;
    let pendingReplacement = false;
    const pending = Object.fromEntries(["marked", "errorLog", "officialScores", "officialChecks", ...PLAN_TESTS]
      .map((field) => [field, new Map()]));
    const clearPending = () => Object.values(pending).forEach((edits) => edits.clear());
    if (first.migrated) {
      const result = save(storage, current);
      current = result.progress;
      lastSaveOk = result.ok;
    }

    // Snapshot values before calling the mutator. Retry values by key, never
    // the callback: it may allocate IDs, serve questions, or have side effects.
    // Plans track each test's fields separately so concurrent date and goal
    // edits do not overwrite each other. Undefined records a removal.
    function mutableEntries(progress) {
      const fields = Object.assign({
        marked: Object.fromEntries(progress.marked.map((id) => [id, true])),
        errorLog: progress.errorLog,
        officialScores: Object.fromEntries(progress.officialScores.map((score) => [score.id, score])),
        officialChecks: Object.fromEntries((progress.officialChecks || []).map((check) => [check.id, check])),
      }, Object.fromEntries(PLAN_TESTS.map((test) => [test, planFor(progress, test)])));
      return Object.fromEntries(Object.entries(fields).map(([field, values]) => [field,
        new Map(Object.entries(values).map(([id, value]) => [id, JSON.stringify(value)]))]));
    }

    function applyPending(base) {
      if (!Object.values(pending).some((edits) => edits.size)) return base;
      const fields = mutableEntries(base);
      const result = Object.assign({}, base, { plan: Object.assign({}, base.plan) });
      Object.entries(pending).forEach(([field, edits]) => {
        if (!edits.size) return;
        const entries = fields[field];
        edits.forEach((value, id) => {
          if (value === undefined) entries.delete(id);
          else entries.set(id, value);
        });
        if (field === "marked") result.marked = [...entries.keys()];
        else if (field === "officialScores") {
          result.officialScores = [...entries.values()].map((value) => JSON.parse(value))
            .sort(byScoreDate).slice(-LIMITS.officialScores);
        } else if (field === "officialChecks") {
          result.officialChecks = officialCheckList([...entries.values()].map((value) => JSON.parse(value)));
        } else {
          const values = Object.fromEntries([...entries].filter(([, value]) => value !== undefined)
            .map(([id, value]) => [id, JSON.parse(value)]));
          if (field === "errorLog") result.errorLog = values;
          else if (Object.keys(values).length) result.plan[field] = values;
          else delete result.plan[field];
        }
      });
      return result;
    }

    function refreshed() {
      // A v2 migration has no stored epoch yet; reuse its initial one until
      // it saves, instead of mistaking each migration read for a clear.
      const fresh = load(storage, Object.assign({}, settings, { epoch: observedEpoch || current.epoch }));
      const readable = fresh.readable && !fresh.absent;
      if (readable) {
        if (observedEpoch !== null && fresh.progress.epoch !== observedEpoch) {
          clearPending();
          pendingReplacement = false;
          observedEpoch = fresh.progress.epoch;
          return fresh.progress;
        }
        if (observedEpoch === null) {
          // The first successful read establishes the epoch. An earlier
          // absent/blocked read cannot establish that another tab cleared.
          observedEpoch = fresh.progress.epoch;
          if (!pendingReplacement) current = Object.assign({}, current, { epoch: observedEpoch });
        }
      }
      // A failed import replacement has its own new epoch, but storage still
      // holds the original one. Only a genuinely changed stored epoch wins.
      if (pendingReplacement) return current;
      return applyPending(readable ? merge(fresh.progress, current) : current);
    }

    function update(change) {
      const base = refreshed();
      const baseEpoch = base.epoch;
      const before = mutableEntries(base);
      const changed = typeof change === "function" ? change(base) || base : base;
      const result = save(storage, changed);
      if (result.ok) {
        clearPending();
        pendingReplacement = false;
        observedEpoch = result.progress.epoch;
      } else if (changed.epoch !== baseEpoch) {
        clearPending();
        pendingReplacement = true;
      } else if (!pendingReplacement) {
        const after = mutableEntries(changed);
        Object.entries(pending).forEach(([field, edits]) => {
          new Set([...before[field].keys(), ...after[field].keys()]).forEach((id) => {
            if (before[field].get(id) !== after[field].get(id)) edits.set(id, after[field].get(id));
          });
        });
      }
      current = result.progress;
      lastSaveOk = result.ok;
      return result;
    }

    return {
      key: STORAGE_KEY,
      get: () => current,
      update,
      // Re-reads storage, as when another tab changed it.
      refresh() {
        current = refreshed();
        return current;
      },
      // The student asked for everything to go, so the v2 backup goes too.
      clear() {
        current = refreshed();
        const result = save(storage, empty());
        lastSaveOk = result.ok;
        // A failed clear must leave the record and pending edits available
        // for download or retry, and must not remove the migration backup.
        if (!result.ok) return { ok: false, progress: current };
        clearPending();
        pendingReplacement = false;
        observedEpoch = result.progress.epoch;
        current = result.progress;
        try {
          storage.removeItem(LEGACY_KEY);
        } catch (error) {
          lastSaveOk = false;
          return { ok: false, progress: current };
        }
        return result;
      },
      saved: () => lastSaveOk,
    };
  }

  /* ------------------------------------------------------------- changes */

  // Adds attempts whose ids are new; recording the same answer twice (once
  // when checked, again when the set finishes) keeps the first. An answer
  // to a question already answered is marked repeat.
  function recordAttempts(progress, attempts) {
    const ids = new Set(progress.attempts.map((attempt) => attempt.id));
    const added = (attempts || []).filter((attempt) => {
      if (!attempt || typeof attempt.id !== "string" || ids.has(attempt.id)) return false;
      ids.add(attempt.id);
      return true;
    });
    if (!added.length) return progress;
    return Object.assign({}, progress, { attempts: markRepeats(progress.attempts.concat(added)) });
  }

  // `marks` maps question ids to true (marked) or false (unmarked).
  function setMarks(progress, marks) {
    const next = new Set(progress.marked);
    Object.keys(marks || {}).forEach((id) => {
      if (marks[id]) next.add(id);
      else next.delete(id);
    });
    return Object.assign({}, progress, { marked: [...next] });
  }

  function setMarked(progress, questionId, marked) {
    return setMarks(progress, { [questionId]: Boolean(marked) });
  }

  // Why a missed answer was missed. A null tag removes the entry.
  function tagError(progress, attemptId, tag, now) {
    const errorLog = Object.assign({}, progress.errorLog);
    if (!tag) {
      delete errorLog[attemptId];
    } else {
      if (!ERROR_REASONS.includes(tag.reason)) throw new Error(`Unknown error reason "${tag.reason}"`);
      errorLog[attemptId] = Object.assign(
        { reason: tag.reason, at: now === undefined ? Date.now() : now },
        tag.rule ? { rule: String(tag.rule) } : {},
      );
    }
    return Object.assign({}, progress, { errorLog });
  }

  function recordSession(progress, session) {
    if (!session || typeof session.id !== "string") return progress;
    if (progress.sessions.some((entry) => entry.id === session.id)) return progress;
    return Object.assign({}, progress, { sessions: progress.sessions.concat(session) });
  }

  // `test` is "SAT" or "ACT"; each test keeps its own date and goal.
  function setPlan(progress, plan, test) {
    const own = Object.assign({}, (progress.plan || {})[test], plan);
    return Object.assign({}, progress, { plan: Object.assign({}, progress.plan, { [test]: own }) });
  }

  function planFor(progress, test) {
    return Object.assign({}, ((progress && progress.plan) || {})[test]);
  }

  function byScoreDate(left, right) {
    return String(left.date).localeCompare(String(right.date)) || (Number(left.at) || 0) - (Number(right.at) || 0);
  }

  // Adds an official score (LiminalAnalytics.cleanOfficialScore checks SAT
  // scores; cleanPsatOfficialScore validates PSAT scores; cleanActOfficialScore
  // validates ACT scores), replacing one with the same id; the list stays in
  // date order and keeps the newest LIMITS.officialScores.
  function addOfficialScore(progress, score) {
    if (!isObject(score) || typeof score.id !== "string" || !score.id) return progress;
    let stored = Object.assign({}, score);
    if (score.test === "ACT" || ACT_SCORE_KINDS.includes(score.kind)) {
      const cleaned = cleanActOfficialScore(score);
      if (!cleaned.score) return progress;
      stored = cleaned.score;
    } else if (score.test === "PSAT" || PSAT_SCORE_KINDS.includes(score.kind)) {
      const cleaned = cleanPsatOfficialScore(score);
      if (!cleaned.score) return progress;
      stored = cleaned.score;
    }
    const list = (progress.officialScores || []).filter((entry) => entry.id !== stored.id)
      .concat(stored)
      .sort(byScoreDate)
      .slice(-LIMITS.officialScores);
    return Object.assign({}, progress, { officialScores: list });
  }

  function removeOfficialScore(progress, id) {
    const list = progress.officialScores || [];
    if (!list.some((entry) => entry.id === id)) return progress;
    return Object.assign({}, progress, { officialScores: list.filter((entry) => entry.id !== id) });
  }

  // Adds an official check (cleanOfficialCheck must accept it), replacing
  // one with the same id; the list stays in date order and keeps the newest
  // LIMITS.officialChecks. An unreadable check changes nothing.
  function addOfficialCheck(progress, check) {
    const clean = cleanOfficialCheck(check);
    if (!clean) return progress;
    const list = (progress.officialChecks || []).filter((entry) => entry.id !== clean.id).concat(clean);
    return Object.assign({}, progress, { officialChecks: officialCheckList(list) });
  }

  function removeOfficialCheck(progress, id) {
    const list = progress.officialChecks || [];
    if (!list.some((entry) => entry.id === id)) return progress;
    return Object.assign({}, progress, { officialChecks: list.filter((entry) => entry.id !== id) });
  }

  function sectionHistory(history, sectionKey) {
    if (!Object.prototype.hasOwnProperty.call(history, sectionKey)) {
      Object.defineProperty(history, sectionKey, {
        value: { serve: 0, lastServed: {}, scenes: {}, mask: "0", recentItems: [], recentScenes: [] },
        enumerable: true, configurable: true, writable: true,
      });
    }
    return history[sectionKey];
  }

  function safeMaskCode(code) {
    try {
      return Mask.toCode(Mask.fromCode(code));
    } catch (error) {
      return "0";
    }
  }

  function unionMaskCodes(left, right) {
    const read = (code) => {
      try {
        return Mask.fromCode(code || "0");
      } catch (error) {
        return Mask.EMPTY;
      }
    };
    return Mask.toCode(Mask.union(read(left), read(right)));
  }

  function cloneHistory(progress) {
    return normalizeHistory(progress.history);
  }

  // One run served these templates: they share the next serve number, each
  // template's scene joins its list, and the run's mask joins the section's.
  // `served` = { templateIds, scenes: { [templateId]: scene }, mask: code,
  //              itemIdentities: [QuestionIdentity.visibleIdentity(question)] }.
  function serveTemplates(progress, sectionKey, served) {
    const history = cloneHistory(progress);
    const entry = sectionHistory(history, sectionKey);
    const ids = unique(strings(served && served.templateIds));
    if (!ids.length) return progress;
    entry.serve += 1;
    ids.forEach((id) => {
      entry.lastServed[id] = entry.serve;
    });
    const scenes = (served && served.scenes) || {};
    Object.keys(scenes).forEach((id) => {
      if (!scenes[id]) return;
      entry.scenes[id] = unique((entry.scenes[id] || []).filter((scene) => scene !== scenes[id])
        .concat(String(scenes[id]))).slice(-LIMITS.scenesPerTemplate);
    });
    entry.recentScenes = recent(entry.recentScenes.concat(Object.values(scenes)), LIMITS.recentScenes);
    entry.recentItems = recent(entry.recentItems.concat(strings(served && served.itemIdentities)
      .filter(Identity.isVisibleIdentity)), LIMITS.recentItems);
    if (served && served.mask) entry.mask = unionMaskCodes(entry.mask, served.mask);
    return Object.assign({}, progress, { history });
  }

  // Scenes the student has seen that history does not hold (an answer kept
  // from before scenes were recorded, or one past the per-template limit),
  // so later draws steer around them too. Serve numbers are untouched, and
  // the noted scenes count as the oldest seen. `scenes`: { [templateId]:
  // [scene] }. Returns `progress` itself when nothing is new.
  function noteScenes(progress, sectionKey, scenes) {
    const history = cloneHistory(progress);
    const entry = sectionHistory(history, sectionKey);
    let changed = false;
    const addedScenes = [];
    Object.keys(scenes || {}).forEach((id) => {
      const known = entry.scenes[id] || [];
      const added = unique(strings(scenes[id]).filter((scene) => scene && !known.includes(scene)));
      if (!added.length) return;
      entry.scenes[id] = added.concat(known).slice(-LIMITS.scenesPerTemplate);
      addedScenes.push(...added);
      changed = true;
    });
    entry.recentScenes = recent(addedScenes.concat(entry.recentScenes), LIMITS.recentScenes);
    return changed ? Object.assign({}, progress, { history }) : progress;
  }

  // A fixed-bank set: its questions share the next serve number, and only
  // the most recently served stay remembered.
  function serveQuestions(progress, sectionKey, questionIds) {
    const ids = unique(strings(questionIds));
    if (!ids.length) return progress;
    const history = cloneHistory(progress);
    const entry = sectionHistory(history, sectionKey);
    entry.serve += 1;
    ids.forEach((id) => {
      entry.lastServed[id] = entry.serve;
    });
    const kept = Object.entries(entry.lastServed)
      .sort((left, right) => right[1] - left[1])
      .slice(0, LIMITS.servedPerSection);
    entry.lastServed = Object.fromEntries(kept);
    return Object.assign({}, progress, { history });
  }

  /* ------------------------------------------------------------- records */

  const hasResponse = (value) => value !== null && value !== undefined && value !== "";

  // One attempt record from a question and what happened to it. `context`:
  // { id, sessionId, feedback, runCode, templateVersion, now, setKind,
  // setSkill }: the set it was given in (its kind, and for a drill its
  // skill), so the plan can class the answer before the set's session is
  // saved.
  function buildAttempt(question, outcome, context) {
    const settings = context || {};
    const essay = question.responseType === "essay";
    const answered = hasResponse(outcome.response);
    const correct = essay ? null : answered ? outcome.correct === true : false;
    const now = settings.now === undefined ? Date.now() : settings.now;
    const source = sourceOf(question);
    const record = {
      id: settings.id,
      questionId: question.id,
      sectionKey: question.sectionKey || sectionOfId(question.id),
      test: testOf(question.sectionKey || question.id),
      domain: question.domain || null,
      skill: question.skill || null,
      subskill: question.subskill || null,
      difficulty: question.difficulty || null,
      source,
      correct,
      answered,
      response: essay ? (answered ? "[local essay draft]" : null) : answered ? outcome.response : null,
      hinted: Boolean(outcome.hinted),
      timeMs: Number.isFinite(Number(outcome.timeMs)) && outcome.timeMs !== null
        ? Math.round(Number(outcome.timeMs))
        : null,
      feedback: settings.feedback === "instant" ? "instant" : "end",
      sessionId: settings.sessionId || null,
      timestamp: now,
      // When a missed question is next due for the recommendation.
      reviewAt: correct === false ? now + 24 * 60 * 60 * 1000
        : correct === true ? now + 7 * 24 * 60 * 60 * 1000
          : null,
    };
    if (source === "template") {
      const parsed = parseQuestionId(question.id) || {};
      record.templateId = question.templateId || parsed.templateId;
      record.templateVersion = Number(settings.templateVersion) || 1;
      record.seed = question.seed !== undefined ? String(question.seed) : parsed.seed;
      const identity = Identity.visibleIdentity(question);
      if (identity) record.visibleIdentity = identity;
    } else {
      record.contentIdentity = contentIdentity(question);
    }
    if (settings.runCode) record.runCode = settings.runCode;
    if (typeof settings.setKind === "string" && settings.setKind) record.setKind = settings.setKind;
    if (typeof settings.setSkill === "string" && settings.setSkill) record.setSkill = settings.setSkill;
    // A question built to re-practise an earlier miss names it, so the
    // review schedule (lib/review-queue.js) follows a fresh version back to
    // the original.
    if (typeof question.reviewOf === "string" && question.reviewOf) record.reviewOf = question.reviewOf;
    return record;
  }

  function tally() {
    return { total: 0, correct: 0 };
  }

  // One finished set's summary. `meta`: { id, sectionKey, kind, title,
  // runCode, startedAt, finishedAt }; `items`: the shell's result items.
  function summarizeSession(meta, items, elapsedMs) {
    const list = items || [];
    const byDomain = {};
    const hard = Object.assign(tally(), { hintedCorrect: 0 });
    let correct = 0;
    let scored = 0;
    let hintedCorrect = 0;
    list.forEach((item) => {
      const question = item.question || {};
      const scoreable = question.responseType !== "essay" && item.correct !== null;
      if (scoreable) scored += 1;
      const right = item.answered && item.correct === true;
      if (right) correct += 1;
      if (right && item.hinted) hintedCorrect += 1;
      const domain = question.domain || "Other";
      byDomain[domain] = byDomain[domain] || tally();
      byDomain[domain].total += 1;
      if (right) byDomain[domain].correct += 1;
      if (scoreable && question.difficulty === "Hard") {
        hard.total += 1;
        if (right) hard.correct += 1;
        if (right && item.hinted) hard.hintedCorrect += 1;
      }
    });
    const sections = unique(list.map((item) => item.question && item.question.sectionKey).filter(Boolean));
    const session = {
      id: meta.id,
      sectionKey: meta.sectionKey || sections[0] || null,
      kind: meta.kind || "practice",
      title: meta.title || "",
      startedAt: meta.startedAt || null,
      finishedAt: meta.finishedAt || Date.now(),
      total: list.length,
      scored,
      unscored: list.length - scored,
      correct,
      hintedCorrect,
      hard,
      timeMs: Number.isFinite(Number(elapsedMs)) ? Math.round(Number(elapsedMs)) : null,
      byDomain,
    };
    if (sections.length > 1) session.sections = sections;
    if (meta.runCode) session.runCode = meta.runCode;
    if (meta.feedback) session.feedback = meta.feedback;
    return session;
  }

  /* --------------------------------------------------------------- reads */

  function attemptTest(attempt) {
    return attempt.test || testOf(attempt.sectionKey) || testOf(attempt.questionId);
  }

  function attemptSection(attempt) {
    return attempt.sectionKey || sectionOfId(attempt.questionId);
  }

  // `filter`: { test, sectionKey, sectionKeys }. SAT and PSAT share the same
  // template sections, so filtering by "PSAT" matches SAT template attempts
  // and marks while leaving plans and official scores distinct per test.
  function matchesFilter(filter, test, sectionKey) {
    const settings = filter || {};
    if (settings.test && contentTest(test) !== contentTest(settings.test)) return false;
    if (settings.sectionKey && sectionKey !== settings.sectionKey) return false;
    if (settings.sectionKeys && !settings.sectionKeys.includes(sectionKey)) return false;
    return true;
  }

  function attemptsFor(progress, filter) {
    return progress.attempts.filter((attempt) =>
      matchesFilter(filter, attemptTest(attempt), attemptSection(attempt)));
  }

  // A miss: a wrong answer, a blank, or a correct answer reached only after
  // a hint, which shows the method was not yet the student's own. Review,
  // Missed and the error log all use this one definition.
  function isMiss(attempt) {
    return Boolean(attempt) && (attempt.correct === false || (attempt.correct === true && attempt.hinted === true));
  }

  // Questions whose most recent answer was a miss.
  function missedIds(progress, filter) {
    const latest = new Map();
    attemptsFor(progress, filter).forEach((attempt) => {
      if (attempt.correct === true || attempt.correct === false) latest.set(attempt.questionId, attempt);
    });
    return [...latest.values()].filter(isMiss).map((attempt) => attempt.questionId);
  }

  function markedIds(progress, filter) {
    return progress.marked.filter((id) => matchesFilter(filter, testOf(id), sectionOfId(id)));
  }

  function isMarked(progress, questionId) {
    return progress.marked.includes(questionId);
  }

  // Each question's most recent scored attempt: Map questionId -> attempt.
  function latestAttempts(progress, filter) {
    const latest = new Map();
    attemptsFor(progress, filter).forEach((attempt) => {
      if (attempt.correct === true || attempt.correct === false) latest.set(attempt.questionId, attempt);
    });
    return latest;
  }

  // Stats use the current classification even when a template was relabeled
  // (Hard to Medium, say). Source fingerprints include this metadata, so a
  // relabel can also change the version. Take difficulty, domain, skill, and subskill
  // from the current template, falling back to what the attempt stored, and
  // flag `updated` when the template's version changed since the answer.
  // `current`: { [sectionKey]: { [templateId]: { difficulty, domain, skill,
  // subskill, version } } }.
  function withCurrentTemplates(attempts, current) {
    return (attempts || []).map((attempt) => {
      if (attempt.source !== "template" || !attempt.templateId) return attempt;
      const info = ((current || {})[attemptSection(attempt)] || {})[attempt.templateId];
      if (!info) return attempt;
      const next = Object.assign({}, attempt, {
        difficulty: info.difficulty || attempt.difficulty,
        domain: info.domain || attempt.domain,
        skill: info.skill || attempt.skill,
        subskill: info.subskill || attempt.subskill,
      });
      if ((Number(attempt.templateVersion) || 1) !== (Number(info.version) || 1)) next.updated = true;
      return next;
    });
  }

  // withCurrentTemplates's `current` from the built template registries
  // ({ [sectionKey]: registry }, as window.PRACTICE_TEMPLATES holds them),
  // whose live entries carry each template's tier, taxonomy, and version.
  // Views label and re-tier answers with it without loading a section's
  // template bundle. Retired entries are left out.
  function registryTemplateInfo(registries) {
    const info = {};
    Object.keys(registries || {}).forEach((sectionKey) => {
      const registry = registries[sectionKey];
      info[sectionKey] = {};
      ((registry && registry.templates) || []).forEach((entry) => {
        if (!entry || entry.retired || typeof entry.id !== "string") return;
        info[sectionKey][entry.id] = {
          difficulty: entry.difficulty || null,
          domain: entry.domain || null,
          skill: entry.skill || null,
          subskill: entry.subskill || null,
          version: Number(entry.version) > 0 ? Number(entry.version) : 1,
        };
      });
    });
    return info;
  }

  // The most recently answered question ids, newest last.
  function recentQuestionIds(progress, limit) {
    return progress.attempts.slice(-(limit || 30)).map((attempt) => attempt.questionId);
  }

  function historyFor(progress, sectionKey) {
    const entry = normalizeHistory(progress.history)[sectionKey];
    return entry
      || { serve: 0, lastServed: {}, scenes: {}, mask: "0", recentItems: [], recentScenes: [] };
  }

  // Bank question ids served in this section, most recent first.
  function recentlyServedIds(progress, sectionKey, limit) {
    return Object.entries(historyFor(progress, sectionKey).lastServed)
      .sort((left, right) => right[1] - left[1])
      .slice(0, limit || LIMITS.servedPerSection)
      .map(([id]) => id);
  }

  function rate(row) {
    return Object.assign(row, { accuracy: row.attempted ? row.correct / row.attempted : null });
  }

  function statRow(extra) {
    return Object.assign({ attempted: 0, correct: 0, hintedCorrect: 0, unanswered: 0, accuracy: null }, extra);
  }

  // The one accuracy model every view uses. An attempt counts when it was
  // scored (essays are not), did not come from the retired fixed SAT banks
  // (`legacy` counts those left out), and is not a repeat answer to a
  // question answered before (`repeats` counts those). Unanswered counts as
  // incorrect. A correct answer reached after a hint is counted in
  // `hintedCorrect` and not as correct: it is not evidence of mastery.
  // `updated` counts answers flagged by withCurrentTemplates.
  // `includeLegacy` counts the retired banks too; `includeRepeats` counts
  // repeat answers, as a set's own report does.
  function stats(attempts, options) {
    const settings = options || {};
    const summary = statRow({ legacy: 0, repeats: 0, updated: 0, questions: 0, byDifficulty: {}, bySkill: {}, byDomain: {} });
    DIFFICULTIES.forEach((tier) => {
      summary.byDifficulty[tier] = statRow({ difficulty: tier });
    });
    const questions = new Set();
    markRepeats(attempts || []).forEach((attempt) => {
      if (attempt.correct !== true && attempt.correct !== false) return;
      if (attempt.source === "legacy-bank" && !settings.includeLegacy) {
        summary.legacy += 1;
        return;
      }
      if (attempt.repeat === true && !settings.includeRepeats) {
        summary.repeats += 1;
        return;
      }
      questions.add(attempt.questionId);
      if (attempt.updated) summary.updated += 1;
      const sectionKey = attemptSection(attempt);
      const rows = [summary];
      if (summary.byDifficulty[attempt.difficulty]) rows.push(summary.byDifficulty[attempt.difficulty]);
      if (attempt.skill) {
        const key = `${sectionKey}|${attempt.skill}`;
        summary.bySkill[key] = summary.bySkill[key] ||
          statRow({ sectionKey, domain: attempt.domain || null, skill: attempt.skill });
        rows.push(summary.bySkill[key]);
      }
      if (attempt.domain) {
        const key = `${sectionKey}|${attempt.domain}`;
        summary.byDomain[key] = summary.byDomain[key] ||
          statRow({ sectionKey, domain: attempt.domain });
        rows.push(summary.byDomain[key]);
      }
      rows.forEach((row) => {
        row.attempted += 1;
        if (attempt.correct && !attempt.hinted) row.correct += 1;
        if (attempt.correct && attempt.hinted) row.hintedCorrect += 1;
        if (attempt.answered === false) row.unanswered += 1;
      });
    });
    summary.questions = questions.size;
    [summary, ...Object.values(summary.byDifficulty), ...Object.values(summary.bySkill),
      ...Object.values(summary.byDomain)].forEach(rate);
    return summary;
  }

  return {
    STORAGE_KEY,
    LEGACY_KEY,
    VERSION,
    LIMITS,
    SOURCES,
    ERROR_REASONS,
    TEMPLATE_SECTIONS,
    // identity
    testOf,
    contentTest,
    parseQuestionId,
    sectionOfId,
    sourceOf,
    contentIdentity,
    questionMatchesAttempt,
    newId,
    // shape and storage
    empty,
    normalize,
    migrate,
    load,
    save,
    merge,
    createStore,
    // changes
    recordAttempts,
    setMarked,
    setMarks,
    tagError,
    recordSession,
    PLAN_TESTS,
    setPlan,
    planFor,
    planShape,
    ACT_SCORE_KINDS,
    ACT_SECTION_SCORE,
    ACT_WRITING_SCORE,
    PSAT_NMSQT_KINDS,
    PSAT_10_KINDS,
    PSAT_SCORE_KINDS,
    PSAT_SECTION_SCORE,
    PSAT_TOTAL_SCORE,
    NMSC_INDEX_RANGE,
    officialScoreTest,
    officialScoresFor,
    cleanActOfficialScore,
    cleanPsatOfficialScore,
    nmscSelectionIndex,
    addOfficialScore,
    removeOfficialScore,
    CHECK_DIFFICULTIES,
    CHECK_MAX_QUESTIONS,
    cleanOfficialCheck,
    addOfficialCheck,
    removeOfficialCheck,
    KNOWN_FIELDS,
    classAttempts,
    cleanPlanLedger,
    mergePlanLedger,
    setPlanLedger,
    serveTemplates,
    noteScenes,
    serveQuestions,
    markRepeats,
    // records
    buildAttempt,
    summarizeSession,
    // reads
    isMiss,
    attemptTest,
    attemptsFor,
    missedIds,
    markedIds,
    isMarked,
    latestAttempts,
    withCurrentTemplates,
    registryTemplateInfo,
    recentQuestionIds,
    historyFor,
    recentlyServedIds,
    stats,
  };
});
