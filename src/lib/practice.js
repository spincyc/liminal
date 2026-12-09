// Building practice sets, and the small naming rules around them: set codes,
// Learn links, and the practice deep link. Pure logic with no DOM access;
// loads in Node and as a plain browser script (window.LiminalPractice, after
// PracticeCore, LiminalTemplateMask, LiminalRuns, LiminalModules, and
// LiminalProgress).
//
// SAT sections are built from templates (docs/question-templates.md): a run
// takes at most one question per template, chosen by lib/runs.js from the
// student's history, and is described by its template mask and seed.
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const deps = node
    ? {
      Core: require("./core"),
      Mask: require("./template-mask"),
      Runs: require("./runs"),
      Modules: require("./modules"),
      Progress: require("./progress"),
    }
    : {
      Core: root.PracticeCore,
      Mask: root.LiminalTemplateMask,
      Runs: root.LiminalRuns,
      Modules: root.LiminalModules,
      Progress: root.LiminalProgress,
    };
  const api = factory(deps);
  if (node) module.exports = api;
  else root.LiminalPractice = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (deps) {
  "use strict";

  const { Core, Mask, Runs, Modules, Progress } = deps;

  const TEMPLATE_SECTIONS = Progress.TEMPLATE_SECTIONS;
  // Sections with Learn pages (content/learn/<section>/...).
  const LEARN_SECTIONS = ["sat-math", "sat-reading-writing"];
  // A set code names its section, so a code typed into the wrong section
  // cannot silently build a different set: "math-<run code>", where the run
  // code is lib/runs.js's "<mask>-<seed>" or "<mask>-<seed>-<attempts>".
  const SET_CODE_PREFIXES = { "sat-math": "math", "sat-reading-writing": "rw" };

  function usesTemplates(sectionKey) {
    return TEMPLATE_SECTIONS.includes(sectionKey);
  }

  /* --------------------------------------------------------------- names */

  // The same rule as tools/lib/families.js, so a skill's Learn page and its
  // template files share one name.
  function slug(text) {
    return String(text || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  // "sat-math/algebra/linear-inequalities", or null outside the Learn
  // sections.
  function learnPageId(sectionKey, domain, skill) {
    if (!LEARN_SECTIONS.includes(sectionKey) || !domain || !skill) return null;
    return `${sectionKey}/${slug(domain)}/${slug(skill)}`;
  }

  // learn.html#<page>/<subskill anchor> for a question, or its skill's page
  // alone when it names no subskill; null when there is no page.
  function learnHref(question) {
    if (!question) return null;
    const page = learnPageId(question.sectionKey, question.domain, question.skill);
    if (!page) return null;
    const anchor = slug(question.subskill);
    return `learn.html#${page}${anchor ? `/${anchor}` : ""}`;
  }

  // The practice form pre-filled for one skill: index.html#practice/<section>/<skill>.
  function practiceHash(sectionKey, skill) {
    return `#practice/${sectionKey}/${slug(skill)}`;
  }

  // "#practice/sat-math/linear-inequalities" -> { view: "practice",
  // params: ["sat-math", "linear-inequalities"] }.
  function parseRoute(hash) {
    const parts = String(hash || "").replace(/^#/, "").split("/")
      .map((part) => {
        try {
          return decodeURIComponent(part);
        } catch (error) {
          return part;
        }
      })
      .filter(Boolean);
    return { view: parts[0] || null, params: parts.slice(1) };
  }

  // The catalog domain and skill whose slug is `skillSlug`, or null.
  function findSkill(section, skillSlug) {
    for (const domain of (section && section.domains) || []) {
      for (const skill of Object.keys(domain.skills || {})) {
        if (slug(skill) === skillSlug) return { domain: domain.name, skill };
      }
    }
    return null;
  }

  // The catalog's domain targets as run weights, so a run's domain mix
  // follows the real test's rather than the template count's.
  function domainWeights(section) {
    const weights = {};
    ((section && section.domains) || []).forEach((domain) => {
      if (Number(domain.target) > 0) weights[domain.name] = Number(domain.target);
    });
    return Object.keys(weights).length ? weights : null;
  }

  // { [templateId]: version } from a registry (content/templates/<section>.json);
  // a missing version is 1.
  function templateVersions(registry) {
    const versions = {};
    ((registry && registry.templates) || []).forEach((entry) => {
      versions[entry.id] = Number(entry.version) > 0 ? Number(entry.version) : 1;
    });
    return versions;
  }

  // Live (not retired) templates in a registry.
  function templateCount(registry) {
    return ((registry && registry.templates) || []).filter((entry) => !entry.retired).length;
  }

  // A built registry's live templates as runs.available counts them
  // ({ id, bit, version, difficulty, domain, skill }), so Practice can say
  // how many kinds of question match without loading a section's template
  // bundle. Entries without a tier (a registry built without them) are
  // left out.
  function registryTemplates(registry) {
    return ((registry && registry.templates) || [])
      .filter((entry) => entry && !entry.retired && entry.difficulty)
      .map((entry) => ({
        id: entry.id,
        bit: entry.bit,
        version: Number(entry.version) || 1,
        difficulty: entry.difficulty,
        domain: entry.domain,
        skill: entry.skill,
      }));
  }

  /* ----------------------------------------------------------- set codes */

  function formatSetCode(sectionKey, code) {
    const prefix = SET_CODE_PREFIXES[sectionKey];
    return prefix ? `${prefix}-${code}` : code;
  }

  // Whether "<mask>-<seed>-<attempts>" is a whole run code: its attempts
  // hold one digit per template in its mask (lib/runs.js runCode).
  function bareCodeWithAttempts(parts) {
    if (parts.length !== 3 || !parts.every((part) => /^[0-9a-z]+$/.test(part))) return false;
    try {
      return Mask.size(Mask.fromCode(parts[0])) === parts[2].length;
    } catch (error) {
      return false;
    }
  }

  // { sectionKey, code, mask, seed } from typed text. A code without its
  // section prefix (a bare run code, "<mask>-<seed>" or
  // "<mask>-<seed>-<attempts>") takes `fallbackSectionKey`. A code of three
  // or more parts that starts with anything but a section prefix is refused
  // unless it is a whole bare run code, so a mistyped or cut-off prefix
  // ("mat-3f9k2-a8x1q") never builds a different set in the current section.
  // Throws a SyntaxError with a readable message when the text is not a set
  // code.
  function parseSetCode(text, fallbackSectionKey) {
    const clean = String(text || "").trim().toLowerCase().replace(/\s+/g, "");
    const parts = clean.split("-");
    const prefixed = Object.keys(SET_CODE_PREFIXES).find((key) => SET_CODE_PREFIXES[key] === parts[0]);
    let sectionKey = fallbackSectionKey || null;
    let code = clean;
    if (prefixed && parts.length >= 3) {
      sectionKey = prefixed;
      code = parts.slice(1).join("-");
    } else if (parts.length >= 3 && !bareCodeWithAttempts(parts)) {
      throw new SyntaxError(`"${parts[0]}" does not name a section; set codes start with math- or rw-.`);
    }
    if (!sectionKey) throw new SyntaxError("Set codes start with math- or rw-, which names their section.");
    if (!usesTemplates(sectionKey)) throw new SyntaxError("Choose SAT Math or SAT Reading and Writing for this code.");
    let parsed;
    try {
      parsed = Runs.parseRunCode(code);
    } catch (error) {
      throw new SyntaxError("A set code looks like math-3f9k2-a8x1q.");
    }
    return { sectionKey, code, mask: parsed.mask, seed: parsed.seed };
  }

  /* ---------------------------------------------------------------- runs */

  function newRunSeed(random) {
    const draw = typeof random === "function" ? random : Math.random;
    return Math.floor(draw() * 36 ** 6).toString(36).padStart(2, "0");
  }

  function readMask(code) {
    try {
      return Mask.fromCode(code || "0");
    } catch (error) {
      return Mask.EMPTY;
    }
  }

  // runs.chooseTemplates's `recency`: each template's last serve number.
  // Templates only in the lifetime mask (history kept before serve numbers)
  // count as served longest ago.
  function recencyFor(history, templates) {
    const recency = {};
    const lastServed = (history && history.lastServed) || {};
    const seen = readMask(history && history.mask);
    (templates || []).forEach((template) => {
      if (Object.prototype.hasOwnProperty.call(lastServed, template.id)) {
        recency[template.id] = lastServed[template.id];
      } else if (Mask.has(seen, template.bit)) {
        recency[template.id] = 0;
      }
    });
    return recency;
  }

  // `drawn` is drawQuestions's array: its non-enumerable `skipped` and
  // `attempts` are read here, before anything copies the array. The code
  // keeps the chosen mask (skipped templates included, so it rebuilds the
  // same way); the served mask leaves skipped templates out of history.
  function describeRun(sectionKey, runMask, seed, drawn, templates) {
    const skipped = drawn && Array.isArray(drawn.skipped) ? drawn.skipped.slice() : [];
    const attempts = drawn && drawn.attempts ? Object.assign({}, drawn.attempts) : null;
    const questions = Array.from(drawn || []);
    const code = Runs.runCode(runMask, seed, attempts || undefined, attempts ? templates : undefined);
    const byId = new Map((templates || []).map((template) => [template.id, template]));
    const scenes = {};
    const servedBits = [];
    questions.forEach((question) => {
      if (question.scene) scenes[question.templateId] = question.scene;
      const template = byId.get(question.templateId);
      if (template) servedBits.push(template.bit);
    });
    return {
      sectionKey,
      seed,
      mask: runMask,
      code,
      setCode: formatSetCode(sectionKey, code),
      questions,
      templateIds: questions.map((question) => question.templateId),
      itemIdentities: questions.map(Runs.visibleIdentity).filter(Boolean),
      repeats: drawn && drawn.repeats ? drawn.repeats.slice() : [],
      shortfall: drawn && drawn.shortfall || skipped.length,
      scenes,
      servedMaskCode: Mask.toCode(Mask.fromBits(servedBits)),
      // Templates lib/runs.js could not draw a good question from:
      // [{ templateId, reason }].
      skipped,
    };
  }

  // One fresh run. `options`: { sectionKey, templates (runs.catalogTemplates),
  // count, filters, seed?, history (Progress.historyFor), domainWeights?,
  // instantiate }. The caller records the run with Progress.serveTemplates.
  function buildTemplateRun(options) {
    const settings = options || {};
    const history = settings.history || { serve: 0, lastServed: {}, scenes: {}, mask: "0" };
    const seed = settings.seed || newRunSeed();
    const choice = {
      count: settings.count,
      seed,
      filters: settings.filters || {},
      // `seen` serves runs.js versions without `recency`.
      seen: readMask(history.mask),
      recency: recencyFor(history, settings.templates),
    };
    if (settings.domainWeights) choice.domainWeights = settings.domainWeights;
    const run = Runs.chooseTemplates(settings.templates || [], choice);
    const drawn = Runs.drawQuestions(run.templates, seed, settings.instantiate,
      `${settings.sectionKey}:`, Runs.exposureOptions(history, {
        avoidScenes: settings.avoidScenes || [], avoidItems: settings.avoidItems || [],
      }));
    const result = describeRun(settings.sectionKey, run.mask, seed, drawn, settings.templates);
    result.shortfall = Math.max(0, (Number(settings.count) || 0) - result.questions.length);
    return result;
  }

  // A teaching check, not a module blueprint: Geometry gets half the set,
  // with the other domains still present so the student must choose a method.
  // Keep one design per question and split each domain between Easy/Medium.
  // A smaller accessible pool stays smaller rather than borrowing from Hard
  // or silently dropping a domain. Normal run codes reproduce the whole set.
  const TRANSFER_TARGETS = {
    "Geometry and Trigonometry": 6,
    Algebra: 2,
    "Advanced Math": 2,
    "Problem-Solving and Data Analysis": 2,
  };

  // Options match buildTemplateRun (sectionKey must be sat-math). Record the
  // returned run once with Progress.serveTemplates, using servedMaskCode.
  function buildTransferRun(options) {
    const settings = options || {};
    const sectionKey = settings.sectionKey || "sat-math";
    if (sectionKey !== "sat-math") throw new RangeError("The transfer check is for SAT Math.");
    const templates = settings.templates || [];
    const history = settings.history || { serve: 0, lastServed: {}, scenes: {}, mask: "0" };
    const seed = settings.seed || newRunSeed();
    const recency = recencyFor(history, templates);
    const chosen = [];
    Object.entries(TRANSFER_TARGETS).forEach(([domain, count]) => {
      const pool = templates.filter((template) => template.domain === domain &&
        ["Easy", "Medium"].includes(template.difficulty));
      ["Easy", "Medium"].forEach((difficulty) => {
        const choice = Runs.chooseTemplates(pool, {
          count: count / 2, filters: { difficulties: [difficulty] }, seed, recency,
        });
        chosen.push(...choice.templates);
      });
      const ids = new Set(chosen.map((template) => template.id));
      const missing = count - chosen.filter((template) => template.domain === domain).length;
      if (missing > 0) chosen.push(...Runs.chooseTemplates(pool.filter((template) => !ids.has(template.id)), {
        count: missing, seed, recency,
      }).templates);
    });
    const drawn = Runs.drawQuestions(chosen, seed, settings.instantiate, `${sectionKey}:`,
      Runs.exposureOptions(history));
    // The shared drawer may reuse an unavoidable item after exhausting its
    // candidates. A check can reuse a recent item, but must never show the
    // same visible question twice. Settle collisions in the drawer's bit
    // order, retain its shuffled order and pin only the surviving designs.
    const byId = new Map(drawn.map((question) => [question.templateId, question]));
    const identities = new Set();
    const kept = new Set();
    const collisions = [];
    chosen.slice().sort((left, right) => left.bit - right.bit).forEach((template) => {
      const question = byId.get(template.id);
      if (!question) return;
      const identity = itemKey(question);
      if (identity && identities.has(identity)) {
        collisions.push({ templateId: template.id, reason: "duplicate-visible-item" });
        return;
      }
      if (identity) identities.add(identity);
      kept.add(template.id);
    });
    const retained = Object.assign(drawn.filter((question) => kept.has(question.templateId)), {
      attempts: drawn.attempts,
      skipped: drawn.skipped.concat(collisions),
      repeats: drawn.repeats.filter((entry) => kept.has(entry.templateId)),
    });
    const mask = Mask.fromBits(chosen.filter((template) => kept.has(template.id)).map((template) => template.bit));
    const run = describeRun(sectionKey, mask, seed, retained, templates);
    run.shortfall = Math.max(0, 12 - run.questions.length);
    run.domainShortfalls = Object.entries(TRANSFER_TARGETS).map(([domain, requested]) => ({
      domain, requested, actual: run.questions.filter((question) => question.domain === domain).length,
    })).filter((entry) => entry.actual < entry.requested);
    return run;
  }

  // A run code's attempts keyed by template id. Normally lib/runs.js maps
  // them onto the live templates; when a template in the code has retired,
  // its digits are placed with the registry, which keeps every bit.
  function codeAttempts(code, templates, registry) {
    try {
      return Runs.parseRunCode(code, templates).attempts;
    } catch (error) {
      const digits = Runs.parseRunCode(code).attempts;
      if (!digits) return undefined;
      const mask = Runs.parseRunCode(code).mask;
      const entries = ((registry && registry.templates) || [])
        .filter((entry) => Mask.has(mask, entry.bit))
        .sort((left, right) => left.bit - right.bit);
      if (entries.length !== digits.length) return undefined;
      return Object.fromEntries(entries.map((entry, index) => [entry.id, digits[index]]));
    }
  }

  // The run a set code names, drawn again with its seed and each template's
  // recorded attempt. `options`: { code, sectionKey? (for a bare code) or
  // parsed (from parseSetCode), templates, registry?, instantiate }.
  // `missing` counts templates in the code that are no longer live.
  function rebuildRun(options) {
    const settings = options || {};
    const parsed = settings.parsed || parseSetCode(settings.code, settings.sectionKey);
    const live = settings.templates || [];
    const templates = Runs.templatesForMask(live, parsed.mask);
    const attempts = codeAttempts(parsed.code, live, settings.registry);
    const drawn = Runs.drawQuestions(templates, parsed.seed, settings.instantiate, `${parsed.sectionKey}:`,
      attempts ? { attempts } : { legacy: true });
    const run = describeRun(parsed.sectionKey, parsed.mask, parsed.seed, drawn, live);
    run.code = parsed.code;
    run.setCode = formatSetCode(parsed.sectionKey, parsed.code);
    run.missing = Math.max(0, Mask.size(parsed.mask) - templates.length);
    return run;
  }

  // A template mini test: each section's share split across difficulty like
  // the bank mini tests, one question per template, shuffled within its
  // section so the tiers are not in order. `sections`: { [sectionKey]:
  // { templates, history, domainWeights } }. Returns the questions in
  // section order and the runs to record.
  function templateMiniTest(options) {
    const settings = options || {};
    const blueprint = settings.blueprint;
    const seed = settings.seed || newRunSeed();
    const mix = (blueprint && blueprint.difficultyMix) || Core.MINI_TEST_DIFFICULTY_MIX;
    const psatPrefix = blueprint && blueprint.test === "PSAT" ? "psat" : "";
    const questions = [];
    const runs = [];
    blueprint.sections.forEach((entry, sectionIndex) => {
      const info = settings.sections[entry.sectionKey] || {};
      const counts = Core.allocateByWeight(entry.count, mix.map((tier) => tier.weight));
      const sectionQuestions = [];
      const avoidScenes = [];
      const avoidItems = [];
      mix.forEach((tier, tierIndex) => {
        if (!counts[tierIndex]) return;
        const run = buildTemplateRun({
          sectionKey: entry.sectionKey,
          templates: info.templates,
          count: counts[tierIndex],
          filters: { difficulties: [tier.difficulty] },
          seed: `${psatPrefix}${seed}${sectionIndex}${tierIndex}`,
          history: info.history,
          avoidScenes,
          avoidItems,
          domainWeights: info.domainWeights,
          instantiate: settings.instantiate,
        });
        sectionQuestions.push(...run.questions);
        avoidScenes.push(...run.questions.map((question) => question.scene).filter(Boolean));
        avoidItems.push(...run.itemIdentities);
        runs.push(run);
      });
      questions.push(...Core.deterministicShuffle(sectionQuestions, `${psatPrefix}${seed}-${entry.sectionKey}`));
    });
    return { questions, runs };
  }

  // One module of an on-screen SAT or PSAT test (lib/simulation.js): the module
  // blueprint's templates (lib/modules.js), templates served least recently
  // first, never one in `exclude` (the test's earlier modules). Scenes the
  // student has seen, and `avoidScenes` (the earlier modules' scenes), are
  // drawn around when a template has others. `options`: { sectionKey,
  // module ("1", "h", or "e"), test? ("SAT" | "PSAT"), profile?, templates,
  // seed?, history, exclude?, avoidScenes?, instantiate }. Returns a run like
  // buildTemplateRun's, with the questions in module order, plus `spec`,
  // `chosenIds` (every template chosen, drawn or not), and `shortfalls`
  // (lib/modules.js chooseModule).
  function buildModuleRun(options) {
    const settings = options || {};
    const templates = settings.templates || [];
    const history = settings.history || { serve: 0, lastServed: {}, scenes: {}, mask: "0" };
    const profile = Modules.normalizeProfile(settings);
    const rawSeed = settings.seed || newRunSeed();
    const seed = profile === "PSAT" && !/^psat/i.test(String(rawSeed)) ? `psat${rawSeed}` : rawSeed;
    const spec = Modules.moduleSpec(settings.sectionKey, settings.module || "1", { profile });
    const chosen = Modules.chooseModule(templates, spec, {
      seed,
      exclude: settings.exclude || [],
      recency: recencyFor(history, templates),
    });
    const drawn = Runs.drawQuestions(chosen.templates, seed, settings.instantiate,
      `${settings.sectionKey}:`, Runs.exposureOptions(history, {
        avoidScenes: settings.avoidScenes || [], avoidItems: settings.avoidItems || [],
      }));
    const run = describeRun(settings.sectionKey, chosen.mask, seed, drawn, templates);
    const byTemplate = new Map(run.questions.map((question) => [question.templateId, question]));
    run.questions = chosen.templates.map((template) => byTemplate.get(template.id)).filter(Boolean);
    run.templateIds = run.questions.map((question) => question.templateId);
    run.itemIdentities = run.questions.map(Runs.visibleIdentity).filter(Boolean);
    run.shortfall = Math.max(0, spec.size - run.questions.length);
    run.spec = spec;
    run.profile = profile;
    run.chosenIds = chosen.templates.map((template) => template.id);
    run.shortfalls = chosen.shortfalls;
    return run;
  }

  // One canonical student-visible identity for selection and analytics.
  const itemKey = Runs.visibleIdentity;

  const DRILL_SPARE_ROUNDS = 3;

  // A drill: `count` questions on one skill, at one tier or every tier
  // (`difficulty` null). A skill may have only two or three templates at a
  // tier, so a drill takes rounds: each round draws one question from every
  // template with a fresh seed ("<seed>" plus the round in base 36), scenes
  // the student or this drill has shown going last, and keeps the questions
  // that avoid earlier items in the drill. Exhausted candidate pools reuse
  // an item with explicit metadata so the requested length stays intact.
  // Templates served least recently lead each round. `options`: { sectionKey, templates, skill,
  // difficulty?, count, seed?, history, instantiate }. Returns { questions,
  // templates (how many templates match), served: one { templateIds, scenes,
  // mask } per round for Progress.serveTemplates }.
  function buildDrill(options) {
    const settings = options || {};
    const history = settings.history || { serve: 0, lastServed: {}, scenes: {}, mask: "0" };
    const pool = (settings.templates || []).filter((template) =>
      template.skill === settings.skill &&
      (!settings.difficulty || template.difficulty === settings.difficulty));
    const count = Math.max(0, Math.trunc(Number(settings.count) || 0));
    const result = { questions: [], templates: pool.length, served: [], itemIdentities: [],
      repeats: [], skipped: [], shortfall: count };
    if (!pool.length || !count) return result;
    const seed = settings.seed || newRunSeed();
    const recency = recencyFor(history, pool);
    const freshness = (templateId) => (Object.prototype.hasOwnProperty.call(recency, templateId)
      ? recency[templateId] : -1);
    const byId = new Map(pool.map((template) => [template.id, template]));
    const avoidScenes = [];
    const avoidItems = [];
    let idle = 0;
    for (let round = 0; result.questions.length < count && idle < DRILL_SPARE_ROUNDS; round += 1) {
      const drawn = Runs.drawQuestions(pool, `${seed}${round.toString(36)}`, settings.instantiate,
        `${settings.sectionKey}:`, Runs.exposureOptions(history, { avoidScenes, avoidItems }));
      const ordered = Array.from(drawn)
        .map((question, place) => ({ question, place }))
        .sort((left, right) => freshness(left.question.templateId) - freshness(right.question.templateId) ||
          left.place - right.place)
        .map((entry) => entry.question);
      const served = { templateIds: [], scenes: {}, itemIdentities: [] };
      ordered.forEach((question) => {
        if (result.questions.length >= count) return;
        const identity = itemKey(question);
        result.questions.push(question);
        served.templateIds.push(question.templateId);
        if (identity) {
          result.itemIdentities.push(identity);
          served.itemIdentities.push(identity);
          avoidItems.push(identity);
        }
        if (question.scene) {
          served.scenes[question.templateId] = question.scene;
          avoidScenes.push(question.scene);
        }
        result.repeats.push(...drawn.repeats.filter((entry) => entry.questionId === question.id));
      });
      result.skipped.push(...drawn.skipped);
      if (served.templateIds.length) {
        served.mask = Mask.toCode(Mask.fromBits(served.templateIds.map((id) => byId.get(id).bit)));
        result.served.push(served);
        idle = 0;
      } else idle += 1;
    }
    result.shortfall = Math.max(0, count - result.questions.length);
    return result;
  }

  // Places the questions of `parts` (lists, the first the main level) in
  // one drill: the later lists' questions spread evenly through it, so a
  // drill of 7 Medium and 3 Hard reads M M H M M H M M H M, not all Hard at
  // the end. Order inside each list is kept.
  function spread(parts) {
    const [main, ...others] = parts.map((list) => (list || []).slice());
    const extra = others.flat();
    const total = main.length + extra.length;
    if (!extra.length) return main;
    const slots = new Set(extra.map((_, index) => Math.floor(((index + 1) * total) / (extra.length + 1))));
    const result = [];
    for (let place = 0; place < total; place += 1) {
      const list = slots.has(place) && extra.length ? extra : main.length ? main : extra;
      result.push(list.shift());
    }
    return result;
  }

  function joinDrills(drills, ordered) {
    const questions = ordered;
    return {
      questions,
      templates: drills.reduce((sum, drill) => sum + drill.templates, 0),
      served: drills.flatMap((drill) => drill.served),
      itemIdentities: drills.flatMap((drill) => drill.itemIdentities),
      repeats: drills.flatMap((drill) => drill.repeats),
      skipped: drills.flatMap((drill) => drill.skipped),
      shortfall: drills.reduce((sum, drill) => sum + drill.shortfall, 0),
    };
  }

  // A drill on one skill with its questions split by tier, as the SAT Math
  // plan's step asks once a skill is routine at Medium (`mix`:
  // { Medium: 7, Hard: 3 }). Each tier is a buildDrill of its own, Hard
  // spread through the Medium questions; a tier the skill has no template
  // at gives its share to the other. `options`: buildDrill's, with `mix`
  // in place of `difficulty` and `count`. Returns buildDrill's shape.
  function buildMixedDrill(options) {
    const settings = options || {};
    const mix = settings.mix || {};
    const tiers = ["Easy", "Medium", "Hard"].filter((tier) => Number(mix[tier]) > 0);
    const has = (tier) => (settings.templates || []).some((template) => template.skill === settings.skill && template.difficulty === tier);
    const counts = {};
    tiers.forEach((tier) => {
      const target = has(tier) ? tier : tiers.find(has);
      if (target) counts[target] = (counts[target] || 0) + Number(mix[tier]);
    });
    const seed = settings.seed || newRunSeed();
    const drills = Object.keys(counts).map((tier) => buildDrill(Object.assign({}, settings, {
      difficulty: tier, count: counts[tier], seed: `${seed}${tier.charAt(0).toLowerCase()}`,
    })));
    const lead = Object.keys(counts).sort((left, right) => counts[right] - counts[left]);
    const ordered = spread(lead.map((tier) => drills[Object.keys(counts).indexOf(tier)].questions));
    return joinDrills(drills, ordered);
  }

  // A mixed set (the plan's rotation, lib/analytics.js mixedSpec): `spec`
  // is [{ skill, Medium, Hard }]; each skill's questions come from a drill
  // at each tier (several seeds per template when a skill has few), a tier
  // with no template giving its share to the other, and the whole set is
  // shuffled with `seed` so no skill or tier sits together. `options`:
  // { sectionKey, templates, spec, seed?, history, instantiate }. Returns
  // buildDrill's shape over the whole set.
  function buildMixedSet(options) {
    const settings = options || {};
    const seed = settings.seed || newRunSeed();
    const drills = [];
    (settings.spec || []).forEach((entry, index) => {
      const mix = { Medium: Number(entry.Medium) || 0, Hard: Number(entry.Hard) || 0 };
      if (!mix.Medium && !mix.Hard) return;
      drills.push(buildMixedDrill({
        sectionKey: settings.sectionKey,
        templates: settings.templates,
        skill: entry.skill,
        mix,
        seed: `${seed}${index.toString(36)}`,
        history: settings.history,
        instantiate: settings.instantiate,
      }));
    });
    const questions = Core.deterministicShuffle(drills.flatMap((drill) => drill.questions), `${seed}-mixed`);
    return joinDrills(drills, questions);
  }

  function seededOrder(text) {
    let value = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      value ^= text.charCodeAt(index);
      value = Math.imul(value, 16777619);
    }
    return value >>> 0;
  }

  // The SAT Math skills where a graph genuinely solves the question:
  // systems, nonlinear equations and functions, linear equations in two
  // variables, inequalities, circles and two-variable data. The Desmos drill
  // takes most of its questions from them.
  const DESMOS_SKILLS = ["Systems of two linear equations", "Systems of equations", "Nonlinear equations",
    "Nonlinear functions", "Linear equations in two variables", "Linear inequalities", "Circles", "Two-variable data"];
  // A route's "fails" line comparing it with working by hand: as fast or
  // faster, exact, a check only. Said only of a stated case ("when", "with
  // two clean points", "for a short list"), it does not count.
  const HAND_FIRST = new RegExp(["\\b(usually|often|anyway)\\b[^.;]*\\b(faster|quicker|as quick|as fast)\\b",
    "\\b(faster|quicker)\\b[^.;]*\\b(usually|often|anyway)\\b", "\\b(just|about) as (quick|fast)\\b", "\\bas fast\\b",
    "\\bis (exact|the exact route)\\b", "\\bin one (line|step)\\b", "\\btakes one line\\b", "\\b(mainly|is|as) a check\\b",
    "\\bis (faster|quicker)\\b"].join("|"), "i");
  const HAND_CASE = /^(when|for a|with)\b|\bwhen\b|\bwith (two|five|small)\b|\bonce you see\b/i;

  // Whether a route's own words say working by hand is usually as fast or
  // faster (content/desmos-routes.json "fails"): used only when a route entry
  // does not carry an explicit boolean `drill` flag.
  function handFirst(route) {
    const sentences = String((route && route.fails) || "").split(/[.;]\s+/);
    return sentences.some((sentence) => HAND_FIRST.test(sentence) && !HAND_CASE.test(sentence));
  }

  // Whether a routed template belongs in the Desmos drill: an explicit
  // boolean `route.drill` governs first (true = eligible, false = excluded);
  // older entries without `drill` fall back to `!handFirst(route)`.
  function desmosDrillEligible(route) {
    if (!route || typeof route !== "object") return false;
    if (typeof route.drill === "boolean") return route.drill;
    return !handFirst(route);
  }

  // The templates a Desmos drill draws from: every SAT Math template whose
  // id has a route in `routes` (window.LiminalDesmosRoutes.sections[...]),
  // leaving out routes excluded by `route.drill === false` or, when `drill` is
  // omitted, `handFirst` (unless too few remain). `options.preferred`
  // (default 7) of `options.count` (default 10) come from `options.skills`
  // (default DESMOS_SKILLS), the rest from other skills; either group fills in
  // for the other when short. Within a group the skills take turns, in a
  // seeded order, each giving its least recently served template first
  // (`options.recency`, recencyFor).
  function chooseDesmosTemplates(templates, routes, options) {
    const settings = options || {};
    const count = Math.max(0, Math.trunc(Number(settings.count) || 10));
    const recency = settings.recency || {};
    const seed = String(settings.seed || "");
    const preferredSkills = new Set(settings.skills || DESMOS_SKILLS);
    const wantPreferred = Math.min(count, settings.preferred === undefined ? 7 : Math.max(0, Math.trunc(settings.preferred)));
    const freshness = (template) => (Object.prototype.hasOwnProperty.call(recency, template.id) ? Number(recency[template.id]) : -1);
    const routed = (templates || []).filter((template) => routes && typeof routes === "object" &&
      Object.prototype.hasOwnProperty.call(routes, template.id));
    const good = routed.filter((template) => desmosDrillEligible(routes[template.id]));
    const pool = good.length >= count ? good : good.concat(routed.filter((template) => !desmosDrillEligible(routes[template.id])));
    // Skills take turns; within one, least recently served first.
    const turns = (list) => {
      const bySkill = new Map();
      list.slice().sort((left, right) => freshness(left) - freshness(right) ||
        seededOrder(`${seed}|${left.id}`) - seededOrder(`${seed}|${right.id}`))
        .forEach((template) => {
          if (!bySkill.has(template.skill)) bySkill.set(template.skill, []);
          bySkill.get(template.skill).push(template);
        });
      const skills = [...bySkill.keys()].sort((left, right) => seededOrder(`${seed}|${left}`) - seededOrder(`${seed}|${right}`));
      const ordered = [];
      for (let round = 0; ordered.length < list.length; round += 1) {
        skills.forEach((skill) => {
          const template = bySkill.get(skill)[round];
          if (template) ordered.push(template);
        });
      }
      return ordered;
    };
    const preferred = turns(pool.filter((template) => preferredSkills.has(template.skill)));
    const other = turns(pool.filter((template) => !preferredSkills.has(template.skill)));
    const fromPreferred = Math.min(preferred.length, Math.max(wantPreferred, count - other.length));
    return preferred.slice(0, fromPreferred).concat(other.slice(0, count - fromPreferred));
  }


  // Pure counts for setup/report warnings; selection metadata stays out of
  // individual question screens. A question can repeat both its item and topic.
  function runWarnings(run) {
    const repeats = (run && run.repeats) || [];
    return {
      repeatedItems: repeats.filter((entry) => entry.withinRunItem || entry.recentItem).length,
      repeatedScenes: repeats.filter((entry) => entry.withinRunScene || entry.recentScene).length,
      missingQuestions: Number(run && run.shortfall) || 0,
      borrowedQuestions: ((run && run.shortfalls) || [])
        .reduce((sum, entry) => sum + (entry.borrowed || []).reduce((total, part) => total + part.count, 0), 0),
    };
  }

  // Keeps the first question of each template, so a review set too takes at
  // most one question per template.
  function onePerTemplate(questions) {
    const seen = new Set();
    return (questions || []).filter((question) => {
      const key = question.templateId || question.id;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  // The template filters a mode builds with: the form's topic filters for
  // targeted practice, none for a whole-section mix.
  function runFilters(mode, formFilters) {
    return mode === "targeted" ? formFilters || {} : {};
  }

  // Template ids of the items a finished set missed (wrong, blank, or right
  // only after a hint), in set order, once each.
  function missedTemplateIds(items) {
    const ids = [];
    (items || []).forEach((item) => {
      const templateId = item.question && item.question.templateId;
      if (!templateId || (item.answered && item.correct && !item.hinted)) return;
      if (!ids.includes(templateId)) ids.push(templateId);
    });
    return ids;
  }

  return {
    TEMPLATE_SECTIONS,
    LEARN_SECTIONS,
    SET_CODE_PREFIXES,
    usesTemplates,
    slug,
    learnPageId,
    learnHref,
    practiceHash,
    parseRoute,
    findSkill,
    domainWeights,
    templateVersions,
    templateCount,
    registryTemplates,
    formatSetCode,
    parseSetCode,
    newRunSeed,
    recencyFor,
    buildTemplateRun,
    buildTransferRun,
    TRANSFER_TARGETS,
    rebuildRun,
    templateMiniTest,
    buildModuleRun,
    buildDrill,
    buildMixedDrill,
    buildMixedSet,
    chooseDesmosTemplates,
    DESMOS_SKILLS,
    desmosDrillEligible,
    handFirst,
    itemKey,
    runWarnings,
    onePerTemplate,
    runFilters,
    missedTemplateIds,
  };
});
