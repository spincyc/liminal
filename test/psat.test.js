"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const Core = require("../src/lib/core");
const Runs = require("../src/lib/runs");
const Modules = require("../src/lib/modules");
const Simulation = require("../src/lib/simulation");
const Practice = require("../src/lib/practice");
const Booklet = require("../src/lib/booklet");
const Progress = require("../src/lib/progress");
const Analytics = require("../src/lib/analytics");
const ProgressIO = require("../src/lib/progress-io");
const Learn = require("../src/lib/learn-markup");
const S = require("../src/lib/families/shared");
const catalog = require("../content/catalog.json");
const rwFamilies = require("../src/lib/families/sat/reading-writing");
const mathFamilies = require("../src/lib/families/sat/math");
const rwRegistry = require("../content/templates/sat-reading-writing.json");
const mathRegistry = require("../content/templates/sat-math.json");

const RW = "sat-reading-writing";
const MATH = "sat-math";

const LIVE_TEMPLATES = {
  [RW]: Runs.catalogTemplates(rwFamilies, rwRegistry),
  [MATH]: Runs.catalogTemplates(mathFamilies, mathRegistry),
};

function loadSite(search, storedTest = "SAT", nodes = []) {
  const storage = new Map([
    ["liminal:test:v1", JSON.stringify(storedTest)],
    ["liminal:progress:v3", "saved-progress"],
  ]);
  const document = {
    documentElement: { dataset: {} },
    querySelectorAll(selector) {
      if (selector === "[data-test-only]") return nodes.filter((n) => n.dataset && n.dataset.testOnly !== undefined);
      if (selector === "[data-test-option]") return nodes.filter((n) => n.dataset && n.dataset.testOption !== undefined);
      if (selector === "[data-test-name]") return nodes.filter((n) => n.isTestName);
      return [];
    },
  };
  const window = { location: { search }, addEventListener() {} };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../src/app/site.js"), "utf8"), {
    document,
    window,
    URLSearchParams,
    localStorage: {
      getItem: (key) => storage.get(key) || null,
      setItem: (key, value) => storage.set(key, value),
    },
  });
  return { site: window.LiminalSite, storage, document };
}

/* ----------------------------------------------------- switcher & HTML */

test("site.js supports SAT | PSAT | ACT switcher, ?test=PSAT, multi-token data-test-only, and keeps testOf backward-compatible", () => {
  const satOnly = { dataset: { testOnly: "SAT" }, hidden: false };
  const psatOnly = { dataset: { testOnly: "PSAT" }, hidden: true };
  const satPsat = { dataset: { testOnly: "SAT PSAT" }, hidden: false };
  const actOnly = { dataset: { testOnly: "ACT" }, hidden: true };
  const nameNode = { isTestName: true, textContent: "SAT" };
  const optSat = { dataset: { testOption: "SAT" }, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {} };
  const optPsat = { dataset: { testOption: "PSAT" }, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {} };
  const optAct = { dataset: { testOption: "ACT" }, attrs: {}, setAttribute(k, v) { this.attrs[k] = v; }, addEventListener() {} };
  const nodes = [satOnly, psatOnly, satPsat, actOnly, nameNode, optSat, optPsat, optAct];

  const { site, storage, document } = loadSite("?test=PSAT", "SAT", nodes);
  assert.deepEqual(Array.from(site.TESTS), ["SAT", "PSAT", "ACT"]);
  assert.equal(site.getTest(), "PSAT");
  assert.equal(document.documentElement.dataset.test, "PSAT");
  assert.equal(storage.get("liminal:progress:v3"), "saved-progress");
  assert.equal(satOnly.hidden, true);
  assert.equal(psatOnly.hidden, false);
  assert.equal(satPsat.hidden, false);
  assert.equal(actOnly.hidden, true);
  assert.equal(nameNode.textContent, "PSAT");
  assert.equal(optSat.attrs["aria-pressed"], "false");
  assert.equal(optPsat.attrs["aria-pressed"], "true");
  assert.equal(optAct.attrs["aria-pressed"], "false");

  // Switching to ACT hides SAT PSAT and shows ACT only.
  site.setTest("ACT");
  assert.equal(satPsat.hidden, true);
  assert.equal(psatOnly.hidden, true);
  assert.equal(actOnly.hidden, false);

  // Switching back to SAT keeps SAT and SAT PSAT visible, hides PSAT-only.
  site.setTest("SAT");
  assert.equal(satOnly.hidden, false);
  assert.equal(satPsat.hidden, false);
  assert.equal(psatOnly.hidden, true);

  // testOf retains its exact SAT/ACT section mapping.
  assert.equal(site.testOf("sat-math"), "SAT");
  assert.equal(site.testOf("sat-reading-writing"), "SAT");
  assert.equal(site.testOf("act-english"), "ACT");
});

test("practice.html and print.html expose SAT | PSAT | ACT switch in order with unique IDs", () => {
  for (const file of ["../src/practice.html", "../src/print.html"]) {
    const html = fs.readFileSync(path.join(__dirname, file), "utf8");
    const options = [...html.matchAll(/data-test-option="([A-Z]+)"/g)].map((m) => m[1]);
    assert.deepEqual(options, ["SAT", "PSAT", "ACT"], `${file} has SAT | PSAT | ACT switch`);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
    const unique = new Set(ids);
    assert.equal(ids.length, unique.size, `${file} has no duplicate IDs`);
  }
});

/* ----------------------------------------------------- blueprints & core */

test("core.js defines official PSAT/NMSQT & PSAT 10 full and mini blueprints and seed scoping", () => {
  const full = Core.blueprintById("psat-full");
  assert.ok(full);
  assert.equal(full.test, "PSAT");
  assert.equal(Core.blueprintTotal(full), 98);
  assert.equal(full.minutes, 134);
  assert.equal(full.breakAfter, 1);
  assert.deepEqual(
    full.sections.map((s) => [s.sectionKey, s.count, s.minutes]),
    [
      [RW, 27, 32],
      [RW, 27, 32],
      [MATH, 22, 35],
      [MATH, 22, 35],
    ],
  );

  const mini = Core.blueprintById("psat-mini");
  assert.ok(mini);
  assert.equal(mini.test, "PSAT");
  assert.equal(Core.blueprintTotal(mini), 20);
  assert.equal(mini.minutes, 28);
  assert.deepEqual(
    mini.sections.map((s) => [s.sectionKey, s.count, s.minutes]),
    [
      [RW, 11, 13],
      [MATH, 9, 15],
    ],
  );
  assert.equal(mini.difficultyMix, Core.PSAT_MINI_TEST_DIFFICULTY_MIX);
  assert.deepEqual(Core.answerLetters("PSAT", 1), ["A", "B", "C", "D"]);
  assert.deepEqual(Core.answerLetters("PSAT", 2), ["A", "B", "C", "D"]);
});

/* ------------------------------------------ adaptive modules & templates */

test("modules.js applies moderated PSAT difficulty mixes while leaving SAT untouched", () => {
  for (const key of [RW, MATH]) {
    const satM1 = Modules.moduleSpec(key, "1");
    const psatM1 = Modules.moduleSpec(key, "1", { profile: "PSAT" });
    const satM2h = Modules.moduleSpec(key, "h");
    const psatM2h = Modules.moduleSpec(key, "h", { profile: "PSAT" });
    const psatM2e = Modules.moduleSpec(key, "e", { profile: "PSAT" });

    assert.equal(psatM1.size, satM1.size);
    assert.equal(psatM1.minutes, satM1.minutes);
    assert.equal(psatM1.profile, "PSAT");
    assert.equal(satM1.profile, "SAT");
    assert.ok(psatM1.mix.Hard < satM1.mix.Hard, `${key} PSAT M1 has fewer Hard than SAT M1`);
    assert.ok(psatM1.mix.Easy + psatM1.mix.Medium > satM1.mix.Easy + satM1.mix.Medium,
      `${key} PSAT M1 weights Easy/Medium higher than SAT M1`);
    assert.ok(psatM2h.mix.Hard < satM2h.mix.Hard, `${key} PSAT M2h moderates Hard ceiling vs SAT M2h`);
    assert.ok(psatM2h.mix.Hard > psatM1.mix.Hard, `${key} PSAT M2h is still harder than PSAT M1`);
    assert.ok(psatM2h.mix.Hard > psatM2e.mix.Hard, `${key} PSAT M2h is strictly harder than PSAT M2e`);
    assert.ok(psatM2e.mix.Easy > psatM1.mix.Easy, `${key} PSAT M2e has more Easy than PSAT M1`);
    assert.equal(psatM1.mix.Easy + psatM1.mix.Medium + psatM1.mix.Hard, psatM1.size);
    assert.equal(psatM2h.mix.Easy + psatM2h.mix.Medium + psatM2h.mix.Hard, psatM2h.size);
    assert.equal(psatM2e.mix.Easy + psatM2e.mix.Medium + psatM2e.mix.Hard, psatM2e.size);
  }
});

test("PSAT full-length forms fill all 98 questions with zero shortfalls on live templates and isolate seeds from SAT", () => {
  for (const route of ["h", "e"]) {
    const slots = Modules.fullLengthSlots(route);
    const psatForm = Modules.buildForm(LIVE_TEMPLATES, { seed: "psatseed1", slots, profile: "PSAT" });
    assert.equal(psatForm.profile, "PSAT");
    assert.equal(psatForm.modules.reduce((n, m) => n + m.size, 0), 98);
    assert.equal(psatForm.minutes, 134);
    assert.equal(psatForm.breakAfter, 1);
    assert.equal(psatForm.shortfalls.length, 0, `zero shortfalls on PSAT ${route} route`);
    assert.ok(psatForm.code.startsWith("psat-"), "PSAT form code has psat- prefix");

    // No template repeated across Module 1 and Module 2 within a section.
    const rw1 = new Set(psatForm.modules[0].templates.map((t) => t.id));
    const rw2 = psatForm.modules[1].templates.map((t) => t.id);
    assert.ok(rw2.every((id) => !rw1.has(id)), "RW modules do not overlap");
    const m1 = new Set(psatForm.modules[2].templates.map((t) => t.id));
    const m2 = psatForm.modules[3].templates.map((t) => t.id);
    assert.ok(m2.every((id) => !m1.has(id)), "Math modules do not overlap");

    // Form code parses and rebuilds identically.
    const parsed = Modules.parseFormCode(psatForm.code);
    assert.equal(parsed.profile, "PSAT");
    assert.equal(parsed.seed, "psatseed1");
    const drawn = Modules.drawForm(psatForm, S.instantiate);
    assert.equal(drawn.skipped.length, 0);
    assert.equal(drawn.modules.reduce((n, m) => n + m.questions.length, 0), 98);

    const rebuilt = Modules.rebuildForm(LIVE_TEMPLATES, drawn.code);
    assert.equal(rebuilt.profile, "PSAT");
    assert.equal(rebuilt.drift, false);
    const redrawn = Modules.drawForm(rebuilt, S.instantiate);
    assert.deepEqual(
      redrawn.modules.map((m) => m.questions.map((q) => q.id)),
      drawn.modules.map((m) => m.questions.map((q) => q.id)),
    );
  }

  // Same raw seed produces distinct SAT and PSAT forms and codes.
  const satForm = Modules.buildForm(LIVE_TEMPLATES, { seed: "shared42", slots: Modules.fullLengthSlots("h") });
  const psatForm = Modules.buildForm(LIVE_TEMPLATES, { seed: "shared42", slots: Modules.fullLengthSlots("h"), profile: "PSAT" });
  assert.equal(satForm.profile, "SAT");
  assert.equal(psatForm.profile, "PSAT");
  assert.ok(!satForm.code.startsWith("psat-"));
  assert.ok(psatForm.code.startsWith("psat-"));
  assert.notDeepEqual(
    satForm.modules[0].templates.map((t) => t.id),
    psatForm.modules[0].templates.map((t) => t.id),
  );
});

/* ------------------------------------------- simulation & practice engine */

test("Simulation and Practice run PSAT full-length adaptive tests and mini tests without score predictions", () => {
  let state = Simulation.create({ kind: "full", test: "PSAT", id: "t-psat-1", seed: "abc123", now: 1_000_000 });
  assert.equal(state.test, "PSAT");
  assert.match(Simulation.runTitle(state), /PSAT\/NMSQT & PSAT 10/);
  assert.equal(Simulation.restore(JSON.parse(JSON.stringify(state))).test, "PSAT");

  // Module 1 RW (score high -> routes to harder PSAT M2).
  let step = Simulation.currentStep(state);
  assert.equal(step.type, "module");
  assert.equal(step.sectionKey, RW);
  assert.equal(step.test, "PSAT");
  assert.equal(step.size, 27);
  assert.equal(step.minutes, 32);
  const rwSeed = Simulation.moduleSeed(state);
  assert.ok(rwSeed.startsWith("psat"), "PSAT simulation scopes moduleSeed");
  const rw1Run = Practice.buildModuleRun({
    sectionKey: RW, module: "1", test: "PSAT", templates: LIVE_TEMPLATES[RW],
    seed: rwSeed, instantiate: S.instantiate,
  });
  assert.equal(rw1Run.profile, "PSAT");
  assert.equal(rw1Run.questions.length, 27);
  assert.doesNotThrow(() => Runs.parseRunCode(rw1Run.code), "PSAT run code stays parseable");
  assert.doesNotThrow(() => Practice.parseSetCode(rw1Run.setCode), "PSAT set code stays parseable");

  state = Simulation.beginModule(state, {
    sessionId: "s-rw1", templateIds: rw1Run.chosenIds, questionIds: rw1Run.questions.map((q) => q.id),
    runCode: rw1Run.code, timeLimitSeconds: 32 * 60, now: 1_001_000,
  });
  state = Simulation.finishModule(state, {
    sessionId: "s-rw1",
    items: rw1Run.questions.map((q) => ({ question: q, answered: true, correct: true, hinted: false, timeMs: 30000 })),
    elapsedMs: 20 * 60 * 1000, finishReason: "submit", now: 1_002_000,
  });

  // RW Module 2 must route to harder PSAT module.
  step = Simulation.currentStep(state);
  assert.equal(step.module, "h");
  assert.equal(step.test, "PSAT");
  assert.equal(Modules.moduleSpec(RW, step.module, { profile: "PSAT" }).mix.Hard, 9);
  const rw2Run = Practice.buildModuleRun({
    sectionKey: RW, module: "h", test: "PSAT", templates: LIVE_TEMPLATES[RW],
    seed: Simulation.moduleSeed(state), exclude: Simulation.usedTemplateIds(state, RW), instantiate: S.instantiate,
  });
  assert.equal(rw2Run.spec.mix.Hard, 9);
  state = Simulation.beginModule(state, {
    sessionId: "s-rw2", templateIds: rw2Run.chosenIds, questionIds: rw2Run.questions.map((q) => q.id),
    runCode: rw2Run.code, timeLimitSeconds: 32 * 60, now: 1_003_000,
  });
  state = Simulation.finishModule(state, {
    sessionId: "s-rw2",
    items: rw2Run.questions.map((q) => ({ question: q, answered: true, correct: true, hinted: false, timeMs: 30000 })),
    elapsedMs: 22 * 60 * 1000, finishReason: "submit", now: 1_004_000,
  });

  // 10-minute break between sections.
  step = Simulation.currentStep(state);
  assert.equal(step.type, "break");
  state = Simulation.startBreak(state, 1_005_000);
  state = Simulation.endBreak(state, 1_010_000);

  // Math Module 1 (score low -> routes to easier PSAT M2).
  step = Simulation.currentStep(state);
  assert.equal(step.sectionKey, MATH);
  assert.equal(step.test, "PSAT");
  const m1Run = Practice.buildModuleRun({
    sectionKey: MATH, module: "1", test: "PSAT", templates: LIVE_TEMPLATES[MATH],
    seed: Simulation.moduleSeed(state), instantiate: S.instantiate,
  });
  assert.equal(m1Run.spec.mix.Hard, 4);
  state = Simulation.beginModule(state, {
    sessionId: "s-m1", templateIds: m1Run.chosenIds, questionIds: m1Run.questions.map((q) => q.id),
    runCode: m1Run.code, timeLimitSeconds: 35 * 60, now: 1_011_000,
  });
  state = Simulation.finishModule(state, {
    sessionId: "s-m1",
    items: m1Run.questions.map((q, i) => ({ question: q, answered: true, correct: i < 8, hinted: false, timeMs: 30000 })),
    elapsedMs: 25 * 60 * 1000, finishReason: "submit", now: 1_012_000,
  });

  // Math Module 2 must route to easier PSAT module.
  step = Simulation.currentStep(state);
  assert.equal(step.module, "e");
  assert.equal(step.test, "PSAT");
  const m2Run = Practice.buildModuleRun({
    sectionKey: MATH, module: "e", test: "PSAT", templates: LIVE_TEMPLATES[MATH],
    seed: Simulation.moduleSeed(state), exclude: Simulation.usedTemplateIds(state, MATH), instantiate: S.instantiate,
  });
  assert.equal(m2Run.spec.mix.Hard, 2);
  state = Simulation.beginModule(state, {
    sessionId: "s-m2", templateIds: m2Run.chosenIds, questionIds: m2Run.questions.map((q) => q.id),
    runCode: m2Run.code, timeLimitSeconds: 35 * 60, now: 1_013_000,
  });
  state = Simulation.finishModule(state, {
    sessionId: "s-m2",
    items: m2Run.questions.map((q) => ({ question: q, answered: true, correct: true, hinted: false, timeMs: 30000 })),
    elapsedMs: 25 * 60 * 1000, finishReason: "submit", now: 1_014_000,
  });

  const report = Simulation.report(state);
  assert.equal(report.test, "PSAT");
  assert.equal(report.total, 98);
  assert.doesNotMatch(JSON.stringify(report), /scaled|score/i);
  assert.equal(Simulation.sessionFields(state).test, "PSAT");

  // PSAT mini test draws 20 questions (11 RW + 9 Math) and differs from SAT mini test for same seed.
  const rwWeights = Practice.domainWeights(catalog.sections.find((s) => s.key === RW));
  const mathWeights = Practice.domainWeights(catalog.sections.find((s) => s.key === MATH));
  const psatMini = Practice.templateMiniTest({
    blueprint: Core.blueprintById("psat-mini"),
    seed: "miniseed7",
    sections: {
      [RW]: { templates: LIVE_TEMPLATES[RW], domainWeights: rwWeights },
      [MATH]: { templates: LIVE_TEMPLATES[MATH], domainWeights: mathWeights },
    },
    instantiate: S.instantiate,
  });
  const satMini = Practice.templateMiniTest({
    blueprint: Core.blueprintById("sat"),
    seed: "miniseed7",
    sections: {
      [RW]: { templates: LIVE_TEMPLATES[RW], domainWeights: rwWeights },
      [MATH]: { templates: LIVE_TEMPLATES[MATH], domainWeights: mathWeights },
    },
    instantiate: S.instantiate,
  });
  assert.equal(psatMini.questions.length, 20);
  assert.equal(psatMini.questions.filter((q) => q.sectionKey === RW).length, 11);
  assert.equal(psatMini.questions.filter((q) => q.sectionKey === MATH).length, 9);
  assert.notDeepEqual(
    psatMini.questions.map((q) => q.id),
    satMini.questions.map((q) => q.id),
  );
});

/* ------------------------------------------ printable booklets & LaTeX */

test("PSAT full-length and mini booklets render complete HTML, answer keys, and pure-ASCII LaTeX", () => {
  const built = Modules.buildForm(LIVE_TEMPLATES, {
    seed: "bkpsat1",
    slots: Modules.fullLengthSlots("h"),
    profile: "PSAT",
  });
  const drawn = Modules.drawForm(built, S.instantiate);
  const groups = drawn.modules.map((entry) => ({
    label: `${Modules.SECTIONS[entry.sectionKey].label} — ${entry.module === "1" ? "Module 1" : "Module 2, harder route"}`,
    minutes: entry.minutes,
    directions: entry.directions,
    questions: entry.questions,
  }));
  const blueprint = {
    id: "psat-full",
    test: "PSAT",
    label: "PSAT/NMSQT & PSAT 10 full-length practice test",
    summary: "98 questions in 2 hours 14 minutes with a 10-minute break.",
    notes: [
      "PSAT/NMSQT® and PSAT™ 10 moderated difficulty mix.",
      "Accuracy practice only: never produces a 320–1520 score or NMSC Selection Index.",
    ],
    minutes: 134,
    breakAfter: 1,
  };
  const model = Booklet.buildModel(groups, blueprint, built.seed, { code: drawn.code });
  assert.equal(model.total, 98);
  assert.equal(model.minutes, 134);
  assert.equal(model.code, drawn.code);

  const bookletHtml = Booklet.renderBookletHtml(model, { key: true });
  assert.match(bookletHtml, /PSAT\/NMSQT &amp; PSAT 10 full-length practice test/);
  assert.match(bookletHtml, /ten-minute break/);
  assert.match(bookletHtml, /Answer sheet/);
  assert.match(bookletHtml, /Answer key/);
  assert.ok(bookletHtml.includes(drawn.code));

  const keyHtml = Booklet.renderKeyHtml(model);
  assert.match(keyHtml, /Answer key and explanations/);
  assert.ok(keyHtml.includes(drawn.code));

  const tex = Booklet.renderTex(model);
  assert.equal(/[^\x00-\x7F]/.test(tex), false, "Full PSAT booklet LaTeX is 100% pure ASCII");
  assert.match(tex, /\\textregistered\{\}/);
  assert.match(tex, /\\texttrademark\{\}/);
  assert.match(tex, /Answer sheet/);

  // Mini PSAT booklet LaTeX + HTML.
  const miniBlueprint = Core.blueprintById("psat-mini");
  const rwWeights = Practice.domainWeights(catalog.sections.find((s) => s.key === RW));
  const mathWeights = Practice.domainWeights(catalog.sections.find((s) => s.key === MATH));
  const miniDrawn = Practice.templateMiniTest({
    blueprint: miniBlueprint,
    seed: "minibk2",
    sections: {
      [RW]: { templates: LIVE_TEMPLATES[RW], domainWeights: rwWeights },
      [MATH]: { templates: LIVE_TEMPLATES[MATH], domainWeights: mathWeights },
    },
    instantiate: S.instantiate,
  });
  const miniGroups = miniBlueprint.sections.map((entry) => ({
    label: entry.label,
    minutes: entry.minutes,
    directions: entry.directions,
    questions: miniDrawn.questions.filter((q) => q.sectionKey === entry.sectionKey),
  }));
  const miniModel = Booklet.buildModel(miniGroups, miniBlueprint, "psat-minibk2");
  assert.equal(miniModel.total, 20);
  assert.equal(miniModel.minutes, 28);
  const miniHtml = Booklet.renderBookletHtml(miniModel, { key: true });
  assert.match(miniHtml, /PSAT\/NMSQT &amp; PSAT 10 mini test/);
  assert.match(miniHtml, /Answer key/);
  const miniTex = Booklet.renderTex(miniModel);
  assert.equal(/[^\x00-\x7F]/.test(miniTex), false, "Mini PSAT booklet LaTeX is 100% pure ASCII");
});

test("print.js builds full PSAT module booklets and PSAT mini booklets and rebuilds psat- form codes", async () => {
  const Mask = require("../src/lib/template-mask");
  function mountPrint(search, initialTest = "PSAT") {
    const saved = new Map();
    const elements = new Map();
    let currentTest = initialTest;
    const listeners = [];
    function element(tag) {
      return {
        tag, children: [], listeners: {}, value: "", hidden: false, checked: false,
        classList: { toggle() {} },
        append(...nodes) { this.children.push(...nodes); },
        appendChild(node) { this.children.push(node); },
        querySelector(name) { return this.children.find((node) => node.tag === name); },
        querySelectorAll() { return this.children; },
        addEventListener(name, action) { this.listeners[name] = action; },
        remove() {}, select() {}, focus() {}, click() {},
        set innerHTML(value) { this.children = []; },
      };
    }
    const document = {
      querySelector: () => ({ content: "SIL OPEN FONT LICENSE Version 1.1" }),
      getElementById(id) {
        if (!elements.has(id)) {
          const node = element(id);
          if (id === "moduleSection") node.value = RW;
          if (id === "moduleKind") node.value = "1";
          elements.set(id, node);
        }
        return elements.get(id);
      },
      createElement: element,
      body: element("body"),
      head: { appendChild(script) { script.onload(); } },
    };
    const opened = [];
    const renderOptions = [];
    const window = {
      PracticeCore: Core,
      LiminalRuns: Runs,
      LiminalModules: Modules,
      LiminalTemplateMask: Mask,
      LiminalProgress: Progress,
      PracticeBooklet: {
        buildModel: (groups, blueprint, seedValue, options) => ({
          groups, blueprint, seed: seedValue,
          formCode: (options && options.code) || `${blueprint.id}-${seedValue}`,
          code: (options && options.code) || null,
        }),
        renderKeyHtml: (model, options) => { renderOptions.push(options); return JSON.stringify(model); },
        renderBookletHtml: (model, options) => { renderOptions.push(options); return JSON.stringify(model); },
      },
      LiminalRender: {
        splitStemPassage: (stem) => ({ question: stem }),
        renderText: (text) => ({ outerHTML: String(text) }),
        renderStimulus: (stimulus) => ({ outerHTML: stimulus.content }),
        renderFigure: () => ({ outerHTML: "<svg></svg>" }),
      },
      LiminalSite: {
        getTest: () => currentTest,
        setTest(t) {
          const changed = t !== currentTest;
          currentTest = t;
          if (changed) listeners.forEach((fn) => fn(t));
        },
        onTestChange(fn) { listeners.push(fn); },
      },
      PRACTICE_CATALOG: catalog,
      PRACTICE_TEMPLATES: { [RW]: rwRegistry, [MATH]: mathRegistry },
      LiminalFamilies: { [RW]: rwFamilies, [MATH]: mathFamilies },
      LiminalFamilyShared: S,
      localStorage: {
        getItem: (k) => saved.get(k) || null,
        setItem: (k, v) => saved.set(k, v),
        removeItem: (k) => saved.delete(k),
      },
      location: { href: `https://example.test/print.html${search}`, search },
      history: { replaceState() {} },
      crypto: { getRandomValues(values) { values.fill(7); } },
      open() {
        const page = { document: { open() {}, close() {}, write(text) { this.html = text; } }, close() {} };
        opened.push(page);
        return page;
      },
      setTimeout() {},
    };
    const fetch = async () => ({ ok: true, text: async () => "/* print.css */" });
    const context = vm.createContext({
      window, document, fetch, URL, URLSearchParams, Uint32Array, Blob,
      navigator: { clipboard: { async writeText() {} } }, console,
    });
    vm.runInContext(fs.readFileSync(require.resolve("../src/app/print.js"), "utf8"), context);
    return {
      elements, opened, renderOptions,
      getTest: () => currentTest,
      click: (id) => elements.get(id).listeners.click(),
    };
  }

  // Full PSAT booklet via ?form=psat-full.
  const fullApp = mountPrint("?form=psat-full&seed=psatprint1", "SAT");
  assert.equal(fullApp.getTest(), "PSAT");
  await fullApp.click("openTestBtn");
  const fullBuilt = JSON.parse(fullApp.opened.at(-1).document.html);
  assert.equal(fullBuilt.blueprint.test, "PSAT");
  assert.equal(fullBuilt.groups.reduce((sum, g) => sum + g.questions.length, 0), 98);
  assert.ok(fullBuilt.code.startsWith("psat-"));
  assert.equal(fullApp.renderOptions[0].key, true, "PSAT booklets append the answer key");

  // Rebuilding the psat- code from SAT mode switches back to PSAT and rebuilds identically.
  const rebuildApp = mountPrint(`?code=${encodeURIComponent(fullBuilt.code)}`, "SAT");
  assert.equal(rebuildApp.getTest(), "PSAT");
  await rebuildApp.click("openTestBtn");
  const rebuilt = JSON.parse(rebuildApp.opened.at(-1).document.html);
  assert.deepEqual(
    rebuilt.groups.map((g) => g.questions.map((q) => q.id)),
    fullBuilt.groups.map((g) => g.questions.map((q) => q.id)),
  );

  // PSAT mini booklet via ?form=psat-mini.
  const miniApp = mountPrint("?form=psat-mini&seed=psatmini1", "SAT");
  assert.equal(miniApp.getTest(), "PSAT");
  await miniApp.click("openTestBtn");
  const miniBuilt = JSON.parse(miniApp.opened.at(-1).document.html);
  assert.equal(miniBuilt.blueprint.id, "psat-mini");
  assert.equal(miniBuilt.blueprint.test, "PSAT");
  assert.equal(miniBuilt.groups.length, 2);
  assert.equal(miniBuilt.groups[0].questions.length, 11);
  assert.equal(miniBuilt.groups[1].questions.length, 9);
  assert.equal(miniApp.renderOptions[0].key, true);
});

/* ----------------------- official scores, NMSC Selection Index & progress */

test("PSAT/NMSQT & PSAT 10 official score validation and exact NMSC Selection Index arithmetic", () => {
  const now = Date.parse("2026-11-15T12:00:00Z");

  // Exact NMSC Selection Index boundaries & RW double-weight verification.
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt", readingWriting: 160, math: 160 }), 48);
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt", readingWriting: 760, math: 760 }), 228);
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt", readingWriting: 740, math: 700 }), 218);
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt", readingWriting: 700, math: 740 }), 214);
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt-practice", readingWriting: 680, math: 720 }), 208);

  // PSAT 10 NEVER qualifies for NMSC Selection Index!
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-10", readingWriting: 760, math: 760 }), null);
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-10-practice", readingWriting: 740, math: 700 }), null);

  // Missing a section or non-PSAT kinds return null.
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt", readingWriting: 740 }), null);
  assert.equal(Progress.nmscSelectionIndex({ kind: "psat-nmsqt", total: 1440 }), null);
  assert.equal(Progress.nmscSelectionIndex({ kind: "sat", readingWriting: 740, math: 700 }), null);
  assert.equal(Progress.nmscSelectionIndex({ kind: "act", composite: 34 }), null);

  // Valid PSAT/NMSQT score auto-computes Total when omitted.
  const okNmsqt = Analytics.cleanOfficialScore({
    test: "PSAT",
    date: "2026-10-15",
    kind: "psat-nmsqt",
    label: "October PSAT/NMSQT",
    readingWriting: "740",
    math: "700",
  }, { now });
  assert.deepEqual(okNmsqt.errors, []);
  assert.equal(okNmsqt.score.test, "PSAT");
  assert.equal(okNmsqt.score.total, 1440);
  assert.equal(okNmsqt.score.readingWriting, 740);
  assert.equal(okNmsqt.score.math, 700);
  assert.equal(Analytics.nmscSelectionIndex(okNmsqt.score), 218);

  // Reject mismatched Total, out-of-range, off-step, future date, and empty scores.
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-10-15", kind: "psat-nmsqt", total: "1450", readingWriting: "740", math: "700",
  }, { now }).errors.includes("total-mismatch"));
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-10-15", kind: "psat-nmsqt", readingWriting: "770", math: "700",
  }, { now }).errors.includes("readingWriting"));
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-10-15", kind: "psat-nmsqt", readingWriting: "150", math: "700",
  }, { now }).errors.includes("readingWriting"));
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-10-15", kind: "psat-nmsqt", readingWriting: "655", math: "700",
  }, { now }).errors.includes("readingWriting"));
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-10-15", kind: "psat-10", total: "1530",
  }, { now }).errors.includes("total"));
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-12-01", kind: "psat-10", total: "1200",
  }, { now }).errors.includes("date"));
  assert.ok(Analytics.cleanOfficialScore({
    test: "PSAT", date: "2026-10-15", kind: "psat-10",
  }, { now }).errors.includes("scores"));
});

test("PSAT plan, official comparison, weekly report, and progress v3 export/import round-trip cleanly", () => {
  const day = Date.parse("2026-10-14T15:00:00Z");
  let record = Progress.empty();
  record = Progress.setPlan(record, { testDate: "2026-10-20", weeklyQuestions: 120 }, "PSAT");
  record = Progress.setPlan(record, { testDate: "2027-03-06", weeklyQuestions: 150 }, "SAT");
  assert.equal(Progress.planFor(record, "PSAT").testDate, "2026-10-20");
  assert.equal(Progress.planFor(record, "PSAT").weeklyQuestions, 120);
  assert.equal(Progress.planFor(record, "SAT").testDate, "2027-03-06");
  assert.equal(Progress.planFor(record, "ACT").testDate, undefined);

  // Add SAT, PSAT/NMSQT, PSAT 10, and ACT scores to verify strict test isolation.
  record = Progress.addOfficialScore(record, {
    id: "o-sat", test: "SAT", kind: "practice", date: "2026-10-10", readingWriting: 720, math: 750, at: day,
  });
  record = Progress.addOfficialScore(record, {
    id: "o-psat-nmsqt", test: "PSAT", kind: "psat-nmsqt", date: "2026-10-15",
    label: "Fall PSAT/NMSQT", readingWriting: 740, math: 700, total: 1440, at: day,
  });
  record = Progress.addOfficialScore(record, {
    id: "o-psat-10", test: "PSAT", kind: "psat-10", date: "2026-04-12",
    label: "Spring PSAT 10", readingWriting: 680, math: 660, total: 1340, at: day - 86400000,
  });
  record = Progress.addOfficialScore(record, {
    id: "o-act", test: "ACT", kind: "act", date: "2026-10-12", composite: 32, at: day,
  });

  // Record shared SAT/PSAT attempts within 28 days before 2026-10-15.
  const attempts = [
    { id: "a1", questionId: `${RW}:t1:1`, sectionKey: RW, test: "SAT", source: "template", difficulty: "Medium", correct: true, answered: true, timestamp: day },
    { id: "a2", questionId: `${RW}:t2:1`, sectionKey: RW, test: "SAT", source: "template", difficulty: "Hard", correct: false, answered: true, timestamp: day },
    { id: "a3", questionId: `${MATH}:m1:1`, sectionKey: MATH, test: "SAT", source: "template", difficulty: "Medium", correct: true, answered: true, timestamp: day },
    { id: "a4", questionId: `${MATH}:m2:1`, sectionKey: MATH, test: "SAT", source: "template", difficulty: "Hard", correct: true, answered: true, timestamp: day },
  ];
  record = Progress.recordAttempts(record, attempts);

  assert.equal(Progress.attemptsFor(record, { test: "PSAT" }).length, 4, "PSAT shares SAT attempts");
  assert.equal(Progress.officialScoresFor(record, "PSAT").length, 2, "PSAT sees only PSAT official scores");
  assert.equal(Progress.officialScoresFor(record, "SAT").length, 1, "SAT sees only SAT official scores");

  const comparison = Analytics.officialComparison(Progress.attemptsFor(record, { test: "PSAT" }), record.officialScores, { test: "PSAT" });
  assert.equal(comparison.length, 2);
  const psat10Row = comparison.find((r) => r.score.id === "o-psat-10");
  const nmsqtRow = comparison.find((r) => r.score.id === "o-psat-nmsqt");
  assert.equal(psat10Row.total, 1340);
  assert.equal(psat10Row.nmscIndex, null, "PSAT 10 has no NMSC Selection Index");
  assert.equal(nmsqtRow.total, 1440);
  assert.equal(nmsqtRow.nmscIndex, 218, "PSAT/NMSQT computes exact (2*740+700)/10 = 218");
  assert.equal(nmsqtRow.sections.readingWriting.attempted, 2);
  assert.equal(nmsqtRow.sections.readingWriting.accuracy, 0.5);
  assert.equal(nmsqtRow.sections.math.attempted, 2);
  assert.equal(nmsqtRow.sections.math.accuracy, 1);

  // Weekly report for PSAT keeps PSAT official scores & test date, never estimates scores.
  const satSections = catalog.sections.filter((s) => s.test === "SAT");
  const rows = Analytics.skillMap(Progress.attemptsFor(record, { test: "PSAT" }), satSections, { tiered: Practice.usesTemplates });
  const weekly = Analytics.weeklyReport({
    test: "PSAT",
    attempts: Progress.attemptsFor(record, { test: "PSAT" }),
    sessions: record.sessions,
    rows,
    officialScores: record.officialScores,
    testDate: Progress.planFor(record, "PSAT").testDate,
    now: day + 3600 * 1000,
  });
  assert.equal(weekly.test, "PSAT");
  assert.equal(weekly.testDate, "2026-10-20");
  assert.equal(weekly.scores.length, 2);
  const reportText = Analytics.weeklyReportText(weekly);
  assert.match(reportText, /Liminal weekly report: PSAT,/);
  assert.match(reportText, /Official NMSC Selection Index \(PSAT\/NMSQT\): 218/);
  assert.match(reportText, /does not estimate or predict a score/);

  // Export & import (liminal:progress:v3) preserve plan.PSAT and official PSAT scores.
  const exported = ProgressIO.exportFile(record, day);
  const parsed = ProgressIO.parseImport(exported.text, { epoch: "e-import" });
  assert.equal(parsed.ok, true);
  assert.equal(Progress.planFor(parsed.progress, "PSAT").testDate, "2026-10-20");
  assert.equal(Progress.planFor(parsed.progress, "PSAT").weeklyQuestions, 120);
  assert.equal(Progress.officialScoresFor(parsed.progress, "PSAT").length, 2);
  assert.equal(Progress.nmscSelectionIndex(Progress.officialScoresFor(parsed.progress, "PSAT")[1]), 218);

  // Progress.createStore preserves PSAT plan and official scores across two tabs.
  const storeMap = new Map();
  const storage = {
    getItem: (k) => storeMap.get(k) || null,
    setItem: (k, v) => storeMap.set(k, v),
    removeItem: (k) => storeMap.delete(k),
  };
  const tabA = Progress.createStore(storage);
  const tabB = Progress.createStore(storage);
  tabA.update(() => record);
  const merged = tabB.refresh();
  assert.equal(Progress.planFor(merged, "PSAT").testDate, "2026-10-20");
  assert.equal(Progress.officialScoresFor(merged, "PSAT").length, 2);
});

/* ------------------------------------------- Progress & Tips UI views */

test("Progress view under PSAT logs official PSAT/NMSQT and PSAT 10 scores and shows NMSC Selection Index only for PSAT/NMSQT", async () => {
  // Minimal DOM matching views/progress.js and views/tips.js needs.
  class Text {
    constructor(text) { this.nodeType = 3; this.textContent = String(text); this.parentNode = null; }
    remove() { if (this.parentNode) this.parentNode.childNodes.splice(this.parentNode.childNodes.indexOf(this), 1); this.parentNode = null; }
  }
  class Element extends Text {
    constructor(tag) {
      super("");
      this.nodeType = 1;
      this.tagName = tag.toUpperCase();
      this.childNodes = [];
      this.attributes = {};
      this.dataset = {};
      this.style = {};
      this.className = "";
      this.listeners = new Map();
      this.value = "";
      this.hidden = false;
      this.disabled = false;
      this.validity = { badInput: false };
      this.classList = {
        contains: (name) => this.className.split(/\s+/).includes(name),
        add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(" "); },
        remove: (...names) => { this.className = this.className.split(/\s+/).filter((n) => !names.includes(n)).join(" "); },
        toggle: (name, force) => {
          const add = force === undefined ? !this.classList.contains(name) : force;
          this.classList[add ? "add" : "remove"](name);
          return add;
        },
      };
    }
    set textContent(value) { this.childNodes = [new Text(value)]; }
    get textContent() { return this.childNodes.map((c) => c.textContent).join(""); }
    get children() { return this.childNodes.filter((c) => c.nodeType === 1); }
    get options() { return this.querySelectorAll("option"); }
    set innerHTML(value) { this.replaceChildren(); }
    appendChild(node) { node.remove(); this.childNodes.push(node); node.parentNode = this; return node; }
    append(...nodes) { nodes.forEach((n) => this.appendChild(typeof n === "string" ? new Text(n) : n)); }
    replaceChildren(...nodes) { this.childNodes.forEach((n) => { n.parentNode = null; }); this.childNodes = []; this.append(...nodes); }
    replaceWith(...nodes) {
      const parent = this.parentNode;
      if (!parent) return;
      const idx = parent.childNodes.indexOf(this);
      this.remove();
      nodes.forEach((n, i) => {
        const node = typeof n === "string" ? new Text(n) : n;
        node.remove();
        parent.childNodes.splice(idx + i, 0, node);
        node.parentNode = parent;
      });
    }
    after(...nodes) {
      const parent = this.parentNode;
      if (!parent) return;
      let prev = this;
      nodes.forEach((n) => {
        const node = typeof n === "string" ? new Text(n) : n;
        node.remove();
        parent.childNodes.splice(parent.childNodes.indexOf(prev) + 1, 0, node);
        node.parentNode = parent;
        prev = node;
      });
    }
    closest(selector) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (cur.matches(selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    matches(selector) {
      if (selector.startsWith("#")) return this.id === selector.slice(1);
      const attr = /^([a-z0-9]*)?\[([^=\]]+)(?:="([^"]*)")?\]$/i.exec(selector);
      if (attr) {
        if (attr[1] && this.tagName !== attr[1].toUpperCase()) return false;
        const dataKey = attr[2].startsWith("data-")
          ? attr[2].slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())
          : null;
        const val = this.attributes[attr[2]] !== undefined
          ? this.attributes[attr[2]]
          : dataKey && this.dataset[dataKey] !== undefined
            ? this.dataset[dataKey]
            : this[attr[2]];
        return attr[3] === undefined ? val !== undefined : val === attr[3];
      }
      const [tagPart, ...classes] = selector.split(".");
      if (tagPart && this.tagName !== tagPart.toUpperCase()) return false;
      return classes.every((c) => this.classList.contains(c));
    }
    querySelectorAll(selector) {
      const parts = selector.trim().split(/\s+/);
      const all = [];
      const walk = (node) => {
        node.children.forEach((child) => { all.push(child); walk(child); });
      };
      walk(this);
      return all.filter((node) => {
        if (!node.matches(parts[parts.length - 1])) return false;
        let cur = node.parentNode;
        for (let i = parts.length - 2; i >= 0; i -= 1) {
          while (cur && cur.nodeType === 1 && !cur.matches(parts[i])) cur = cur.parentNode;
          if (!cur || cur.nodeType !== 1) return false;
          cur = cur.parentNode;
        }
        return true;
      });
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "id") this.id = String(value);
      if (name === "class") this.className = String(value);
      if (name.startsWith("data-")) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())] = String(value);
    }
    getAttribute(name) { return this.attributes[name] ?? null; }
    addEventListener(type, cb) { this.listeners.set(type, [...(this.listeners.get(type) || []), cb]); }
    dispatch(type) {
      const event = { target: this, currentTarget: this, preventDefault() {} };
      (this.listeners.get(type) || []).forEach((cb) => cb(event));
    }
    contains(node) { return node === this || this.children.some((c) => c.contains(node)); }
    focus() {}
    scrollIntoView() {}
    reset() { this.querySelectorAll("input").forEach((i) => { i.value = ""; }); }
  }

  const byIdMap = new Map();
  function make(tag, id, className) {
    const el = new Element(tag);
    if (id) { el.id = id; el.attributes.id = id; byIdMap.set(id, el); }
    if (className) el.className = className;
    return el;
  }

  // Mount minimal Progress view skeleton.
  const root = make("div");
  const dash = make("section", "dashboardView");
  const head = make("header", null, "page-head");
  dash.append(head, make("div", "dashboardStats"), make("div", "dashboardNotes"));
  const masterySec = make("section", null, "card");
  masterySec.append(make("h2", "masteryHeading"), make("select", "masterySection"), make("select", "masterySort"), make("p", "masteryNote"), make("div", "skillTableWrap"));
  const clearSec = make("section", null, "card");
  clearSec.append(make("h2"), make("p", "clearNote"), make("button", "clearProgressBtn"));
  dash.append(masterySec, clearSec);

  const tipsView = make("section", "signsView");
  tipsView.append(make("p", "signsDisclaimer"), make("div", "signsPrinciples"), make("div", "signsFilter"), make("div", "signsGroups"));
  root.append(dash, tipsView);

  const document = {
    body: root,
    activeElement: null,
    getElementById: (id) => byIdMap.get(id) || null,
    createElement: (tag) => new Element(tag),
    createElementNS: (_, tag) => new Element(tag),
    createTextNode: (text) => new Text(text),
  };

  let record = Progress.empty();
  const day = Date.parse("2026-10-14T15:00:00Z");
  record = Progress.recordAttempts(record, [
    { id: "p1", questionId: `${RW}:t1:1`, sectionKey: RW, test: "SAT", source: "template", domain: "Craft and Structure", skill: "Words in Context", difficulty: "Medium", correct: true, answered: true, timestamp: day },
    { id: "p2", questionId: `${MATH}:m1:1`, sectionKey: MATH, test: "SAT", source: "template", domain: "Algebra", skill: "Linear equations in one variable", difficulty: "Medium", correct: true, answered: true, timestamp: day },
  ]);

  const satSections = catalog.sections.filter((s) => s.test === "SAT");
  const section = (k) => catalog.sections.find((s) => s.key === k);
  const ctx = {
    core: Core, Progress, practice: Practice, catalog,
    store: { get: () => record, refresh: () => record },
    update(change) { record = change(record); view.onProgressChange(true); return { ok: true, progress: record }; },
    currentTest: () => "PSAT",
    sectionByKey: section,
    sectionLabel: (k) => section(k).shortLabel,
    registry: (k) => (k === RW ? rwRegistry : k === MATH ? mathRegistry : { templates: [] }),
    templateInfo: () => ({}),
    templatesNow: () => [],
    loadBank: async () => [],
    showView() {},
    formatNumber: String,
    formatDuration: String,
    setStatus(node, msg) { node.textContent = msg; },
    guide(test, attempts) {
      const rows = Analytics.skillMap(attempts, satSections, { tiered: Practice.usesTemplates });
      return { test, sections: satSections, rows, placements: {}, dueCount: 0, plans: {}, step: () => null, lessonStep: () => null, row: () => null };
    },
    stepWords: () => null,
  };

  const windowObj = {
    document,
    location: { hash: "#progress" },
    LiminalAnalytics: Analytics,
    LiminalProgressIO: ProgressIO,
    LiminalViews: {},
    addEventListener() {},
    setTimeout() {},
    clearTimeout() {},
    requestAnimationFrame: (fn) => fn(),
  };
  const context = vm.createContext({ window: windowObj, document, URL, Blob, console });
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../content/guides/answer-signs.js"), "utf8"), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../src/app/views/progress.js"), "utf8"), context);
  vm.runInContext(fs.readFileSync(path.join(__dirname, "../src/app/views/tips.js"), "utf8"), context);

  const view = windowObj.LiminalViews.progress(ctx);
  await view.open({});

  // Submit a PSAT/NMSQT score (740 RW, 700 Math -> Total 1440, NMSC Index 218).
  const form = dash.querySelector("form.official-form");
  form.querySelector('input[name="date"]').value = "2026-10-15";
  form.querySelector('select[name="kind"]').value = "psat-nmsqt";
  form.querySelector('input[name="label"]').value = "Fall PSAT/NMSQT";
  form.querySelector('input[name="psatReadingWriting"]').value = "740";
  form.querySelector('input[name="psatMath"]').value = "700";
  form.dispatch("submit");
  await new Promise((r) => setImmediate(r));

  // Submit a PSAT 10 score (680 RW, 660 Math -> Total 1340, NO NMSC Index).
  form.querySelector('input[name="date"]').value = "2026-04-12";
  form.querySelector('select[name="kind"]').value = "psat-10";
  form.querySelector('input[name="label"]').value = "Spring PSAT 10";
  form.querySelector('input[name="psatReadingWriting"]').value = "680";
  form.querySelector('input[name="psatMath"]').value = "660";
  form.dispatch("submit");
  await new Promise((r) => setImmediate(r));

  const table = dash.querySelector("table.official-table");
  assert.ok(table, "PSAT official score table rendered");
  assert.deepEqual(
    table.querySelectorAll("thead th").map((th) => th.textContent),
    ["Test date", "Test", "Total", "Reading and Writing", "Math", "NMSC Selection Index", ""],
  );
  const text = table.textContent;
  assert.ok(text.includes("Fall PSAT/NMSQT"));
  assert.ok(text.includes("1440"));
  assert.ok(text.includes("218"), "displays exact NMSC Selection Index 218 for PSAT/NMSQT");
  assert.ok(text.includes("Spring PSAT 10"));
  assert.ok(text.includes("PSAT 10 does not qualify for National Merit"));
  assert.ok(text.includes("Liminal 100% of 1"), "shows 28-day Liminal accuracy beside official score");

  // Tips view under PSAT renders SAT/PSAT groups with PSAT / SAT badge.
  const tips = windowObj.LiminalViews.tips(ctx);
  tips.open({});
  const badges = tipsView.querySelectorAll(".badge").map((b) => b.textContent);
  assert.ok(badges.length > 0);
  assert.ok(badges.includes("PSAT / SAT"), "Tips view labels SAT groups as PSAT / SAT when PSAT is active");
});

/* ------------------------------------------- Learn page & official facts */

test("PSAT Learn page parses cleanly under strict learn-markup rules with verified facts", () => {
  const mdPath = path.join(__dirname, "../content/learn/sat/general/psat-nmsqt-and-psat-10.md");
  const factsPath = path.join(__dirname, "../content/learn/facts.json");
  const md = fs.readFileSync(mdPath, "utf8");
  const facts = JSON.parse(fs.readFileSync(factsPath, "utf8"));
  const factIds = new Set(facts.map((f) => f.id));

  for (const id of ["psat-total-questions", "psat-total-scale", "psat-section-scale", "psat-nmsc-index-scale"]) {
    assert.ok(factIds.has(id), `facts.json includes ${id}`);
  }
  const parsed = Learn.parse(md);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.meta.id, "sat/general/psat-nmsqt-and-psat-10");
  assert.equal(parsed.meta.section, undefined);
  assert.match(md, /\(2 × Reading and Writing \+ Math\) \/ 10/);
  assert.match(md, /PSAT 10/);

  // Partial-input implied-range validation (Review P2-2)
  assert.ok(Progress.cleanPsatOfficialScore({ date: "2026-10-15", kind: "psat-nmsqt", total: 1520, readingWriting: 500 }).errors.includes("total-mismatch"));
  assert.ok(Progress.cleanPsatOfficialScore({ date: "2026-10-15", kind: "psat-nmsqt", total: 320, readingWriting: 700 }).errors.includes("total-mismatch"));
  assert.ok(Progress.cleanPsatOfficialScore({ date: "2026-10-15", kind: "psat-nmsqt", total: 1520, math: 500 }).errors.includes("total-mismatch"));
  assert.deepEqual(Progress.cleanPsatOfficialScore({ date: "2026-10-15", kind: "psat-nmsqt", total: 1200, readingWriting: 620 }).errors, []);

  // Learn page and PSAT booklet covers include National Merit Scholarship Corporation disclaimers (Review P1-6)
  const learnHtml = fs.readFileSync(path.join(__dirname, "../src/learn.html"), "utf8");
  assert.match(learnHtml, /National Merit Scholarship Corporation/);
  assert.match(learnHtml, /PSAT\/NMSQT®/);
  assert.match(learnHtml, /PSAT™ 10/);

  const psatForm = Modules.buildForm(LIVE_TEMPLATES, { seed: "disclaimer1", slots: Modules.fullLengthSlots("h"), profile: "PSAT" });
  const drawn = Modules.drawForm(psatForm, S.instantiate);
  const groups = drawn.modules.map((entry) => ({
    label: `${Modules.SECTIONS[entry.sectionKey].label} — ${entry.module === "1" ? "Module 1" : "Module 2, harder route"}`,
    minutes: entry.minutes,
    directions: entry.directions,
    questions: entry.questions,
  }));
  const bp = {
    id: "psat-full",
    test: "PSAT",
    label: "PSAT/NMSQT & PSAT 10 full-length practice test",
    summary: "98 questions in 2 hours 14 minutes with a 10-minute break.",
    minutes: 134,
    breakAfter: 1,
  };
  const model = Booklet.buildModel(groups, bp, psatForm.seed, { code: drawn.code });
  const html = Booklet.renderBookletHtml(model);
  const latex = Booklet.renderTex(model);
  assert.match(html, /National Merit Scholarship Corporation/);
  assert.match(html, /PSAT\/NMSQT®/);
  assert.match(latex, /National Merit Scholarship Corporation/);
  assert.match(latex, /PSAT\/NMSQT\\textregistered\{\}/);
  assert.equal(/[^\x00-\x7F]/.test(latex), false, "PSAT LaTeX booklet remains pure ASCII");
});
