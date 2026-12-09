(function () {
  "use strict";

  // The page's shell: shared services for the views, routing between them,
  // and the one place sets are launched and recorded. Each view lives in
  // app/views/ and registers a factory on window.LiminalViews; this file
  // loads last, builds the context below, and hands it to every view.
  //
  // View interface (each factory returns):
  //   name              the nav's data-view and the view element's key
  //   hash              the address-bar name (#practice, #progress, ...)
  //   element           the view's <section>
  //   open(options, params)  render and show; params come from the hash
  //   onTestChange()    optional: the SAT | ACT switch changed
  //   onProgressChange() optional: progress changed in this tab or another
  //   onSessionChange(problem) optional: the saved unfinished set or test
  //                     changed; `problem` is a message when one could not
  //                     go on or was removed
  //
  // Every way to start a set or test asks before it replaces a saved one:
  // a view calls `await ctx.confirmReplace("set" | "test")` before it
  // builds anything (building records questions as served), and goes on
  // only when it resolves true. ctx.startTest and ctx.startDrill ask for
  // themselves; ctx.launch asks too when a view forgot, but by then the
  // set's questions were already recorded as served.

  const catalog = window.PRACTICE_CATALOG;
  const core = window.PracticeCore;
  const site = window.LiminalSite;
  const runs = window.LiminalRuns;
  const Progress = window.LiminalProgress;
  const practice = window.LiminalPractice;
  const Modules = window.LiminalModules;
  const Simulation = window.LiminalSimulation;
  const SessionStore = window.LiminalSessionStore;
  const Analytics = window.LiminalAnalytics;
  const ReviewQueue = window.LiminalReviewQueue;

  // localStorage can throw on access when a browser blocks site data; the
  // app then keeps progress in memory for this visit.
  let memoryOnly = false;
  function browserStorage() {
    try {
      const storage = window.localStorage;
      storage.getItem(Progress.STORAGE_KEY);
      return storage;
    } catch (error) {
      memoryOnly = true;
      const memory = new Map();
      return {
        getItem: (key) => (memory.has(key) ? memory.get(key) : null),
        setItem: (key, value) => memory.set(key, String(value)),
        removeItem: (key) => memory.delete(key),
      };
    }
  }

  const storage = browserStorage();
  const store = Progress.createStore(storage);

  /* ----------------------------------------------------- storage trouble */

  // When this browser cannot save (its storage is full or blocked), the
  // page says so and offers the progress file, which holds the recorded
  // progress still in memory, not unfinished answers or essay drafts.
  // Each record must recover before its warning
  // clears: saving a set does not mean unsaved progress was recovered.
  const storageTrouble = new Set();
  const storageWarning = {
    box: document.getElementById("storageWarning"),
    text: document.getElementById("storageWarningText"),
    download: document.getElementById("storageDownloadBtn"),
  };

  function renderStorageWarning() {
    const what = storageTrouble.has("progress") ? "progress" : storageTrouble.values().next().value;
    if (!memoryOnly && !what) {
      storageWarning.box.classList.add("hidden");
      return;
    }
    storageWarning.text.textContent = memoryOnly
      ? "This browser has blocked site storage. Your progress and unfinished sets are kept only until this page " +
        "closes. Download your progress before leaving to keep what you have recorded."
      : what === "progress"
      ? "This browser could not save your progress, probably because its storage is full. Practice can go on, " +
        "but what you do from now on is kept only until this page closes. Download your progress to keep it."
      : `This browser could not save your unfinished ${what}, so it may not be there to resume after this page ` +
        "closes, probably because its storage is full. Download your progress to keep what you have recorded.";
    storageWarning.box.classList.remove("hidden");
  }

  function warnStorage(what) {
    storageTrouble.add(what);
    renderStorageWarning();
  }

  // `what` ("progress", "set", "test") saved again.
  function storageRecovered(what) {
    if (memoryOnly) return;
    if (!storageTrouble.delete(what)) return;
    renderStorageWarning();
  }

  function downloadProgress() {
    const file = window.LiminalProgressIO.exportFile(store.get(), Date.now());
    const url = URL.createObjectURL(new Blob([file.text], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = file.name;
    link.className = "hidden";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  storageWarning.download.addEventListener("click", downloadProgress);
  if (memoryOnly) warnStorage("progress");

  // The unfinished set and the unfinished test (lib/session-store.js), in
  // two slots so neither can replace the other.
  const sessions = SessionStore.create(storage, {
    onError(error, slot) {
      console.warn(`Could not save the unfinished ${slot}.`, error);
      warnStorage(slot);
    },
  });
  sessions.migrate();

  /* ------------------------------------------------------------- helpers */

  function formatNumber(value) {
    return Number(value).toLocaleString("en-US");
  }

  function formatDuration(ms) {
    const totalSeconds = Math.max(0, Math.round(ms / 1000));
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  }

  function setStatus(node, message, kind) {
    node.className = `status-line${kind ? ` ${kind}` : ""}`;
    node.textContent = message || "";
  }

  function currentTest() {
    return site.getTest();
  }

  function catalogTest(test) {
    return test === "PSAT" ? "SAT" : test;
  }

  function isSatSuite(test) {
    return test === "SAT" || test === "PSAT";
  }

  function testSections(test) {
    const scope = catalogTest(test || currentTest());
    return catalog.sections.filter((section) => section.test === scope);
  }

  function sectionByKey(key) {
    return catalog.sections.find((section) => section.key === key);
  }

  function sectionLabel(sectionKey) {
    const section = sectionByKey(sectionKey);
    return section ? section.shortLabel : sectionKey;
  }

  function isMath(sectionKey) {
    return sectionKey === "sat-math" || sectionKey === "act-mathematics";
  }

  function registry(sectionKey) {
    return (window.PRACTICE_TEMPLATES || {})[sectionKey] || { templates: [] };
  }

  // Sections a skill map can describe: scored ones (the essay is not).
  function scoredSections(test) {
    return testSections(test).filter((section) =>
      (section.responseTypes || []).some((type) => type !== "essay"));
  }

  function sectionName(sectionKey) {
    const section = sectionByKey(sectionKey);
    if (!section) return sectionKey;
    const labelTest = section.test === "SAT" && currentTest() === "PSAT" ? "PSAT" : section.test;
    return `${labelTest} ${section.shortLabel}`;
  }

  function plural(value, one, many) {
    return `${formatNumber(value)} ${value === 1 ? one : many || `${one}s`}`;
  }

  /* ------------------------------------------------------------- content */

  const bankPromises = new Map();

  // A section's fixed bank, loaded on demand. SAT banks are the retired
  // fixed questions: they load only to show an old question again.
  function loadBank(sectionKey) {
    window.PRACTICE_BANKS = window.PRACTICE_BANKS || {};
    if (window.PRACTICE_BANKS[sectionKey]) return Promise.resolve(window.PRACTICE_BANKS[sectionKey]);
    if (bankPromises.has(sectionKey)) return bankPromises.get(sectionKey);
    const pending = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `content/${sectionKey}.js`;
      script.onload = () => {
        const bank = window.PRACTICE_BANKS[sectionKey];
        if (!bank) reject(new Error(`The ${sectionKey} bank did not register.`));
        else resolve(bank);
      };
      script.onerror = () => {
        bankPromises.delete(sectionKey);
        reject(new Error(`Could not load ${sectionKey}.`));
      };
      document.head.appendChild(script);
    });
    bankPromises.set(sectionKey, pending);
    return pending;
  }

  function bankIfLoaded(sectionKey) {
    return (window.PRACTICE_BANKS || {})[sectionKey] || null;
  }

  const scriptLoads = new Map();
  const familyLoads = new Map();
  const loadedTemplates = new Map();

  function loadScript(file) {
    if (!scriptLoads.has(file)) {
      scriptLoads.set(file, new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `lib/families/${file}.js`;
        script.onload = resolve;
        script.onerror = () => {
          scriptLoads.delete(file);
          reject(new Error(`Could not load ${file}.js.`));
        };
        document.head.appendChild(script);
      }));
    }
    return scriptLoads.get(file);
  }

  // A template section's bundle loads the first time the section is used;
  // its files register into window.LiminalFamilies.
  function sectionTemplates(sectionKey) {
    if (!practice.usesTemplates(sectionKey)) return Promise.resolve([]);
    if (loadedTemplates.has(sectionKey)) return Promise.resolve(loadedTemplates.get(sectionKey));
    if (!familyLoads.has(sectionKey)) {
      familyLoads.set(sectionKey, loadScript(sectionKey)
        .then(() => {
          const templates = runs.catalogTemplates(
            (window.LiminalFamilies || {})[sectionKey] || [],
            registry(sectionKey),
          );
          loadedTemplates.set(sectionKey, templates);
          return templates;
        })
        .catch((error) => {
          familyLoads.delete(sectionKey);
          throw error;
        }));
    }
    return familyLoads.get(sectionKey);
  }

  function templatesNow(sectionKey) {
    return loadedTemplates.get(sectionKey) || [];
  }

  // What each template is now: its tier, taxonomy, and version, for
  // LiminalProgress.withCurrentTemplates. Loaded sections answer from their
  // templates; the rest from the built registries, which carry the same
  // fields, when this Progress version reads them (registryTemplateInfo),
  // and otherwise are absent, so their attempts keep what they stored.
  function templateInfo() {
    const fromRegistry = typeof Progress.registryTemplateInfo === "function"
      ? Progress.registryTemplateInfo(window.PRACTICE_TEMPLATES || {})
      : null;
    const info = Object.assign({}, fromRegistry || {});
    loadedTemplates.forEach((templates, sectionKey) => {
      info[sectionKey] = {};
      templates.forEach((template) => {
        info[sectionKey][template.id] = {
          difficulty: template.difficulty,
          domain: template.domain,
          skill: template.skill,
          subskill: template.family && template.family.subskill,
          version: template.version || 1,
        };
      });
    });
    return info;
  }

  // Rebuilds a generated question from its id; null until its section's
  // templates have loaded, or when the template is gone.
  function rebuildQuestion(id) {
    const parsed = Progress.parseQuestionId(id);
    if (!parsed || !window.LiminalFamilyShared) return null;
    const template = templatesNow(parsed.sectionKey).find((entry) => entry.id === parsed.templateId);
    if (!template) return null;
    return stampVersion({ ...window.LiminalFamilyShared.instantiate(template.family, parsed.seed), id });
  }

  // A template's version now: from its loaded bundle, else the registry.
  function currentVersion(sectionKey, templateId) {
    const template = templatesNow(sectionKey).find((entry) => entry.id === templateId);
    if (template && template.version) return template.version;
    return practice.templateVersions(registry(sectionKey))[templateId] || 1;
  }

  // A generated question carries the version of the template that built
  // it, stamped as it is built, so an answer given later (a set resumed
  // after the site changed) names the version the student actually saw.
  function stampVersion(question) {
    if (!question || !question.templateId || question.templateVersion) return question;
    return { ...question, templateVersion: currentVersion(question.sectionKey, question.templateId) };
  }

  function stampVersions(questions) {
    return (questions || []).map(stampVersion);
  }

  // Questions for stored ids, in the given order: generated ones rebuilt
  // from their templates, bank ones from their banks, loading only what the
  // ids need. Ids that cannot be found are left out.
  async function questionsForIds(ids) {
    const generatedSections = new Set();
    const bankSections = new Set();
    ids.forEach((id) => {
      const parsed = Progress.parseQuestionId(id);
      if (parsed) generatedSections.add(parsed.sectionKey);
      else {
        const sectionKey = Progress.sectionOfId(id);
        if (sectionByKey(sectionKey)) bankSections.add(sectionKey);
      }
    });
    await Promise.all([
      ...[...generatedSections].map((key) => sectionTemplates(key)),
      ...[...bankSections].map((key) => loadBank(key)),
    ]);
    const bankById = new Map();
    bankSections.forEach((key) => (bankIfLoaded(key) || []).forEach((question) => bankById.set(question.id, question)));
    return ids
      .map((id) => (Progress.parseQuestionId(id) ? rebuildQuestion(id) : bankById.get(id)))
      .filter(Boolean);
  }

  /* ----------------------------------------------------------- next step */

  // One next step on every page (Analytics.nextStep): Progress, Practice's
  // Recommended next and Start here, a report's "Keep going", and the
  // drill's default level all read it from here, in the same words.

  // Review questions due now in `test`, as the Review view counts them: a
  // template no longer in its registry cannot be drawn again and is left
  // out.
  // `plans` (planState by section) park SAT Math misses on skills never in
  // flight and put misses on drilled skills first (reviewOptions).
  function reviewDueCount(progress, test, plans) {
    return reviewSummary(progress, test, plans).due.length;
  }

  // The Review queue's summarize options for a test: retired templates and
  // unverifiable bank questions are left out; in a section with a plan, a
  // miss on a skill never in flight is parked until the student reaches it,
  // and misses on skills already drilled come first among those due.
  function reviewOptions(test, plans) {
    const info = Progress.registryTemplateInfo(window.PRACTICE_TEMPLATES || {});
    const live = (entry) => entry.source === "template"
      ? Boolean((info[entry.sectionKey] || {})[entry.templateId]) : Boolean(entry.contentIdentity);
    const options = { skip: (entry) => !live(entry) };
    if (plans && Analytics && Analytics.reviewFlightAt) {
      options.flightAt = Analytics.reviewFlightAt(plans);
      options.prefer = Analytics.reviewPrefer(plans);
    }
    return options;
  }

  function reviewSummary(progress, test, plans) {
    if (!ReviewQueue) return { due: [], parked: [] };
    const info = Progress.registryTemplateInfo(window.PRACTICE_TEMPLATES || {});
    const attempts = Progress.withCurrentTemplates(Progress.attemptsFor(progress, { test }), info);
    return ReviewQueue.summarize(ReviewQueue.build(attempts), Date.now(), reviewOptions(test, plans));
  }

  // The Desmos routes the desmos data file sets (content/desmos-routes.js),
  // for a section, or null when the file did not load: the Desmos drill
  // then explains it is unavailable and the plan never offers it.
  function desmosRoutes(sectionKey) {
    const data = window.LiminalDesmosRoutes;
    const routes = data && data.sections && data.sections[sectionKey || "sat-math"];
    return routes && typeof routes === "object" && Object.keys(routes).length ? routes : null;
  }

  // The engine's inputs for a test from the saved record. `prepared` is
  // the test's attempts already re-tiered (the Progress view's, which may
  // fill in skills from the banks). Returns { test, sections, rows,
  // placements, dueCount, reviewedToday, recentSection, plans, attempts,
  // step(sectionKeys?), row(sectionKey, skill) }; step() without keys
  // covers the test's required sections. `plans` holds each planned
  // section's Analytics.planState.
  function guide(test, prepared) {
    const which = test || currentTest();
    // Establish the schedule cutover before recommending or serving a set. This
    // direct store save does not notify views from inside their render path.
    // It creates no attempts; existing flights and their budgets stay intact.
    let progress = store.get();
    const initialMath = catalog.sections.find((section) => section.key === "sat-math");
    if (isSatSuite(which) && initialMath &&
        !Number.isFinite(((progress.planLedger || {})[initialMath.key] || {}).orderFrom)) {
      const saved = store.update(withPlanLedger);
      if (!saved.ok) warnStorage("progress");
      progress = store.get();
    }
    const attempts = prepared ||
      Progress.withCurrentTemplates(Progress.attemptsFor(progress, { test: which }), templateInfo());
    const sections = scoredSections(which);
    const keys = sections.filter((section) => !section.optional).map((section) => section.key);
    const rows = Analytics.skillMap(attempts, sections, { tiered: practice.usesTemplates });
    const placements = Analytics.placements(attempts, progress.sessions, sections);
    const recentSection = Analytics.recentSection(attempts, keys);
    const now = Date.now();
    const reviewedToday = Analytics.reviewDoneToday(progress.sessions, which, now);
    const officialChecks = progress.officialChecks || [];
    const plans = {};
    sections.filter((section) => Analytics.PLANS[section.key]).forEach((section) => {
      plans[section.key] = Analytics.planState(rows.filter((row) => row.sectionKey === section.key), {
        sectionKey: section.key,
        attempts,
        ledger: (progress.planLedger || {})[section.key],
        sessions: progress.sessions,
        placement: placements[section.key],
        officialChecks,
        now,
      });
    });
    const review = reviewSummary(progress, which, plans);
    const dueCount = review.due.length;
    const options = {
      dueCount,
      reviewedToday,
      placements,
      recentSection,
      plans,
      attempts,
      sessions: progress.sessions,
      officialChecks,
      desmos: Boolean(desmosRoutes("sat-math")),
      now,
    };
    return {
      test: which,
      sections,
      rows,
      placements,
      dueCount,
      parkedCount: review.parked.length,
      reviewedToday,
      recentSection,
      plans,
      attempts,
      reviewOptions: () => reviewOptions(which, plans),
      step: (sectionKeys) => {
        const scoped = sectionKeys && sectionKeys.length ? sectionKeys : keys;
        const broadSat = (!sectionKeys || !sectionKeys.length) && isSatSuite(which);
        const mathFlying = Boolean(plans["sat-math"] && plans["sat-math"].tracks.some((track) => track.inFlight));
        const rwFlying = Boolean(plans["sat-reading-writing"] && plans["sat-reading-writing"].tracks.some((track) => track.inFlight));
        const rwDue = Boolean(broadSat && mathFlying && rwFlying && Analytics.rwMaintenanceDue(progress.sessions, now));
        const preferredSection = broadSat
          ? (rwDue ? "sat-reading-writing" : mathFlying ? "sat-math" : rwFlying ? "sat-reading-writing" : null)
          : null;
        const step = Analytics.nextStep(rows, Object.assign({}, options, {
          sectionKeys: scoped,
          preferredSection,
        }));
        if (rwDue && step) {
          const target = step.kind === "review" ? step.then : step;
          if (target && target.sectionKey === "sat-reading-writing") target.maintenance = true;
        }
        return step;
      },
      // Learning stays available while Review or a transfer set is next.
      // The prebuilt plan keeps the same current flights and track order.
      lessonStep: (sectionKey) => Analytics.nextStep(rows, Object.assign({}, options, {
        sectionKeys: [sectionKey], dueCount: 0, sessions: undefined,
      })),
      row: (sectionKey, skill) => rows.find((row) => row.sectionKey === sectionKey && row.skill === skill) || null,
    };
  }

  function stageTitle(stage) {
    return stage.title.charAt(0).toLowerCase() + stage.title.slice(1);
  }

  // Why a skill step names its skill.
  function stepReason(step) {
    const { row } = step;
    const plan = Analytics.PLANS[step.sectionKey];
    switch (step.reason) {
      case "plan": {
        const stage = step.stage;
        const where = `${step.trackName ? `${step.trackName} of the ${plan.name}` : `The ${plan.name}`}, stage ${stage.stage} ` +
          `(${stageTitle(stage)})`;
        const budget = step.budget ? ` ${step.budget.used} of its ${step.budget.size}-question budget used.` : "";
        const pass = step.pass > 1 ? `Pass ${step.pass}: ` : "";
        switch (step.entry) {
          case "official-low":
            return `${pass}${where}. Your latest official check in this skill was below ` +
              `${Math.round(Analytics.OFFICIAL_CHECK.low * 100)}%, so it is back in flight: official check low, keep practising.${budget}`;
          case "moved-on":
            return `${pass}${where}. It moved on before reaching the practice target, so it is back with a fresh budget.` +
              (row.routine && !row.routine.met ? " Easy is not routine in it yet: reread its lesson first." : "") + budget;
          case "passed-over":
            return `${pass}${where}. Your diagnostic let you pass over this stage; with the first pass done, it comes back.${budget}`;
          case "slipped":
            return `${pass}${where}. It had met the practice target and has slipped below it, so it is back in flight.${budget}`;
          default:
            return `${where}: the skill in flight on this track.` +
              (step.sectionKey === "sat-math" && step.track === "B" ? " Geometry and Advanced Math alternate on this track." : "") +
              (step.startStage > 1 ? ` Your diagnostic started you at stage ${step.startStage}.` : "") + budget;
        }
      }
      case "plan-hard":
        return `Every skill in the ${plan.name} has met the practice target, so Hard questions come next, in plan order.`;
      case "weakest":
        return `Your weakest skill with enough answers to judge: ${row.correct} of ${row.attempted} right.`;
      case "lowest-accuracy":
        return `Your lowest accuracy among skills with ${Analytics.MIN_ATTEMPTS} or more answers: ` +
          `${row.correct} of ${row.attempted} right.`;
      case "hard":
        return "Every skill here has met the practice target; this one has the weakest Hard answers.";
      default:
        return row.attempted
          ? `The skill you have practised least: ${plural(row.attempted, "answer")} so far.`
          : "The skill you have practised least: not started yet.";
    }
  }

  // Why a skill step names its level.
  function levelReason(step) {
    const { row } = step;
    // A window's count in words that never read as met before it is: "6
    // right of 9 so far, of the 10 it needs", or "7 of your last 10 right".
    const windowText = (tally) => {
      if (!tally || !tally.attempted) return "none yet";
      return tally.attempted < tally.window
        ? `${tally.correct} right of ${tally.attempted} so far, of the ${tally.window} it needs`
        : `${tally.correct} of your last ${tally.window} right`;
    };
    const target = `${Analytics.GATE.correct} of your last ${Analytics.GATE.window} Medium answers right, over two days and ` +
      `two question designs (now ${windowText(row.gate)})`;
    switch (step.levelWhy) {
      case "not-routine": {
        // ROUTINE counts each level on its own: Easy, or Medium.
        const { correct, window } = Analytics.ROUTINE;
        const medium = row.routine.medium && row.routine.medium.attempted ? `; Medium: ${windowText(row.routine.medium)}` : "";
        return `Easy until the method is routine: ${correct} of your last ${window} Easy answers right, or ${correct} of your ` +
          `last ${window} Medium (Easy: ${windowText(row.routine.easy)}${medium}).`;
      }
      case "routine": {
        const plan = Analytics.PLANS[row.sectionKey];
        const { correct, window } = Analytics.MEDIUM_ROUTINE;
        return `Medium toward the practice target: ${target}.` + (plan
          ? ` Hard joins the drill once ${correct} of your last ${window} Medium answers are right (now ${windowText(row.mediumRoutine)}).`
          : "");
      }
      case "medium-routine": {
        const { hard, size } = Analytics.HARD_MIX;
        return `Medium with Hard mixed in, ${hard} of every ${size}: Medium is routine (${windowText(row.mediumRoutine)}). ` +
          `Toward the practice target: ${target}.`;
      }
      case "at-gate":
        return `Practice target met; Hard next, toward the advanced practice target: ${Analytics.HARD_BAR.correct} of your last ` +
          `${Analytics.HARD_BAR.window} Hard answers right (now ${windowText(row.hardBar)}).`;
      case "mastered":
        return "Advanced practice target met: keep practising with a few questions a week.";
      default:
        return "Difficulty labels in this section are not verified, so the step has no level.";
    }
  }

  // Why a skill's next level is what it is, for the drill's level note.
  function levelWords(row) {
    return levelReason({ row, levelWhy: Analytics.skillLevel(row).why });
  }

  // The on-screen module the plan's rotation runs: { size, minutes }.
  function moduleSize(sectionKey) {
    const section = Modules && Modules.SECTIONS[sectionKey || "sat-math"];
    return section ? { size: section.size, minutes: section.minutes } : { size: 22, minutes: 35 };
  }

  // A Review step's set: the most a Review set takes, or what is due.
  function reviewSetCount(due) {
    return Math.min(due, (ReviewQueue && ReviewQueue.SET_LIMIT) || due);
  }

  // The words for a next step, the same on every page: { title, section,
  // reason, level, then, more, button, learnHref }, plain text; null
  // without a step. `more` says, calmly, how much Review is waiting once the
  // day's Review is done; `learnHref` is the skill's Learn page when it entered flight with
  // few answers ("Read the lesson").
  function stepWords(step) {
    if (!step) return null;
    const words = { title: "", section: "", reason: "", level: "", then: "", more: "", button: "Start next step", learnHref: null };
    const limit = (ReviewQueue && ReviewQueue.SET_LIMIT) || 6;
    if (step.reviewDue) words.more = Analytics.reviewLoadText(step.reviewDue, limit, true).line;
    if (step.kind === "review") {
      const then = stepWords(step.then);
      const set = reviewSetCount(step.dueCount);
      return Object.assign(words, {
        title: `Review: up to ${set} missed question${set === 1 ? "" : "s"} today`,
        reason: `Missed questions come back on a spaced schedule, once a day, most overdue first. ` +
          Analytics.reviewLoadText(step.dueCount, limit, false).line,
        then: then ? `Then: ${then.title}${then.section ? ` (${then.section})` : ""}.` : "",
        button: "Open Review",
      });
    }
    const maintenancePrefix = step.maintenance ? "Reading and Writing maintenance while Math leads your plan. " : "";
    if (step.kind === "module") {
      const { size, minutes } = moduleSize(step.sectionKey);
      const why = step.why === "first"
        ? "Timed, mixed practice under test conditions."
        : step.why === "sessions"
          ? `You have done ${plural(step.sinceModule, "practice set")} since your last timed module.`
          : "Your last timed module was a week or more ago.";
      return Object.assign(words, {
        title: `Timed module: ${size} questions in ${minutes} minutes`,
        section: sectionName(step.sectionKey),
        reason: `${maintenancePrefix}${why} A Module 1 from the practice blueprint, every skill at test pace, with answers and explanations ` +
          "at the end. The plan asks for one at least once a week.",
        button: "Start the timed module",
      });
    }
    if (step.kind === "desmos") {
      return Object.assign(words, {
        title: `Desmos drill: ${plural(step.count, "question")}`,
        section: sectionName(step.sectionKey),
        reason: "Questions where graphing in Desmos is a real route, most from systems, nonlinear equations and functions, " +
          "lines, inequalities, circles and scatterplots. After each one, the explanation shows the route. Open " +
          "desmos.com/calculator yourself, in another window beside the practice.",
        button: "Start the Desmos drill",
      });
    }
    if (step.kind === "mixed") {
      const skills = (step.spec || []).length;
      const pace = core.paceBudgetSeconds(step.sectionKey, step.count);
      return Object.assign(words, {
        title: `Mixed set: ${plural(step.count, "question")}`,
        section: sectionName(step.sectionKey),
        reason: maintenancePrefix + (step.reason === "all-mastered"
          ? "Every skill here has met the advanced practice target. Keep them all alive with a mixed set, and measure with an official practice test. "
          : `Questions from ${plural(skills, "skill")} you have started, each at your level in it, most from skills in flight or moved on. ` +
            "Mixing skills is what makes practice carry over to the test. ") +
          (pace ? `Timed at real-test pace (${formatDuration(pace * 1000)}), with answers at the end.` : "Answers at the end."),
        button: "Start the mixed set",
      });
    }
    const mixText = step.mix ? `, ${step.mix.Hard} of ${step.mix.Medium + step.mix.Hard} Hard` : "";
    return Object.assign(words, {
      title: step.level ? `${step.skill}, ${step.level}${mixText}` : step.skill,
      section: `${sectionName(step.sectionKey)}, ${step.domain}`,
      reason: `${maintenancePrefix}${stepReason(step)}`,
      level: levelReason(step),
      button: core.isPassageDrillSection(step.sectionKey) ? "Start passage drill" : "Start drill",
      learnHref: step.learnPage ? `learn.html#${step.learnPage}` : null,
      lessonFirst: step.lessonFirst === true,
    });
  }

  function goToView(hash) {
    if (window.location.hash === `#${hash}`) openView(viewByHash[hash]);
    else window.location.hash = `#${hash}`;
  }

  // Starts a next step: Review opens the Review page; a timed module opens
  // an on-screen module test; a mixed set and the Desmos drill open their
  // sets; a skill opens a drill at its level, with Hard mixed in when the
  // step says so (every level when that level has no questions). Resolves
  // like startDrill: the questions it opened with, 0, or null.
  async function startStep(step) {
    if (!step) return 0;
    if (step.kind === "review") {
      goToView("review");
      return null;
    }
    if (step.kind === "module") {
      const opened = await startTest({ kind: "module", sectionKey: step.sectionKey, module: step.module || "1" });
      return opened ? moduleSize(step.sectionKey).size : null;
    }
    if (step.kind === "mixed") return startMixed(step);
    if (step.kind === "desmos") return startDesmos(step.sectionKey);
    const request = { sectionKey: step.sectionKey, skill: step.skill, difficulty: step.level, count: DRILL_COUNT,
      mix: step.mix || null, step: "drill" };
    const opened = await startDrill(request);
    if (opened === 0 && step.level) return startDrill(Object.assign(request, { difficulty: null, mix: null }));
    return opened;
  }

  // The plan's mixed set (Analytics.nextStep's `spec`), timed at real-test
  // pace with answers at the end; a step without a spec mixes the whole
  // section. Resolves like startDrill.
  async function startMixed(step) {
    if (!(await confirmReplace("set"))) return null;
    const sectionKey = step.sectionKey;
    const templates = await sectionTemplates(sectionKey);
    let questions;
    let practiceWarnings;
    if (practice.usesTemplates(sectionKey) && step.spec && step.spec.length) {
      const set = practice.buildMixedSet({
        sectionKey,
        templates,
        spec: step.spec,
        history: Progress.historyFor(store.get(), sectionKey),
        instantiate: window.LiminalFamilyShared.instantiate,
      });
      if (set.served.length) {
        update((progress) => set.served.reduce((current, round) => Progress.serveTemplates(current, sectionKey, round), progress));
      }
      questions = stampVersions(set.questions);
      practiceWarnings = practice.runWarnings(set);
    } else {
      const run = buildRun({ sectionKey, count: step.count || 12 });
      questions = run.questions;
      practiceWarnings = practice.runWarnings(run);
    }
    if (!questions.length) return 0;
    const opened = await launch({
      title: `${sectionName(sectionKey)}: mixed set`,
      sectionKey,
      kind: "mixed",
      questions,
      practiceWarnings,
      feedback: "end",
      timeLimitSeconds: core.paceBudgetSeconds(sectionKey, questions.length),
      sessionFields: { step: "mixed" },
    });
    return opened ? questions.length : null;
  }

  // An independent learning check: all four Math domains, with half the
  // questions in Geometry. Answers wait until the end; the first check has
  // no timer so a setup gap can be distinguished from a pacing problem.
  async function startTransfer(sectionKey) {
    const key = sectionKey || "sat-math";
    if (!(await confirmReplace("set"))) return null;
    const templates = await sectionTemplates(key);
    const run = practice.buildTransferRun({
      sectionKey: key,
      templates,
      history: Progress.historyFor(store.get(), key),
      instantiate: window.LiminalFamilyShared.instantiate,
    });
    recordServed(run);
    const questions = stampVersions(run.questions);
    if (!questions.length) return 0;
    const opened = await launch({
      title: `${sectionName(key)}: mixed learning check`,
      sectionKey: key,
      kind: "transfer",
      questions,
      runCode: run.code,
      setCode: run.setCode,
      practiceWarnings: practice.runWarnings(run),
      feedback: "end",
      timeLimitSeconds: null,
      sessionFields: { step: "transfer" },
    });
    return opened ? questions.length : null;
  }

  // The Desmos drill (practice.html#desmos/sat-math): questions only from
  // templates with a Desmos route where Desmos is not slower than by hand,
  // most from the skills where a graph genuinely solves
  // (practice.chooseDesmosTemplates), feedback after each so the
  // explanation shows the route. Rejects when
  // the routes did not load. Resolves like startDrill.
  async function startDesmos(sectionKey) {
    const key = sectionKey || "sat-math";
    const routes = desmosRoutes(key);
    if (!routes) throw new Error("The Desmos drill is unavailable: its solution routes did not load.");
    if (!(await confirmReplace("set"))) return null;
    const templates = await sectionTemplates(key);
    const chosen = practice.chooseDesmosTemplates(templates, routes, {
      recency: practice.recencyFor(Progress.historyFor(store.get(), key), templates),
      count: Analytics.ROTATION.desmos.count,
      preferred: Analytics.ROTATION.desmos.preferred,
      seed: practice.newRunSeed(),
    });
    if (!chosen.length) return 0;
    const run = buildRun({ sectionKey: key, count: chosen.length, templates: chosen });
    if (!run.questions.length) return 0;
    const opened = await launch({
      title: `${sectionName(key)}: Desmos drill`,
      sectionKey: key,
      kind: "desmos",
      questions: run.questions,
      practiceWarnings: practice.runWarnings(run),
      runCode: run.code,
      setCode: run.setCode,
      feedback: "instant",
      timeLimitSeconds: null,
      sessionFields: { step: "desmos" },
    });
    return opened ? run.questions.length : null;
  }

  // The "Start here" diagnostic for one template section: Medium and Hard
  // questions in the real test's domain mix, answers at the end, no timer
  // (lib/analytics.js chooseDiagnostic). Asks first when a set is saved.
  // Resolves true when it opened, false when the student kept the saved
  // set; rejects when the templates cannot load or none fit.
  async function startDiagnostic(sectionKey) {
    if (!(await confirmReplace("set"))) return false;
    const section = sectionByKey(sectionKey);
    const templates = await sectionTemplates(sectionKey);
    const chosen = Analytics.chooseDiagnostic(templates, {
      weights: practice.domainWeights(section),
      recency: practice.recencyFor(Progress.historyFor(store.get(), sectionKey), templates),
      seed: practice.newRunSeed(),
    });
    if (!chosen.templates.length) throw new Error("No Medium or Hard templates are available for this section.");
    const run = buildRun({ sectionKey, count: chosen.templates.length, templates: chosen.templates });
    return launch({
      title: `${sectionName(sectionKey)} diagnostic`,
      sectionKey,
      kind: "diagnostic",
      questions: Analytics.orderByTier(run.questions),
      practiceWarnings: practice.runWarnings(run),
      runCode: run.code,
      setCode: run.setCode,
      feedback: "end",
      timeLimitSeconds: null,
    });
  }

  const DIAGNOSTIC_CAVEAT = "This is accuracy on practice questions, not a scaled score, and too few questions to " +
    "grade any one skill. For a score, take an official full-length practice test in Bluebook.";

  // The diagnostic's report notes, read once its answers are recorded: what
  // it can tell (domains, not skills) and, for Math, where the plan starts.
  function diagnosticNotes(meta) {
    const section = sectionByKey(meta.sectionKey);
    if (!section) return [];
    const placement = guide(section.test === "SAT" && currentTest() === "PSAT" ? "PSAT" : section.test).placements[section.key];
    if (!placement || placement.sessionId !== meta.sessionId) return [];
    const skills = section.domains.reduce((total, domain) => total + Object.keys(domain.skills || {}).length, 0);
    const stages = Analytics.planStages(section);
    const notes = [
      `This diagnostic ${stages.length ? `places you in the ${Analytics.PLANS[section.key].name}` : "shows where you stand by domain"}; ` +
      `it does not grade skills. ${placement.attempted} questions over ${skills} skills is at most two in any one ` +
      "skill, too few to judge it, so read it by domain (By domain, below).",
    ];
    const { minQuestions, accuracy } = Analytics.PLACEMENT;
    const list = (rows) => (rows.length
      ? rows.map((row) => `${row.domain} (${row.correct} of ${row.attempted})`).join(", ")
      : "none");
    notes.push(`A domain counts as shown when at least ${Math.round(accuracy * 100)}% of at least ${minQuestions} ` +
      `of its questions were right. Shown: ${list(placement.domains.filter((row) => row.shown))}. ` +
      `Not yet shown: ${list(placement.domains.filter((row) => !row.shown))}.`);
    if (stages.length) {
      const start = stages[placement.stage - 1];
      if (placement.allShown) {
        notes.push("Every domain was shown, so no stage is passed over: the plan starts at stage 1, and skills you " +
          "already know will reach the gate quickly.");
      } else if (placement.stage === 1) {
        notes.push(`The plan starts at stage 1 (${stageTitle(start)}), since not every domain in it was shown.`);
      } else {
        notes.push(`Stage${placement.skipped.length > 1 ? "s" : ""} ${placement.skipped.join(" and ")} cover only ` +
          `domains you showed, so the plan starts at stage ${start.stage} (${stageTitle(start)}). A skill from an ` +
          "earlier stage comes back once you practise it and it is below the practice target, and the rest come back " +
          "in the plan's second pass.");
      }
    } else {
      notes.push(`Until a skill has ${Analytics.MIN_ATTEMPTS} answers, your next step here is the skill you have ` +
        "practised least, from your weakest domain; after that, your weakest skill.");
    }
    return notes;
  }

  /* ---------------------------------------------------------------- runs */

  function recordServed(run) {
    if (!run.templateIds.length) return;
    store.update((progress) => withPlanLedger(Progress.serveTemplates(progress, run.sectionKey, {
      templateIds: run.templateIds,
      scenes: run.scenes,
      itemIdentities: run.itemIdentities,
      mask: run.servedMaskCode,
    })));
  }

  // A fresh template run, preferring templates served least recently and
  // following the catalog's domain weights; recorded as served.
  // `templates` narrows the pool (a drill on specific templates).
  function buildRun({ sectionKey, count, filters, templates }) {
    const run = practice.buildTemplateRun({
      sectionKey,
      templates: templates || templatesNow(sectionKey),
      count,
      filters,
      history: Progress.historyFor(store.get(), sectionKey),
      domainWeights: practice.domainWeights(sectionByKey(sectionKey)),
      instantiate: window.LiminalFamilyShared.instantiate,
    });
    recordServed(run);
    return { ...run, questions: stampVersions(run.questions) };
  }

  async function buildMiniTest(blueprint) {
    const sections = {};
    for (const entry of blueprint.sections) {
      sections[entry.sectionKey] = {
        templates: await sectionTemplates(entry.sectionKey),
        history: Progress.historyFor(store.get(), entry.sectionKey),
        domainWeights: practice.domainWeights(sectionByKey(entry.sectionKey)),
      };
    }
    const built = practice.templateMiniTest({
      blueprint,
      sections,
      instantiate: window.LiminalFamilyShared.instantiate,
    });
    built.runs.forEach(recordServed);
    return {
      questions: stampVersions(built.questions),
      practiceWarnings: built.runs.map(practice.runWarnings),
    };
  }

  /* ------------------------------------------------ unfinished sets and tests */

  const activeSession = {
    // The saved set ("set") or test ("test"), or null.
    load: (slot) => sessions.load(slot),
    // Removes a saved set or test that cannot be reopened (valid() false);
    // one that can is ended with confirmDiscard, which records it.
    clear: (slot) => sessions.clear(slot),
    // A saved set or test the test screen can actually reopen.
    valid(saved) {
      if (!saved || !window.LiminalShell) return false;
      if (saved.config && saved.config.simulation) {
        return Simulation.canResume(saved.config.simulation) &&
          (!saved.state || window.LiminalShell.canResume(saved.state));
      }
      return Boolean(saved.state && window.LiminalShell.canResume(saved.state));
    },
  };

  // The slot a launched set writes, and who owns it there.
  function slotOf(meta) {
    return meta.simulation ? "test" : "set";
  }

  function ownerOf(meta) {
    return meta.simulation ? meta.simulation.id : meta.sessionId;
  }

  /* ------------------------------------------------------------ recording */

  // The version stamped when the question was built; a question saved
  // before stamping falls back to the template's version now.
  function templateVersionOf(question) {
    if (!question || !question.templateId) return undefined;
    return Number(question.templateVersion) || currentVersion(question.sectionKey, question.templateId);
  }

  // Each answer names its set (kind, and a drill's skill), so the plan can
  // class it when it is saved, before the set's session exists.
  function attemptFor(meta, item, now) {
    return Progress.buildAttempt(item.question, item, {
      id: `${meta.sessionId}:${item.index}`,
      sessionId: meta.sessionId,
      feedback: meta.feedback,
      runCode: meta.runCode,
      templateVersion: templateVersionOf(item.question),
      now,
      setKind: meta.kind,
      setSkill: (meta.sessionFields || {}).skill,
    });
  }

  // Views are not re-rendered behind the test screen; closing it refreshes
  // them once.
  let shellOpen = false;

  function clearProgress() {
    const result = store.clear();
    if (!result.ok) warnStorage("progress");
    else if (store.saved()) storageRecovered("progress");
    notifyProgress();
    return result;
  }

  // The plan ledger (Progress planLedger, Analytics.planState's
  // checkpoint) is refreshed with every save, so a plan's passes, budgets
  // and departures survive the record's cap on attempts.
  function withPlanLedger(progress) {
    if (!Analytics || !Analytics.planState || !Progress.setPlanLedger || !progress) return progress;
    let next = progress;
    catalog.sections.filter((section) => Analytics.PLANS[section.key]).forEach((section) => {
      const attempts = Progress.withCurrentTemplates(Progress.attemptsFor(progress, { test: section.test }), templateInfo());
      const rows = Analytics.skillMap(attempts, [section], { tiered: practice.usesTemplates });
      const state = Analytics.planState(rows, {
        sectionKey: section.key,
        attempts,
        ledger: (progress.planLedger || {})[section.key],
        sessions: progress.sessions,
        placement: Analytics.diagnosticPlacement(attempts, progress.sessions, section),
        officialChecks: progress.officialChecks || [],
      });
      if (state && state.checkpoint) next = Progress.setPlanLedger(next, section.key, state.checkpoint);
    });
    return next;
  }

  function update(change) {
    const result = store.update((progress) => withPlanLedger(typeof change === "function" ? change(progress) || progress : progress));
    if (!result.ok) {
      console.warn("Progress could not be saved in this browser. Practice can continue.");
      warnStorage("progress");
    } else if (store.saved()) {
      storageRecovered("progress");
    }
    notifyProgress();
    return result;
  }

  // Every item a finished set showed is recorded: answered or not, checked
  // or not. Items checked during an instant-feedback set were recorded when
  // they were checked (same ids, so they are never counted twice).
  function recordFinish(meta, result) {
    const now = Date.now();
    const pending = result.items.filter((item) => !(result.feedback === "instant" && item.checked));
    const marks = {};
    result.items.forEach((item) => {
      marks[item.question.id] = Boolean(item.marked);
    });
    update((progress) => {
      let next = Progress.recordAttempts(progress, pending.map((item) => attemptFor(meta, item, now)));
      next = Progress.setMarks(next, marks);
      return Progress.recordSession(next, Object.assign(Progress.summarizeSession(
        {
          id: meta.sessionId,
          sectionKey: meta.sectionKey,
          kind: meta.kind,
          title: meta.title,
          runCode: meta.runCode,
          feedback: meta.feedback,
          startedAt: meta.startedAt,
          finishedAt: now,
        },
        result.items,
        result.elapsedMs,
      ), meta.sessionFields || {}));
    });
  }

  // A discarded set or module (LiminalTestEngine.discardResult): every
  // question the student saw is recorded, answered or blank, tagged
  // `discarded`, and the set gets a History entry of kind "discarded" (its
  // own kind in `discardedKind`), so leaving never hides what was seen.
  // Questions never opened are not recorded. Items checked during an
  // instant-feedback set were recorded when checked (same ids, kept once).
  function recordDiscard(meta, discarded) {
    if (!meta || !meta.sessionId || !discarded || !discarded.items.length) return;
    const now = Date.now();
    const marks = {};
    discarded.items.forEach((item) => {
      marks[item.question.id] = Boolean(item.marked);
    });
    update((progress) => {
      let next = Progress.recordAttempts(progress, discarded.items.map((item) =>
        Object.assign(attemptFor(meta, item, now), { discarded: true })));
      next = Progress.setMarks(next, marks);
      return Progress.recordSession(next, Object.assign(Progress.summarizeSession(
        {
          id: meta.sessionId,
          sectionKey: meta.sectionKey,
          kind: "discarded",
          title: meta.title,
          runCode: meta.runCode,
          feedback: meta.feedback,
          startedAt: meta.startedAt,
          finishedAt: now,
        },
        discarded.items,
        discarded.elapsedMs,
      ), meta.sessionFields || {}, { discardedKind: meta.kind || "practice", questionCount: discarded.total }));
    });
  }

  // Discards a saved set, or a saved test with the module it was on, as
  // the test screen's Discard does, and empties its slot.
  function discardSaved(slot, saved) {
    const discarded = saved.state ? SessionStore.discardResult(saved, Date.now()) : null;
    if (discarded) recordDiscard(saved.config, discarded);
    sessions.clear(slot, SessionStore.ownerOf(saved));
    notifySession();
  }

  /* ------------------------------------------------------ digital test mode */

  function toolsFor(questions, sectionKey) {
    const keys = new Set(questions.map((question) => question.sectionKey).filter(Boolean));
    if (!keys.size) keys.add(sectionKey);
    return {
      calculator: [...keys].some(isMath),
      reference: keys.has("sat-math"),
    };
  }

  // Back on the page the set started from, with every count brought up to
  // date. `problem` explains a test that could not go on.
  function closeScreen(problem) {
    shellOpen = false;
    notifySession(problem);
    notifyProgress();
    showView(currentView);
  }

  function unavailableQuestionNote(question) {
    const section = sectionByKey(question.sectionKey);
    return !core.sectionAvailable(section)
      ? section && section.practiceNote || "This section is temporarily unavailable."
      : "This question belongs to an archived bank and is unavailable for new practice. Previous results remain available.";
  }

  // Summaries describe the set as a whole, never label an individual question.
  function practiceWarningNotes(warnings) {
    if (Array.isArray(warnings)) return warnings.flatMap(practiceWarningNotes);
    if (!warnings) return [];
    const notes = [];
    if (warnings.repeatedItems) notes.push(
      `This set includes ${plural(warnings.repeatedItems, "question")} seen recently. ` +
      "Progress counts only the first recorded answer to identical content, even when its choices are reordered.");
    if (warnings.repeatedScenes) notes.push(
      `Recently seen topics appear in ${plural(warnings.repeatedScenes, "question")}. Try a different skill or a broader mix for more variety.`);
    if (warnings.missingQuestions) notes.push(
      `This set has ${plural(warnings.missingQuestions, "question")} fewer than requested because the available material ran short.`);
    if (warnings.borrowedQuestions) notes.push(
      `${plural(warnings.borrowedQuestions, "question")} came from another practice level because the requested mix was unavailable.`);
    return notes;
  }

  // Every set, practice or timed, runs in the full-screen test mode.
  // `config`: { title, sectionKey, kind, questions, feedback,
  // timeLimitSeconds, runCode?, setCode?, tools?, simulation? }; a config
  // with `simulation` is one module of an on-screen SAT test (see "SAT
  // tests" below), and may add `notice` and `openDirections` for its first
  // screen. Returns true when opened, or a promise of true/false when a
  // late replacement needs confirmation. Throws/rejects when the test
  // screen cannot open; the caller shows why.
  // A new set that would replace a saved one asks first (confirmReplace)
  // and opens only if the student agrees; views should ask before they
  // build the set, so this is the fallback.
  function launch(config, resume) {
    if (!window.LiminalShell) throw new Error("The test screen did not load. Refresh the page and try again.");
    const state = resume && (resume.session || resume);
    const questions = state ? state.questions : config.questions;
    const unavailable = (questions || []).find((question) => !core.questionAvailable(question));
    if (unavailable && !(state && state.finished)) {
      throw new Error(unavailableQuestionNote(unavailable));
    }
    if (!resume && !config.simulation) {
      const saved = activeSession.load("set");
      if (saved && SessionStore.ownerOf(saved) !== (config.sessionId || null)) {
        return confirmReplace("set")
          .then((go) => {
            if (!go) return false;
            openScreen(config);
            return true;
          });
      }
    }
    openScreen(config, resume);
    return true;
  }

  function openScreen(config, resume) {
    const { questions: given, notice, openDirections, ...rest } = config;
    const questions = resume ? given : stampVersions(core.groupScienceQuestions(given));
    const meta = {
      ...rest,
      sessionId: rest.sessionId || Progress.newId("s"),
      startedAt: rest.startedAt || Date.now(),
      questionCount: resume ? rest.questionCount : questions.length,
    };
    const slot = slotOf(meta);
    const owner = ownerOf(meta);
    const progress = store.get();
    let replacedWarned = false;
    const options = {
      ...meta,
      notice: [notice, ...practiceWarningNotes(meta.practiceWarnings)].filter(Boolean).join(" "),
      reportNotes: [...(meta.reportNotes || []), ...practiceWarningNotes(meta.practiceWarnings)],
      questions,
      tools: meta.tools || toolsFor(questions || [], meta.sectionKey),
      marked: resume ? undefined : questions.map((question) => Progress.isMarked(progress, question.id)),
      resume: resume || null,
      learnHref: practice.learnHref,
      onSave(state) {
        if (replacedWarned) return;
        const outcome = sessions.store(slot, { config: meta, savedAt: Date.now(), state }, owner);
        if (outcome === "saved") storageRecovered(slot);
        // Once ended or replaced, this screen cannot claim a later empty slot.
        if (outcome === "taken" && !replacedWarned) {
          replacedWarned = true;
          console.warn(`This ${slot} ended or was replaced in another tab, so this screen is no longer saved to resume.`);
        }
      },
      onAnswer(item) {
        update((current) => Progress.recordAttempts(current, [attemptFor(meta, item, Date.now())]));
      },
      onFinish(result) {
        recordFinish(meta, result);
        sessions.clear(slot, owner);
        // The report reads its notes when it draws, after this.
        if (meta.kind === "diagnostic") options.reportNotes.push(...diagnosticNotes(meta));
      },
      reportActions: (report) => reportActions(meta, report),
      onExit(detail) {
        if (detail && detail.reason === "discard") {
          recordDiscard(meta, detail.discarded);
          sessions.clear(slot, owner);
        }
        closeScreen();
      },
    };
    if (meta.kind === "diagnostic") options.caveat = DIAGNOSTIC_CAVEAT;
    if (meta.simulation) Object.assign(options, moduleOptions(meta), { openDirections });
    const wasShellOpen = shellOpen;
    shellOpen = true;
    try {
      window.LiminalShell.start(options);
    } catch (error) {
      shellOpen = wasShellOpen;
      throw error;
    }
  }

  // Reopens the saved set ("set") or test ("test"). Invalid snapshots are
  // removed, but a screen failure leaves valid work saved for another try.
  // Resolves to an error message, or null when it opened.
  async function resume(slot) {
    const what = slot === "test" ? "test" : "set";
    const saved = activeSession.load(what);
    if (!saved) return `There is no unfinished ${what} to resume.`;
    if (!activeSession.valid(saved)) {
      sessions.clear(what);
      notifySession();
      return `The unfinished ${what} could not be restored, so it was removed.`;
    }
    if (what === "test") return resumeTest(saved);
    const state = saved.state && (saved.state.session || saved.state);
    const unavailable = state && !state.finished && (state.questions || [])
      .find((question) => !core.questionAvailable(question));
    if (unavailable) {
      return `${unavailableQuestionNote(unavailable)} Your saved set is still kept here.`;
    }
    try {
      launch({ ...saved.config, questions: [] }, saved.state);
      return null;
    } catch (error) {
      notifySession();
      return `The unfinished set could not open (${error.message}). Refresh the page and try again; your set is still saved.`;
    }
  }

  /* ------------------------------------------- replacing and discarding */

  // A modal question on the page (the test screen has its own): resolves
  // to "confirm", "alternative", or "cancel" ("busy" while another is
  // open). `settings`: { title, text (a paragraph or a list), cancel,
  // alternative?, confirm, danger? }.
  let pageDialog = null;
  function askOnPage(settings) {
    if (pageDialog && pageDialog.open) return Promise.resolve("busy");
    if (!pageDialog) {
      pageDialog = document.createElement("dialog");
      pageDialog.className = "page-dialog";
      pageDialog.setAttribute("aria-labelledby", "pageDialogTitle");
      document.body.appendChild(pageDialog);
    }
    const dialog = pageDialog;
    const button = (text, value, kind) => {
      const node = document.createElement("button");
      node.type = "button";
      node.className = `button ${kind}`;
      node.textContent = text;
      node.addEventListener("click", () => dialog.close(value));
      return node;
    };
    const title = document.createElement("h2");
    title.id = "pageDialogTitle";
    title.textContent = settings.title;
    const paragraphs = [].concat(settings.text).filter(Boolean).map((text) => {
      const paragraph = document.createElement("p");
      paragraph.textContent = text;
      return paragraph;
    });
    const cancel = button(settings.cancel || "Cancel", "cancel", "secondary");
    const actions = document.createElement("div");
    actions.className = "actions page-dialog-actions";
    actions.append(cancel);
    if (settings.alternative) actions.append(button(settings.alternative, "alternative", "secondary"));
    actions.append(button(settings.confirm, "confirm", settings.danger ? "danger" : "primary"));
    dialog.replaceChildren(title, ...paragraphs, actions);
    const opener = document.activeElement;
    return new Promise((resolve) => {
      if (typeof dialog.showModal !== "function") {
        const text = [settings.title, ...[].concat(settings.text).filter(Boolean)].join("\n\n");
        resolve(window.confirm(text) ? "confirm" : "cancel");
        return;
      }
      dialog.returnValue = "";
      dialog.onclose = () => {
        dialog.onclose = null;
        const value = dialog.returnValue || "cancel";
        if (value === "cancel" && opener && opener.isConnected && typeof opener.focus === "function") opener.focus();
        resolve(value);
      };
      dialog.showModal();
      cancel.focus();
    });
  }

  // One line on a saved set or test, for the resume banner and the
  // dialogs: what it is, how far it got, its clock, and when it was saved.
  function describeSaved(saved) {
    const info = SessionStore.summary(saved, Date.now());
    const when = info.savedAt ? ` Saved ${new Date(info.savedAt).toLocaleString()}.` : "";
    const answered = info.total ? `${info.answered} of ${info.total} answered` : "";
    if (saved.config.simulation) {
      const test = Simulation.describe(Simulation.restore(saved.config.simulation));
      if (!info.total) return `${test}${when}`;
      const clock = !info.timed ? ""
        : info.expired
          ? "; its time ran out while you were away, so resuming submits the answers you had"
          : `; ${formatDuration(info.remainingMs)} left on the module clock, which keeps running`;
      return `${test} ${answered}${clock}.${when}`;
    }
    const config = saved.config;
    const feedback = config.feedback === "end" ? "report at the end" : "feedback after each question";
    const clock = !info.timed ? ""
      : info.expired ? ", time is up" : `, ${formatDuration(info.remainingMs)} left on the timer`;
    return `${config.title}: ${answered}, ${feedback}${clock}.${when}`;
  }

  // What ending a saved set or test records, in the test screen's words.
  function discardWords(slot, saved) {
    const info = SessionStore.summary(saved, Date.now());
    const seen = window.LiminalShell ? window.LiminalShell.describeDiscard(info) : "";
    if (slot === "test") {
      return "Modules you finished stay in your progress." +
        (seen ? ` From the module you were on: ${seen.charAt(0).toLowerCase()}${seen.slice(1)}` : "");
    }
    return seen || "Nothing from it is recorded.";
  }

  // Before a new set or test is built: when one is saved in that slot,
  // asks whether to end it (recording what it showed, as Discard does),
  // resume it instead, or keep it. Resolves true when the new one may go
  // ahead. Invalid snapshots are removed with a note. A failed resume is
  // reported on the page, or rejects for the retained report's action to show.
  async function confirmReplace(slot) {
    const what = slot === "test" ? "test" : "set";
    const saved = activeSession.load(what);
    if (!saved) return true;
    if (!activeSession.valid(saved)) {
      sessions.clear(what);
      notifySession(`An unfinished ${what} could not be restored, so it was removed.`);
      return true;
    }
    const choice = await askOnPage({
      title: `Replace your unfinished ${what}?`,
      text: [
        describeSaved(saved),
        `Starting a new ${what} ends this one for good. ${discardWords(what, saved)}`,
      ],
      cancel: "Keep it",
      alternative: `Resume it`,
      confirm: `End it and start`,
      danger: true,
    });
    if (choice === "alternative") {
      const problem = await resume(what);
      if (problem) {
        if (shellOpen) throw new Error(problem);
        notifySession(problem);
      }
      return false;
    }
    if (choice !== "confirm") return false;
    discardSaved(what, saved);
    return true;
  }

  // The resume banner's Discard: asks, then records what the saved set
  // (or the test's module on screen) showed, as the test screen's Discard
  // does. Resolves true when it was discarded.
  async function confirmDiscard(slot) {
    const what = slot === "test" ? "test" : "set";
    const saved = activeSession.load(what);
    if (!saved) return false;
    if (!activeSession.valid(saved)) {
      sessions.clear(what);
      notifySession(`The unfinished ${what} could not be restored, so it was removed.`);
      return false;
    }
    const choice = await askOnPage({
      title: `Discard your unfinished ${what}?`,
      text: [describeSaved(saved), `Discarding ends it for good. ${discardWords(what, saved)}`],
      cancel: "Keep it",
      confirm: `Discard ${what}`,
      danger: true,
    });
    if (choice !== "confirm") return false;
    discardSaved(what, saved);
    return true;
  }

  /* ------------------------------------------------------------ SAT tests */

  // An on-screen SAT test (lib/simulation.js): one module, a section, or
  // the full-length test. Each module is its own set in the test screen,
  // recorded when it ends (kind "module"); the break has its own screen; the
  // whole test ends in one combined report and, for a section or the full
  // test, one more session record (kind "section" or "full"). The test's
  // own slot carries its state, so a reload resumes at the right module and
  // clock, and no practice set can replace it. A module's clock runs on the
  // wall clock, so Save and exit does not stop it.

  function sectionsIn(state) {
    return [...new Set(state.steps.filter((step) => step.sectionKey).map((step) => step.sectionKey))];
  }

  // What the saved unfinished set holds while no module is on screen.
  function testConfig(state) {
    return {
      title: Simulation.runTitle(state),
      kind: state.kind,
      sectionKey: state.sectionKey || sectionsIn(state)[0],
      feedback: "end",
      simulation: state,
    };
  }

  function storeTest(state) {
    if (sessions.store("test", { config: testConfig(state), savedAt: Date.now(), state: null }, state.id) === "saved") {
      storageRecovered("test");
    }
  }

  // `request`: { kind: "module" | "section" | "full", sectionKey?, module? }.
  // Asks first when a test is saved (confirmReplace). Loads every section
  // the test needs first, so no step waits on the network. Resolves true
  // when it opened, false when the student kept the saved test; rejects
  // when the templates cannot load or the test screen cannot open.
  async function startTest(request) {
    if (!(await confirmReplace("test"))) return false;
    const state = Simulation.create({
      ...request,
      test: request.test || (currentTest() === "PSAT" ? "PSAT" : "SAT"),
      id: Progress.newId("t"),
      seed: practice.newRunSeed(),
      now: Date.now(),
    });
    await Promise.all(sectionsIn(state).map((key) => sectionTemplates(key)));
    shellOpen = true;
    try {
      continueTest(state);
    } catch (error) {
      shellOpen = false;
      throw error;
    }
    return true;
  }

  async function resumeTest(saved) {
    const state = Simulation.restore(saved.config.simulation);
    try {
      await Promise.all(sectionsIn(state).map((key) => sectionTemplates(key)));
    } catch (error) {
      return `${error.message} Refresh the page and try again; your test is still saved.`;
    }
    try {
      const step = Simulation.currentStep(state);
      if (saved.state && step.type === "module" && step.started) {
        launch({ ...saved.config, questions: [] }, saved.state);
      } else {
        // A break that ran out while the page was closed ends as soon as
        // its screen opens, and the next section starts with a note.
        shellOpen = true;
        continueTest(state);
      }
      return null;
    } catch (error) {
      shellOpen = false;
      notifySession();
      return `The unfinished test could not open (${error.message}). Refresh the page and try again; your test is still saved.`;
    }
  }

  // Opens whatever the test needs next: a module, the break, or the report.
  // Throws when a module cannot be built.
  function continueTest(state, notice) {
    const step = Simulation.currentStep(state);
    if (step.type === "done") {
      finishTest(state).catch((error) => {
        console.error(error);
        closeScreen(`The test's report could not open (${error.message}). Your test is still saved; refresh the page and resume it to try again.`);
      });
      return;
    }
    if (step.type === "break") {
      showBreak(state);
      return;
    }
    launchModule(state, step, notice);
  }

  // Continuing from inside a screen: a failure there has no caller to show
  // it, so it closes the screen with the reason. The test stays saved.
  function continueFromScreen(state, notice) {
    try {
      continueTest(state, notice);
    } catch (error) {
      console.error(error);
      storeTest(state);
      closeScreen(`The next part of the test could not open (${error.message}). Resume it from here.`);
    }
  }

  // Builds the module on screen from the blueprint, avoiding every template
  // and scene the test has already used in this section, and opens it.
  function launchModule(state, step, notice) {
    const run = practice.buildModuleRun({
      sectionKey: step.sectionKey,
      module: step.module,
      test: step.test || state.test || "SAT",
      templates: templatesNow(step.sectionKey),
      seed: Simulation.moduleSeed(state),
      history: Progress.historyFor(store.get(), step.sectionKey),
      exclude: Simulation.usedTemplateIds(state, step.sectionKey),
      avoidScenes: Simulation.usedScenes(state, step.sectionKey),
      avoidItems: Simulation.usedItems(state, step.sectionKey),
      instantiate: window.LiminalFamilyShared.instantiate,
    });
    if (!run.questions.length) throw new Error("No questions could be built for this module.");
    recordServed(run);
    const questions = stampVersions(run.questions);
    const sessionId = Progress.newId("s");
    const timeLimitSeconds = step.minutes * 60;
    const next = Simulation.beginModule(state, {
      sessionId,
      templateIds: run.chosenIds,
      questionIds: questions.map((question) => question.id),
      scenes: Object.values(run.scenes),
      itemIdentities: run.itemIdentities,
      practiceWarnings: practice.runWarnings(run),
      runCode: run.code,
      timeLimitSeconds,
      now: Date.now(),
    });
    launch({
      title: step.title,
      sectionKey: step.sectionKey,
      kind: "module",
      questions,
      practiceWarnings: practice.runWarnings(run),
      feedback: "end",
      timeLimitSeconds,
      runCode: run.code,
      setCode: run.setCode,
      sessionId,
      simulation: next,
      sessionFields: {
        test: next.test || "SAT",
        testId: next.id,
        testKind: next.kind,
        module: step.module,
        route: Simulation.ROUTE_NAMES[step.module] || null,
      },
      notice,
      openDirections: step.number === 1 || step.module === "1",
    });
  }

  // The shell options that make a set one module of a test: submitting it
  // records it, moves the test on, and opens what follows.
  function moduleOptions(meta) {
    const step = Simulation.currentStep(meta.simulation);
    let advanced = null;
    function advance(result) {
      if (!advanced) {
        advanced = Simulation.finishModule(meta.simulation, {
          sessionId: meta.sessionId,
          items: Simulation.compactItems(result.items),
          elapsedMs: result.elapsedMs,
          finishReason: result.finishReason,
          now: Date.now(),
        });
      }
      return advanced;
    }
    return {
      module: { next: step.type === "module" ? step.next : "the next part" },
      onFinish(result) {
        recordFinish(meta, result);
        storeTest(advance(result));
      },
      onContinue(detail) {
        const state = advance(detail.result);
        continueFromScreen(state, detail.reason === "time"
          ? "Time ran out on the last module, so the answers you had were submitted."
          : null);
      },
    };
  }

  function showBreak(state) {
    const current = Simulation.startBreak(state, Date.now());
    storeTest(current);
    const step = Simulation.currentStep(current);
    window.LiminalShell.startBreak({
      title: Simulation.runTitle(current),
      endsAt: step.endsAt,
      next: step.next,
      onContinue(reason) {
        continueFromScreen(Simulation.endBreak(current, Date.now()),
          reason === "time" ? "The break is over, so this section has started." : null);
      },
      onExit(detail) {
        if (detail && detail.reason === "discard") sessions.clear("test", current.id);
        closeScreen();
      },
    });
  }

  function testCaveat(state) {
    const share = Math.round(Modules.ROUTING_THRESHOLD * 100);
    const isPsat = state.test === "PSAT";
    const routing = state.kind === "module"
      ? (isPsat
        ? "Each module's moderated PSAT mix of easy, medium, and hard questions is a practice approximation."
        : "Each module's mix of easy, medium, and hard questions is a practice approximation.")
      : `Module 2 was chosen by a practice rule (${share}% correct on Module 1 or more gives the harder${isPsat ? " PSAT" : ""} one), ` +
        `and each module's ${isPsat ? "moderated PSAT " : ""}mix of easy, medium, and hard questions is a practice approximation.`;
    return `This is accuracy on practice questions, not a scaled score. ${routing} ` +
      (isPsat
        ? "The College Board does not publish its routing or scoring rules, so percent correct here does not convert to a 320–1520 PSAT score or an NMSC Selection Index."
        : "The College Board does not publish its routing or scoring rules, so percent correct here does not convert to an SAT score.");
  }

  // Results by module, for the combined report.
  function moduleTable(summary) {
    return {
      title: "By module",
      columns: ["Module", "Questions", "Correct", "Time used"],
      rows: summary.modules.map((row) => [
        row.label,
        `${row.first}–${row.last}`,
        `${row.correct} of ${row.total} (${Math.round((row.accuracy || 0) * 100)}%)`,
        `${formatDuration(row.elapsedMs)} of ${formatDuration(row.timeLimitSeconds * 1000)}` +
          (row.finishReason === "time" ? ", time ran out" : ""),
      ]),
    };
  }

  // The whole test is done: one session record for a section or the full
  // test (each module has its own already), then one report and one answer
  // review over every module.
  async function finishTest(state) {
    const summary = Simulation.report(state);
    if (state.kind !== "module") {
      const items = Simulation.runItems(state);
      update((progress) => Progress.recordSession(progress, Object.assign(Progress.summarizeSession({
        id: state.id,
        sectionKey: state.sectionKey || sectionsIn(state)[0],
        kind: state.kind,
        title: summary.title,
        startedAt: state.startedAt,
        finishedAt: state.finishedAt || Date.now(),
        feedback: "end",
      }, items, summary.elapsedMs), Simulation.sessionFields(state))));
    }
    const reviewParts = Simulation.reviewParts(state);
    const legacyIds = reviewParts.flatMap((part) => part.questionIds.filter((_, index) => !part.questions[index]));
    // New saved modules carry the exact question the student saw. Only
    // older saves need a rebuild, which is safe only at the same version.
    let questions = [];
    try { questions = await questionsForIds(legacyIds); } catch (error) { console.warn("Some old answers could not be rebuilt.", error); }
    const byId = new Map(questions.map((question) => [question.id, question]));
    const attempts = store.get().attempts;
    let unavailable = 0;
    const parts = reviewParts.map((part, moduleIndex) => {
      const resolved = part.questionIds.map((id, index) => {
        if (part.questions[index]) return part.questions[index];
        const rebuilt = byId.get(id);
        const attempt = attempts.find((entry) => entry.sessionId === state.modules[moduleIndex].sessionId && entry.questionId === id);
        const version = part.templateVersions[index] || (attempt && attempt.templateVersion);
        const parsed = Progress.parseQuestionId(id);
        if (!rebuilt || !parsed || !version || currentVersion(parsed.sectionKey, parsed.templateId) !== version) return null;
        return stampVersion(rebuilt);
      });
      const keep = resolved.map(Boolean);
      unavailable += keep.filter((value) => !value).length;
      const pick = (list) => list.filter((_, index) => keep[index]);
      return {
        questions: resolved.filter(Boolean),
        responses: pick(part.responses),
        marked: pick(part.marked),
        hinted: pick(part.hinted),
        timeMs: pick(part.timeMs),
        elapsedMs: part.elapsedMs,
        timeLimitSeconds: part.timeLimitSeconds,
      };
    });
    const reviewNote = unavailable
      ? `${unavailable} older question${unavailable === 1 ? " cannot" : "s cannot"} be reviewed because the original ` +
        "version is no longer available. The result and module totals below still show the complete test; the answer review includes only the unchanged questions."
      : null;
    if (!parts.some((part) => part.questions.length)) {
      closeScreen();
      const choice = await askOnPage({
        title: `${summary.title}: results`,
        text: [`${summary.correct} of ${summary.total} correct (${Math.round(summary.accuracy * 100)}%).`,
          reviewNote, ...moduleTable(summary).rows.map((row) => `${row[0]}: ${row[2]}, ${row[3]}.`)],
        cancel: "Close report", confirm: "Open Progress",
      });
      if (choice !== "busy") sessions.clear("test", state.id);
      if (choice === "confirm") openView("dashboard");
      return;
    }
    const now = Date.now();
    const combined = window.LiminalTestEngine.combineFinished(parts, now);
    const sections = sectionsIn(state);
    const meta = { title: summary.title, sectionKey: sections[0], kind: state.kind };
    shellOpen = true;
    window.LiminalShell.start({
      title: summary.title,
      sectionKey: sections[0],
      tools: { calculator: sections.some(isMath), reference: sections.includes("sat-math") },
      resume: window.LiminalTestEngine.serialize(combined, now),
      learnHref: practice.learnHref,
      reportNotes: [reviewNote, ...summary.routes.map((route) => route.text),
        ...state.modules.flatMap((module) => practiceWarningNotes(module.practiceWarnings)
          .map((note) => `${module.title}: ${note}`))].filter(Boolean),
      reportSummary: {
        total: summary.total, scored: summary.total, unscored: 0,
        correct: summary.correct, accuracy: summary.accuracy, hintedCorrect: summary.hintedCorrect,
        answered: summary.answered, unanswered: summary.total - summary.answered,
        marked: state.modules.reduce((count, module) => count + module.items.filter((item) => item.marked).length, 0),
        elapsedMs: summary.elapsedMs, timeLimitSeconds: summary.timeLimitSeconds,
        bySection: summary.sections.map((row) => ({ ...row, section: row.label, scored: row.total, unscored: 0 })),
        byDomain: summary.byDomain.map((row) => ({ ...row, scored: row.total, unscored: 0 })),
        byDifficulty: summary.byTier.map((row) => ({ ...row, difficulty: row.tier, scored: row.total, unscored: 0 })),
      },
      reportSections: [moduleTable(summary)],
      caveat: testCaveat(state),
      reportActions: (report) => reportActions(meta, report),
      onExit() {
        closeScreen();
      },
    });
    // Keep the original module snapshots until their report really opens.
    sessions.clear("test", state.id);
  }

  /* ------------------------------------------------- after-report actions */

  function instantSet(title, questions, kind, practiceWarnings) {
    const sectionKey = questions[0].sectionKey;
    return launch({
      title,
      sectionKey,
      kind,
      questions,
      practiceWarnings,
      feedback: "instant",
      timeLimitSeconds: null,
    });
  }

  // New questions from the templates of what was missed; bank questions
  // (no templates) come back as they were.
  async function practiceMissed(meta, items) {
    if (!(await confirmReplace("set"))) return false;
    const questions = [];
    const practiceWarnings = [];
    const bySection = new Map();
    items.forEach((item) => {
      const key = item.question.sectionKey;
      if (!bySection.has(key)) bySection.set(key, []);
      bySection.get(key).push(item);
    });
    for (const [sectionKey, list] of bySection) {
      const ids = practice.missedTemplateIds(list);
      if (practice.usesTemplates(sectionKey) && ids.length) {
        const templates = (await sectionTemplates(sectionKey)).filter((template) => ids.includes(template.id));
        const run = buildRun({ sectionKey, count: templates.length, templates });
        questions.push(...run.questions);
        practiceWarnings.push(practice.runWarnings(run));
      }
      list.filter((item) => !item.question.templateId && core.questionAvailable(item.question))
        .forEach((item) => questions.push(item.question));
    }
    if (!questions.length) throw new Error("No questions are available for this practice.");
    return instantSet(`${meta.title}: what you missed`, questions, "missed-drill", practiceWarnings);
  }

  const DRILL_COUNT = 10;

  // Questions for a skill drill. A template section takes several seeds per
  // template when a skill has few (lib/practice.js buildDrill) and records
  // each round as served; a bank section takes matching questions not seen
  // recently. `request`: { sectionKey, skill, difficulty? (null for every
  // tier), count?, mix? ({ Medium, Hard } per Analytics.HARD_MIX.size,
  // scaled to `count`: the plan's Medium drill with Hard mixed in) }.
  async function drillQuestions(request) {
    const count = Math.max(1, Math.round(Number(request.count) || DRILL_COUNT));
    if (practice.usesTemplates(request.sectionKey)) {
      const templates = await sectionTemplates(request.sectionKey);
      const settings = {
        sectionKey: request.sectionKey,
        templates,
        skill: request.skill,
        difficulty: request.difficulty || null,
        count,
        history: Progress.historyFor(store.get(), request.sectionKey),
        instantiate: window.LiminalFamilyShared.instantiate,
      };
      const mix = request.mix ? Analytics.drillMix("medium-routine", count) : null;
      const drill = mix ? practice.buildMixedDrill(Object.assign(settings, { mix })) : practice.buildDrill(settings);
      if (drill.served.length) {
        update((progress) => drill.served.reduce((current, round) =>
          Progress.serveTemplates(current, request.sectionKey, round), progress));
      }
      return { questions: stampVersions(drill.questions), practiceWarnings: practice.runWarnings(drill) };
    }
    const bank = await loadBank(request.sectionKey);
    const filters = { skills: [request.skill], difficulties: request.difficulty ? [request.difficulty] : [] };
    const avoidIds = Progress.recentlyServedIds(store.get(), request.sectionKey);
    const passageDrill = core.isPassageDrillSection(request.sectionKey);
    const questions = passageDrill
      ? core.drawPassageDrill(bank, filters, count, `${Date.now()}-drill`, { avoidIds })
      : core.buildSession(core.filterQuestions(bank, filters), count, `${Date.now()}-drill`, { avoidIds });
    update((progress) => Progress.serveQuestions(progress, request.sectionKey,
      questions.map((question) => question.id)));
    return { questions, passageDrill };
  }

  // A drill on one skill, feedback after each question unless the request
  // asks for the end (`feedback: "end"`). Asks first when a set is saved.
  // Resolves to the number of questions it opened with (0 when nothing
  // matched), or null when the student kept the saved set.
  async function startDrill(request) {
    if (!(await confirmReplace("set"))) return null;
    const { questions, practiceWarnings, passageDrill } = await drillQuestions(request);
    if (!questions.length) return 0;
    const section = sectionByKey(request.sectionKey);
    const level = request.mix && request.difficulty ? `${request.difficulty} and Hard` : request.difficulty;
    const passageCount = passageDrill
      ? new Set(questions.map((question) => question.passageId).filter(Boolean)).size
      : 0;
    const opened = await launch({
      title: passageDrill
        ? `${sectionName(request.sectionKey)}: ${request.skill} (passage set)`
        : `${sectionName(request.sectionKey)}: ${request.skill}${level ? `, ${level}` : ""}`,
      sectionKey: request.sectionKey,
      kind: "drill",
      questions,
      practiceWarnings,
      notice: passageDrill && passageCount
        ? `Passage-grouped drill: ${plural(passageCount, "complete passage")} (${plural(questions.length, "question")}) in passage order.`
        : undefined,
      feedback: request.feedback === "end" ? "end" : "instant",
      timeLimitSeconds: null,
      sessionFields: Object.assign({ skill: request.skill }, request.step ? { step: request.step } : {}),
    });
    return opened ? questions.length : null;
  }

  // A report's button for the next step, or null when there is none.
  function stepAction(step) {
    const words = stepWords(step);
    if (!words) return null;
    const drillSummary = core.isPassageDrillSection(step.sectionKey)
      ? "Complete passage set richest in this skill, feedback after each."
      : `${DRILL_COUNT} questions, feedback after each.`;
    const note = step.kind === "review"
      ? `${words.reason} ${words.then}`
      : step.kind === "skill"
        ? `${words.section}. ${words.reason} ${words.level} ${drillSummary} ${words.more}`
        : `${words.section}. ${words.reason} ${words.more}`;
    return {
      label: `Next step: ${words.title}`,
      note: note.trim(),
      run: async () => {
        const opened = await startStep(step);
        if (step.kind === "review") return true;
        if (opened === 0) throw new Error("No questions are available for this practice.");
        return opened !== null;
      },
    };
  }

  // After a report: practise what was missed, and the next step for the
  // report's sections, which after a diagnostic comes first.
  function reportActions(meta, report) {
    let missedAction = null;
    const missed = report.items.filter((item) => core.questionAvailable(item.question) && item.question.responseType !== "essay" &&
      !(item.answered && item.correct && !item.hinted));
    if (missed.length) {
      const fresh = missed.every((item) => item.question.templateId);
      missedAction = {
        label: `Practice what I missed (${missed.length})`,
        note: fresh
          ? "New questions built the same way, with feedback after each."
          : "The same questions again, with feedback after each.",
        run: () => practiceMissed(meta, missed),
      };
    }
    const sectionKeys = [...new Set(report.items.map((item) => item.question.sectionKey).filter(Boolean))];
    const rawTest = Progress.testOf(sectionKeys[0] || meta.sectionKey);
    const test = rawTest === "SAT" && currentTest() === "PSAT" ? "PSAT" : rawTest;
    const next = stepAction(guide(test).step(sectionKeys));
    // The next step leads (primary) after every set; what was missed second.
    return [next, missedAction].filter(Boolean);
  }

  /* ---------------------------------------------------------------- views */

  const ctx = {
    catalog,
    core,
    site,
    runs,
    Progress,
    practice,
    render: window.LiminalRender,
    store,
    update,
    clearProgress,
    formatNumber,
    formatDuration,
    setStatus,
    currentTest,
    testSections,
    scoredSections,
    sectionByKey,
    sectionLabel,
    sectionName,
    registry,
    loadBank,
    bankIfLoaded,
    sectionTemplates,
    templatesNow,
    templateInfo,
    rebuildQuestion,
    questionsForIds,
    buildRun,
    buildMiniTest,
    launch,
    resume,
    confirmReplace,
    confirmDiscard,
    describeSaved,
    startTest,
    startDrill,
    startDiagnostic,
    startMixed,
    startTransfer,
    startDesmos,
    desmosRoutes,
    reviewOptions,
    guide,
    stepWords,
    levelWords,
    startStep,
    moduleSize,
    DRILL_COUNT,
    activeSession,
    showView,
    openView,
  };

  const factories = window.LiminalViews || {};
  const views = ["practice", "progress", "review", "tips"]
    .map((name) => factories[name](ctx))
    .reduce((all, view) => Object.assign(all, { [view.name]: view }), {});
  const viewByHash = Object.fromEntries(Object.values(views).map((view) => [view.hash, view.name]));
  let currentView = "setup";

  function notifyProgress() {
    if (shellOpen) return;
    Object.values(views).forEach((view) => {
      if (view.onProgressChange) view.onProgressChange(view.name === currentView);
    });
  }

  function notifySession(problem) {
    if (shellOpen) return;
    Object.values(views).forEach((view) => {
      if (view.onSessionChange) view.onSessionChange(problem || null);
    });
  }

  // focus: move focus to the view's heading (after navigation, not after a
  // re-render the student did not ask for, such as a test switch).
  function showView(name, options) {
    const focus = !options || options.focus !== false;
    const changed = name !== currentView;
    currentView = name;
    Object.values(views).forEach((view) => {
      view.element.classList.toggle("hidden", view.name !== name);
    });
    document.querySelectorAll(".site-nav .nav-link").forEach((link) => {
      if (link.dataset.view === name) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    if (!focus) return;
    if (changed || window.scrollY > 0) {
      const reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    }
    const heading = views[name].element.querySelector("h1");
    if (heading) requestAnimationFrame(() => heading.focus({ preventScroll: true }));
  }

  function openView(name, options, params) {
    const view = views[name] || views.setup;
    view.open(options || {}, params || []);
  }

  // #desmos/<sectionKey> is the Desmos drill, on the Practice view.
  function openFromHash(options) {
    const route = practice.parseRoute(window.location.hash);
    if (route.view === "desmos" && views.setup) {
      openView("setup", options, ["desmos", ...route.params]);
      return true;
    }
    const name = viewByHash[route.view];
    if (name) openView(name, options, route.params);
    return Boolean(name);
  }

  function onNavClick(event) {
    if (event.button > 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const link = event.currentTarget;
    const view = views[link.dataset.view];
    if (!view) return; // Learn and Booklets are other pages.
    event.preventDefault();
    const hash = `#${view.hash}`;
    if (window.location.hash === hash) openView(view.name);
    else window.location.hash = hash;
  }

  function onTestChanged() {
    Object.values(views).forEach((view) => {
      if (view.onTestChange) view.onTestChange(view.name === currentView);
    });
  }

  document.querySelectorAll(".site-header a[data-view]").forEach((link) => {
    link.addEventListener("click", onNavClick);
  });
  window.addEventListener("hashchange", () => openFromHash());
  // Another tab recorded progress or changed the unfinished set.
  window.addEventListener("storage", (event) => {
    if (event.key === null || event.key === Progress.STORAGE_KEY) {
      store.refresh();
      notifyProgress();
    }
    if (event.key === null || Object.values(SessionStore.KEYS).includes(event.key)) notifySession();
  });
  site.onTestChange(onTestChanged);

  if (!openFromHash({ focus: false })) openView("setup", { focus: false });
})();
