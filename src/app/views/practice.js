(function () {
  "use strict";

  // The Practice view: compact guides for "Start here" and timed SAT tests,
  // then the skill drill and Recommended next (the one next step, ctx.guide).
  // Custom setup and other practice tools open on request, with the
  // unfinished test and set above them all. Nothing loads until the view
  // opens, and a SAT section's template bundle only when a set needs its
  // questions: counts come from the built registries.
  //
  // A first visit to SAT practice leads to the SAT Math next step and its
  // diagnostic: "Start here" opens, the Math diagnostic comes first, and
  // the drill and builder start on SAT Math. The Desmos drill
  // (#desmos/sat-math) and Hard math reps sit among the other tools; Hard
  // reps sit last, since the plan opens Hard in a skill once it is routine
  // at Medium.
  //
  // Interface: window.LiminalViews.practice(ctx) returns the view object
  // described at the top of app/app.js. `ctx` is app.js's shared context:
  // catalog, core, site, runs, Progress, practice, store, update, loaders
  // (loadBank, sectionTemplates, templatesNow, rebuildQuestion), buildRun,
  // buildMiniTest, launch, resume, confirmReplace, confirmDiscard,
  // describeSaved, startTest, startDrill, startDiagnostic, guide,
  // stepWords, levelWords, startStep, activeSession, showView, and
  // formatting helpers. Every start button asks ctx.confirmReplace before
  // it builds anything. Hash: #practice,
  // #practice/<sectionKey>/<skillSlug> to open the drill set to one skill,
  // or #desmos/<sectionKey> (app.js routes it here) for the Desmos drill.

  // Question counts that match a real module (SAT) or section (ACT).
  const MODULE_SIZES = {
    "sat-reading-writing": 27,
    "sat-math": 22,
    "act-english": 50,
    "act-mathematics": 45,
    "act-reading": 36,
    "act-science": 40,
    "act-writing": 1,
  };
  // The quick path in the Hard math reps card; the practice form's targeted
  // mode sets any count, feedback, or timer.
  const HARD_REPS_DEFAULT_COUNT = 10;
  const DEFAULT_COUNT = 20;
  const DRILL_MAX = 30;
  // Per viewer: the tests whose "Start here" card the student hid.
  const START_HIDDEN_KEY = "liminal:start-hidden:v1";
  const BLUEBOOK = "https://bluebook.collegeboard.org/";

  function create(ctx) {
    const { core, practice, Progress } = ctx;
    const Analytics = window.LiminalAnalytics;
    const byId = (id) => document.getElementById(id);
    const elements = {
      view: byId("setupView"),
      form: byId("practiceForm"),
      setupLede: byId("setupLede"),
      section: byId("sectionSelect"),
      sectionNote: byId("sectionNote"),
      mode: byId("modeSelect"),
      modeNote: byId("modeNote"),
      count: byId("countInput"),
      countPicks: byId("countPicks"),
      feedbackMode: byId("feedbackSelect"),
      timed: byId("timedCheck"),
      timedNote: byId("timedNote"),
      resume: {
        test: {
          banner: byId("resumeTestBanner"),
          text: byId("resumeTestText"),
          resume: byId("resumeTestBtn"),
          discard: byId("discardTestBtn"),
        },
        set: {
          banner: byId("resumeSetBanner"),
          text: byId("resumeSetText"),
          resume: byId("resumeSetBtn"),
          discard: byId("discardSetBtn"),
        },
      },
      sessionStatus: byId("sessionStatus"),
      filterSummary: byId("filterSummary"),
      filterHint: byId("filterHint"),
      domain: byId("domainSelect"),
      skill: byId("skillSelect"),
      search: byId("searchInput"),
      matchCount: byId("matchCount"),
      bankStatus: byId("bankStatus"),
      start: byId("startBtn"),
      recommendText: byId("recommendText"),
      recommendBtn: byId("recommendBtn"),
      transfer: byId("transferPractice"),
      transferLesson: byId("transferLesson"),
      transferLessonText: byId("transferLessonText"),
      transferStart: byId("transferStart"),
      transferStatus: byId("transferStatus"),
      hardRepsBtn: byId("hardRepsBtn"),
      hardRepsCustomize: byId("hardRepsCustomizeBtn"),
      hardRepsStatus: byId("hardRepsStatus"),
      miniTestOptions: byId("miniTestOptions"),
      miniTestStatus: byId("miniTestStatus"),
      retakeForm: byId("retakeForm"),
      retakeInput: byId("retakeInput"),
      retakeBtn: byId("retakeBtn"),
      retakeStatus: byId("retakeStatus"),
      testArea: byId("testArea"),
      testHeading: byId("testHeading"),
      testFullHeading: byId("testFullHeading"),
      testFullDesc: byId("testFullDesc"),
      testFullBtn: byId("testFullBtn"),
      testNote: byId("testNote"),
      testModuleKind: byId("testModuleKind"),
      testStatus: byId("testStatus"),
      printBookletLink: byId("printBookletLink"),
      drillForm: byId("drillForm"),
      drillLede: byId("drillLede"),
      drillSection: byId("drillSection"),
      drillSkill: byId("drillSkill"),
      drillCount: byId("drillCount"),
      drillFeedback: byId("drillFeedback"),
      drillStart: byId("drillStart"),
      drillNote: byId("drillNote"),
      drillStatus: byId("drillStatus"),
      drillLevelNote: byId("drillLevelNote"),
      startHere: byId("startHere"),
      startHereLede: byId("startHereLede"),
      startHereSteps: byId("startHereSteps"),
      startHereHide: byId("startHereHide"),
      startHereStatus: byId("startHereStatus"),
    };

    let currentBank = [];
    // The next step Recommended next shows, for its button.
    let recommended = null;
    let bankRequestId = 0;
    // Set when the view first opens: until then nothing is loaded.
    let ready = false;
    // The builder's section must be loaded again when the view next opens.
    let stale = true;
    // The count the student asked for; the field shows it, capped by what
    // the current filters can hold. Writing defaults to 1 prompt separately.
    let desiredCount = Number(elements.count.value) || DEFAULT_COUNT;
    let writingDesiredCount = 1;
    const isWritingSection = (key) => (key || sectionKey()) === "act-writing";
    const activeDesiredCount = () => (isWritingSection() ? writingDesiredCount : desiredCount);
    const setActiveDesiredCount = (value) => {
      if (isWritingSection()) writingDesiredCount = value;
      else desiredCount = value;
    };
    // A retake whose templates changed waits for a second click.
    let retakePending = null;
    // The last section chosen for each test, so switching back restores it;
    // at first, the section the student last answered in.
    const sectionByTest = {};

    const progress = () => ctx.store.get();
    const sectionKey = () => elements.section.value;
    const usesTemplates = () => practice.usesTemplates(sectionKey());
    const availableSections = (test) => ctx.testSections(test).filter(core.sectionAvailable);
    const isSatSuite = (test) => {
      const which = test || ctx.currentTest();
      return which === "SAT" || which === "PSAT";
    };
    const sectionDisplayName = (section) => {
      if (!section) return "";
      const labelTest = section.test === "SAT" && ctx.currentTest() === "PSAT" ? "PSAT" : section.test;
      return `${labelTest} ${section.shortLabel}`;
    };

    function mathSection(key) {
      return key === "sat-math" || key === "act-mathematics";
    }

    // The section a first visit starts in: SAT Math leads when present, else
    // any planned section, else the first available.
    function planSection(sections) {
      return sections.find((section) => section.key === "sat-math") ||
        sections.find((section) => Analytics.PLANS[section.key]) || sections[0];
    }

    // The next-step engine's view of the record, rebuilt when progress or
    // the test changes.
    let guideCache = null;
    function guide() {
      if (!guideCache || guideCache.test !== ctx.currentTest()) guideCache = ctx.guide(ctx.currentTest());
      return guideCache;
    }

    // What a section's templates are for counting: the loaded ones, or the
    // built registry's entries until a set needs the bundle.
    function countableTemplates(key) {
      const loaded = ctx.templatesNow(key);
      return loaded.length ? loaded : practice.registryTemplates(ctx.registry(key));
    }

    /* ------------------------------------------------------------- copy */

    function populateSections() {
      const sections = availableSections();
      elements.section.innerHTML = "";
      sections.forEach((section) => {
        const option = document.createElement("option");
        option.value = section.key;
        option.textContent = section.shortLabel;
        elements.section.appendChild(option);
      });
      const remembered = sectionByTest[ctx.currentTest()] || guide().recentSection;
      elements.section.value = sections.some((section) => section.key === remembered)
        ? remembered
        : planSection(sections).key;
    }

    // SAT/PSAT questions are generated from finite designs, so the honest number
    // is how many kinds of question there are; ACT sections are fixed banks.
    function renderSetupCopy() {
      const test = ctx.currentTest();
      const psat = test === "PSAT";
      // Keep the first screen about the student's choice; detailed generation
      // and score limitations remain with the relevant setup and reports.
      elements.drillLede.textContent = isSatSuite(test)
        ? "Practice one skill with fresh variations. Limited pools may repeat."
        : "Practice one skill from fixed question banks. Difficulty labels are unverified.";
      elements.setupLede.textContent = test === "SAT"
        ? "Choose a skill to practice, or open a timed SAT test."
        : psat
          ? "Choose a skill to practice, or open a timed PSAT/NMSQT & PSAT 10 test."
          : "Choose a skill to practice, or build a custom ACT set. " +
            ctx.testSections(test).filter((section) => !core.sectionAvailable(section))
              .map((section) => section.practiceNote || `${section.shortLabel} practice is temporarily unavailable.`).join(" ");
      if (elements.testHeading) {
        elements.testHeading.textContent = psat ? "Take a timed PSAT test" : "Take a timed SAT test";
      }
      if (elements.testFullHeading) {
        elements.testFullHeading.textContent = psat ? "Full-length PSAT/NMSQT & PSAT 10" : "Full-length SAT";
      }
      if (elements.testFullDesc) {
        elements.testFullDesc.textContent = psat
          ? "Both sections, four modules with a moderated PSAT difficulty mix, and a 10-minute break: 98 questions in 2 hours 14 minutes of testing time (2 hours 24 minutes with break)."
          : "Both sections, four modules, and a 10-minute break: 2 hours 24 minutes in all.";
      }
      if (elements.testFullBtn) {
        elements.testFullBtn.textContent = psat ? "Start full-length PSAT" : "Start full-length SAT";
      }
      if (elements.testNote) {
        elements.testNote.textContent = psat
          ? "How Module 2 is chosen, and each module's moderated PSAT mix of easy, medium, and hard questions, are practice approximations: the College Board does not publish its own. Results show percent correct, never a 320–1520 PSAT score or NMSC Selection Index."
          : "How Module 2 is chosen, and each module's mix of easy and hard questions, are practice approximations: the College Board does not publish its own. Results show percent correct, never a scaled score.";
      }
      if (elements.printBookletLink) {
        elements.printBookletLink.href = psat ? "print.html?test=PSAT" : "print.html";
        elements.printBookletLink.textContent = psat ? "Build a PSAT booklet" : "Build a booklet";
      }
    }

    /* ---------------------------------------------------------- loading */

    function reviewIds(mode) {
      const filter = { sectionKey: sectionKey() };
      return mode === "missed" ? Progress.missedIds(progress(), filter) : Progress.markedIds(progress(), filter);
    }

    // A template section needs its retired fixed bank only to show old
    // missed or marked questions from it again.
    function needsBank(mode) {
      if (!usesTemplates()) return true;
      if (mode !== "missed" && mode !== "flagged") return false;
      return reviewIds(mode).some((id) => !Progress.parseQuestionId(id));
    }

    // A template section's bundle loads before a set is built; the form
    // needs it sooner only to rebuild missed or marked questions.
    function needsTemplates(mode) {
      if (!usesTemplates() || (mode !== "missed" && mode !== "flagged")) return false;
      return reviewIds(mode).some((id) => Progress.parseQuestionId(id));
    }

    async function changeSection() {
      stale = false;
      const requestId = ++bankRequestId;
      const section = ctx.sectionByKey(sectionKey());
      sectionByTest[ctx.currentTest()] = section.key;
      renderFilterState(elements.mode.value);
      elements.start.disabled = true;
      elements.recommendBtn.disabled = true;
      elements.matchCount.className = "match-count";
      elements.matchCount.textContent = "";
      ctx.setStatus(elements.bankStatus, `Loading ${sectionDisplayName(section)}…`, "loading");
      elements.sectionNote.textContent = section.optional
        ? "An optional ACT section. It is not part of the ACT Composite score."
        : section.test === "ACT"
          ? "A required section that counts toward the ACT Composite score."
          : ctx.currentTest() === "PSAT"
            ? "One of the digital PSAT/NMSQT & PSAT 10's two sections (shared with the digital SAT)."
            : "One of the digital SAT's two sections.";
      try {
        if (needsTemplates(elements.mode.value)) await ctx.sectionTemplates(section.key);
        const bank = needsBank(elements.mode.value)
          ? await ctx.loadBank(section.key)
          : ctx.bankIfLoaded(section.key) || [];
        if (requestId !== bankRequestId) return;
        currentBank = bank.filter(core.questionAvailable);
        populateTaxonomy();
        updateMatches();
        updateRecommendation();
        ctx.setStatus(elements.bankStatus, "");
      } catch (error) {
        if (requestId !== bankRequestId) return;
        currentBank = [];
        elements.matchCount.textContent = "";
        ctx.setStatus(
          elements.bankStatus,
          `${error.message} If this file is open locally, confirm the site was built with npm run build.`,
          "error",
        );
      }
    }

    // Loads the retired bank or the templates when a review mode needs
    // them, then recounts.
    async function changeMode() {
      const mode = elements.mode.value;
      if ((needsBank(mode) && !ctx.bankIfLoaded(sectionKey())) ||
        (needsTemplates(mode) && !ctx.templatesNow(sectionKey()).length)) {
        await changeSection();
        return;
      }
      updateMatches();
    }

    function replaceOptions(select, options) {
      select.innerHTML = "";
      options.forEach((item) => {
        const option = document.createElement("option");
        option.value = item.value;
        option.textContent = item.label;
        select.appendChild(option);
      });
    }

    function populateTaxonomy() {
      const section = ctx.sectionByKey(sectionKey());
      replaceOptions(elements.domain, [
        { value: "", label: "All domains" },
        ...section.domains.map((domain) => ({ value: domain.name, label: domain.name })),
      ]);
      populateSkills();
    }

    function populateSkills() {
      const section = ctx.sectionByKey(sectionKey());
      const selectedDomain = elements.domain.value;
      const domains = selectedDomain
        ? section.domains.filter((domain) => domain.name === selectedDomain)
        : section.domains;
      const skills = [...new Set(domains.flatMap((domain) => Object.keys(domain.skills)))];
      replaceOptions(elements.skill, [
        { value: "", label: "All skills" },
        ...skills.map((skill) => ({ value: skill, label: skill })),
      ]);
    }

    function difficultyInputs() {
      return Array.from(elements.form.querySelectorAll('input[name="difficulty"]'));
    }

    function selectedDifficulties() {
      if (!core.supportsDifficulty(sectionKey())) return [];
      return difficultyInputs().filter((input) => input.checked).map((input) => input.value);
    }

    function formFilters() {
      return {
        domains: elements.domain.value ? [elements.domain.value] : [],
        skills: elements.skill.value ? [elements.skill.value] : [],
        difficulties: selectedDifficulties(),
      };
    }

    /* ----------------------------------------------------- matching sets */

    // Template sections build fresh runs in these modes; review modes replay
    // specific past questions.
    function buildsTemplateRun(mode) {
      return usesTemplates() && (mode === "targeted" || mode === "mix");
    }

    // Missed and marked questions, narrowed by every topic filter, including
    // the ones rebuilt from their templates.
    function reviewQuestions(mode) {
      const ids = reviewIds(mode);
      const filters = { ...formFilters(), query: elements.search.value };
      const fromBank = core.filterQuestions(currentBank, { ...filters, includedIds: ids });
      if (!usesTemplates()) return fromBank;
      const generated = ids.filter((id) => Progress.parseQuestionId(id))
        .map(ctx.rebuildQuestion)
        .filter((question) => question && question.sectionKey === sectionKey());
      return practice.onePerTemplate([...fromBank, ...core.filterQuestions(generated, filters)]);
    }

    function matchingBankQuestions() {
      const mode = elements.mode.value;
      if (mode === "missed" || mode === "flagged") return reviewQuestions(mode);
      if (mode === "mix") return currentBank.slice();
      return core.filterQuestions(currentBank, { ...formFilters(), query: elements.search.value });
    }

    function modeNote(mode) {
      if (sectionKey() === "act-science") {
        return "Questions from the same Science passage stay together. Practice uses complete sets when they fit; " +
          "topic filters, review selections, and other counts may use part of a set with its full passage. " +
          (mode === "mix" ? "Topic filters are not used." : "Only questions matching your selection are included.");
      }
      if (mode === "targeted") {
        if (core.isPassageDrillSection(sectionKey())) {
          return "Questions you have not seen recently, grouped by passage in passage order, narrowed by any topic filters.";
        }
        return usesTemplates()
          ? "New questions of the kinds you have seen least recently, narrowed by any topic filters."
          : "Questions you have not seen recently, narrowed by any topic filters.";
      }
      if (mode === "mix") return "A mix from the whole section, weighted like the real test. Topic filters are not used. For the real module structure, use Take a test.";
      if (mode === "missed") return "Questions you answered wrong or left blank most recently in this section.";
      return "Questions you have marked for review in this section.";
    }

    // Which topic filters a mode uses, so the disclosure can say why the rest
    // are turned off.
    function filterUse(mode) {
      if (mode === "mix") {
        return { domain: false, skill: false, difficulty: false, search: false,
          hint: "The whole-section mix draws from every topic, so topic filters are off." };
      }
      if (buildsTemplateRun(mode)) {
        return { domain: true, skill: true, difficulty: true, search: false,
          hint: "These questions are generated when a set opens. Filter by topic or level; text search is unavailable." };
      }
      const difficulty = core.supportsDifficulty(sectionKey());
      return { domain: true, skill: true, difficulty, search: true,
        hint: difficulty ? "" : "Difficulty labels here are unverified, so they do not filter this set." };
    }

    function activeFilterCount(use) {
      let count = 0;
      if (use.domain && elements.domain.value) count += 1;
      if (use.skill && elements.skill.value) count += 1;
      if (use.difficulty && selectedDifficulties().length < difficultyInputs().length) count += 1;
      if (use.search && elements.search.value.trim()) count += 1;
      return count;
    }

    function renderFilterState(mode) {
      const use = filterUse(mode);
      elements.domain.disabled = !use.domain;
      elements.skill.disabled = !use.skill;
      elements.search.disabled = !use.search;
      difficultyInputs().forEach((input) => {
        input.disabled = !use.difficulty;
        input.closest("fieldset").hidden = !core.supportsDifficulty(sectionKey());
      });
      elements.filterHint.textContent = use.hint;
      elements.filterHint.classList.toggle("hidden", !use.hint);
      const count = activeFilterCount(use);
      const anyUsed = use.domain || use.skill || use.difficulty || use.search;
      elements.filterSummary.textContent = !anyUsed
        ? "Not used in this mode"
        : count
          ? `${count} filter${count === 1 ? "" : "s"} on`
          : "All topics";
      elements.filterSummary.classList.toggle("is-active", anyUsed && count > 0);
    }

    function emptyReason(mode) {
      if (mode === "missed") return "No missed questions match in this section.";
      if (mode === "flagged") return "No marked questions match in this section.";
      return "No questions match. Loosen a filter under Narrow by topic.";
    }

    // The most questions the set can hold. The count field follows it, so a
    // count above it never blocks Start.
    function setAvailable(available) {
      const max = Math.max(1, available);
      elements.count.max = String(max);
      elements.count.value = String(Math.min(Math.max(1, activeDesiredCount()), max));
      renderCountPicks(available);
      updateTimedNote();
    }

    function updateMatches() {
      const mode = elements.mode.value;
      elements.modeNote.textContent = modeNote(mode);
      renderFilterState(mode);
      elements.matchCount.className = "match-count";
      if (buildsTemplateRun(mode)) {
        // A set takes at most one question per template, so the templates
        // that match are the most questions it can hold.
        const available = ctx.runs.available(countableTemplates(sectionKey()),
          practice.runFilters(mode, formFilters()));
        elements.matchCount.textContent = available
          ? `Up to ${ctx.formatNumber(available)} question${available === 1 ? "" : "s"}, one of each kind that matches`
          : "Nothing matches. Loosen a filter under Narrow by topic.";
        elements.matchCount.classList.toggle("is-empty", available === 0);
        elements.start.disabled = available === 0;
        setAvailable(available);
        return;
      }
      const matches = matchingBankQuestions();
      if (mode === "mix") {
        elements.matchCount.textContent = `${ctx.formatNumber(matches.length)} questions in this section`;
      } else if (matches.length) {
        elements.matchCount.textContent = `${ctx.formatNumber(matches.length)} question${matches.length === 1 ? "" : "s"} match`;
      } else {
        elements.matchCount.textContent = emptyReason(mode);
        elements.matchCount.classList.add("is-empty");
      }
      elements.start.disabled = matches.length === 0;
      setAvailable(matches.length);
    }

    // 10, one real module (or section), two modules for the SAT, and all.
    // Writing offers 1 prompt (the real test) and small prompt counts.
    function renderCountPicks(available) {
      const key = sectionKey();
      const moduleSize = MODULE_SIZES[key];
      const picks = (key === "act-writing"
        ? [1, 3, 5]
        : [10, moduleSize, key.startsWith("sat-") ? moduleSize * 2 : null])
        .filter((value, index, list) => value && value < available && list.indexOf(value) === index);
      elements.countPicks.innerHTML = "";
      [...picks, ...(available ? ["all"] : [])].forEach((value) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "chip";
        button.textContent = value === "all" ? `All ${ctx.formatNumber(available)}` : String(value);
        button.dataset.count = String(value === "all" ? available : value);
        button.setAttribute("aria-pressed", String(elements.count.value === button.dataset.count));
        button.addEventListener("click", () => {
          setActiveDesiredCount(Number(button.dataset.count));
          elements.count.value = button.dataset.count;
          renderCountPicks(available);
          updateTimedNote();
        });
        elements.countPicks.appendChild(button);
      });
    }

    function requestedCount() {
      const available = Math.max(1, Number(elements.count.max) || 1);
      const value = Math.round(Number(elements.count.value));
      return Math.min(available, Math.max(1, Number.isFinite(value) && value > 0 ? value : activeDesiredCount()));
    }

    function updateTimedNote() {
      const key = sectionKey();
      const count = requestedCount();
      const budget = core.paceBudgetSeconds(key, count);
      elements.timed.disabled = budget === null;
      if (budget === null) elements.timed.checked = false;
      if (budget === null) {
        elements.timedNote.textContent = "This section is not timed per question on the real test.";
        return;
      }
      elements.timedNote.textContent = key === "act-writing"
        ? `${count} prompt${count === 1 ? "" : "s"} in ${ctx.formatDuration(budget * 1000)}, the real test's time limit.`
        : `${count} question${count === 1 ? "" : "s"} in ${ctx.formatDuration(budget * 1000)}, the real test's pace.`;
    }

    // "Read the lesson" beside Recommended next's button, for a skill that
    // entered flight with few answers.
    const recommendLearn = document.createElement("a");
    recommendLearn.className = "button secondary hidden";
    recommendLearn.textContent = "Read the lesson";
    const recommendActions = document.createElement("div");
    recommendActions.className = "recommend-actions";
    elements.recommendBtn.replaceWith(recommendActions);
    recommendActions.append(recommendLearn, elements.recommendBtn);

    // The next step for the builder's section (ctx.guide), in the words
    // Progress and every report use. Review comes first once a day when any
    // is due. A section with a plan shows its step from the first visit;
    // the diagnostic can then place the student later in the plan.
    function updateRecommendation() {
      const key = sectionKey();
      const current = guide();
      renderTransfer();
      const answered = current.rows.some((row) => row.sectionKey === key && row.attempted);
      const step = answered || current.dueCount || Analytics.PLANS[key] ? current.step([key]) : null;
      recommended = step;
      recommendLearn.classList.add("hidden");
      if (!step) {
        elements.recommendText.textContent = practice.usesTemplates(key)
          ? "No answers in this section yet. Take its diagnostic (Start here, or on Progress), and your next step appears here."
          : "Answer a few questions in this section, and your next step appears here.";
        elements.recommendBtn.textContent = "Start next step";
        elements.recommendBtn.disabled = true;
        return;
      }
      const words = ctx.stepWords(step);
      const title = document.createElement("strong");
      title.textContent = words.title;
      const fresh = !answered && Analytics.PLANS[key] && !current.placements[key];
      elements.recommendText.replaceChildren(title,
        `${words.section ? ` (${words.section})` : ""}. ${[words.reason, words.level, words.then, words.more].filter(Boolean).join(" ")}` +
        (fresh ? " Or take the diagnostic under Start here first: it can start you later in the plan." : ""));
      elements.recommendBtn.textContent = step.kind === "skill"
        ? (core.isPassageDrillSection(step.sectionKey)
          ? "Start passage drill"
          : `Start ${ctx.DRILL_COUNT} ${step.level ? `${step.level} ` : ""}questions`)
        : words.button;
      elements.recommendBtn.disabled = false;
      if (words.learnHref) {
        recommendLearn.href = words.learnHref;
        recommendLearn.setAttribute("aria-label", `Read the lesson: ${step.skill}`);
        recommendLearn.classList.remove("hidden");
      }
    }

    function renderTransfer() {
      const sat = isSatSuite();
      elements.transfer.classList.toggle("hidden", !sat);
      if (!sat) return;
      const current = guide();
      const step = current.lessonStep("sat-math");
      const words = step && ctx.stepWords(step);
      elements.transferLesson.href = words && words.learnHref ||
        "learn.html#sat-math/geometry-and-trigonometry/lines-angles-and-triangles";
      elements.transferLesson.textContent = step ? `Learn: ${step.skill}` : "Start with triangles and similarity";
      elements.transferLessonText.textContent = step
        ? `Current Math lesson: ${step.skill}. Solve its Try it problems before opening the answers, even if you have drilled this skill before.`
        : "Start with the Geometry lesson and solve its Try it problems before opening the answers.";
    }

    async function startTransfer() {
      elements.transferStart.disabled = true;
      ctx.setStatus(elements.transferStatus, "Preparing your check…", "loading");
      try {
        const opened = await ctx.startTransfer("sat-math");
        ctx.setStatus(elements.transferStatus, opened === 0 ? "No accessible Math questions are available for this check." : "",
          opened === 0 ? "error" : "");
      } catch (error) {
        ctx.setStatus(elements.transferStatus, `${error.message} Refresh the page and try again.`, "error");
      } finally {
        elements.transferStart.disabled = false;
      }
    }

    // Recommended next's button: the step's drill, Review, mixed set,
    // timed module or Desmos drill.
    async function startRecommended() {
      const step = recommended;
      if (!step) return;
      elements.recommendBtn.disabled = true;
      if (step.kind !== "review") ctx.setStatus(elements.bankStatus, "Preparing your set…", "loading");
      try {
        const opened = await ctx.startStep(step);
        ctx.setStatus(elements.bankStatus, opened === 0 ? "No questions match this step yet." : "", opened === 0 ? "error" : "");
      } catch (error) {
        ctx.setStatus(elements.bankStatus, `${error.message} Refresh the page and try again.`, "error");
      } finally {
        elements.recommendBtn.disabled = false;
      }
    }

    /* ------------------------------------------------------------ launch */

    async function tryLaunch(config, statusNode) {
      try {
        return await ctx.launch(config);
      } catch (error) {
        ctx.setStatus(statusNode, error.message, "error");
        return false;
      }
    }

    function timeLimit(key, count) {
      return elements.timed.checked ? core.paceBudgetSeconds(key, count) : null;
    }

    // The set's kind (History) is the form's mode; the whole-section mix is
    // "mix", never "full", which is the full-length test's.
    async function startSession(event) {
      if (event) event.preventDefault();
      if (!(await ctx.confirmReplace("set"))) return;
      const mode = elements.mode.value;
      const section = ctx.sectionByKey(sectionKey());
      const title = sectionDisplayName(section);
      if (buildsTemplateRun(mode)) {
        // The section's templates load the first time a set needs them.
        if (!ctx.templatesNow(section.key).length) {
          elements.start.disabled = true;
          ctx.setStatus(elements.bankStatus, "Preparing your set…", "loading");
          try {
            await ctx.sectionTemplates(section.key);
          } catch (error) {
            ctx.setStatus(elements.bankStatus, `${error.message} Refresh the page and try again.`, "error");
            return;
          } finally {
            elements.start.disabled = false;
          }
          ctx.setStatus(elements.bankStatus, "");
        }
        const run = ctx.buildRun({
          sectionKey: section.key,
          count: requestedCount(),
          filters: practice.runFilters(mode, formFilters()),
        });
        if (!run.questions.length) {
          ctx.setStatus(elements.bankStatus, "Nothing matches this set. Loosen a filter.", "error");
          return;
        }
        await tryLaunch({
          title,
          sectionKey: section.key,
          kind: mode,
          questions: run.questions,
          runCode: run.code,
          practiceWarnings: practice.runWarnings(run),
          setCode: run.setCode,
          feedback: elements.feedbackMode.value,
          timeLimitSeconds: timeLimit(section.key, run.questions.length),
        }, elements.bankStatus);
        return;
      }
      const pool = matchingBankQuestions();
      if (!pool.length) {
        ctx.setStatus(elements.bankStatus, "No questions match this set. Adjust a filter or choose another mode.", "error");
        return;
      }
      const count = requestedCount();
      // Review modes exist precisely to serve questions again, so history is
      // only avoided when the student asked for new practice.
      const revisiting = mode === "missed" || mode === "flagged";
      // ACT English, Reading, and Science questions share passages: keep
      // matching questions from the same passage contiguous and in passage
      // order whenever a new set draws from a shared-passage pool.
      const passageSets = !revisiting && pool.every((question) => question.passageId);
      const questions = core.buildSession(pool, count, `${Date.now()}-${section.key}`, {
        avoidIds: revisiting ? [] : Progress.recentlyServedIds(progress(), section.key),
        spreadFamilies: !revisiting,
        passageSets,
      });
      // Recorded when a set is built, not when it is answered, so an
      // abandoned set still rotates its questions out.
      if (!revisiting) {
        ctx.update((current) => Progress.serveQuestions(current, section.key, questions.map((question) => question.id)));
      }
      await tryLaunch({
        title: revisiting ? `${title}: ${mode === "missed" ? "missed" : "marked"} questions` : title,
        sectionKey: section.key,
        kind: mode,
        questions,
        feedback: elements.feedbackMode.value,
        timeLimitSeconds: timeLimit(section.key, questions.length),
      }, elements.bankStatus);
    }

    // The Hard math card: ten Hard SAT Math templates, report at the end.
    async function startHardReps() {
      if (!(await ctx.confirmReplace("set"))) return;
      elements.hardRepsBtn.disabled = true;
      ctx.setStatus(elements.hardRepsStatus, "Preparing fresh hard problems…", "loading");
      try {
        await ctx.sectionTemplates("sat-math");
      } catch (error) {
        ctx.setStatus(elements.hardRepsStatus, `${error.message} Refresh the page and try again.`, "error");
        elements.hardRepsBtn.disabled = false;
        return;
      }
      const run = ctx.buildRun({ sectionKey: "sat-math", count: HARD_REPS_DEFAULT_COUNT, filters: { difficulties: ["Hard"] } });
      elements.hardRepsBtn.disabled = false;
      ctx.setStatus(elements.hardRepsStatus, "");
      await tryLaunch({
        title: `${ctx.currentTest() === "PSAT" ? "PSAT" : "SAT"} Math — Hard`,
        sectionKey: "sat-math",
        kind: "hard-reps",
        questions: run.questions,
        runCode: run.code,
        practiceWarnings: practice.runWarnings(run),
        setCode: run.setCode,
        feedback: "end",
        timeLimitSeconds: null,
      }, elements.hardRepsStatus);
    }

    function scrollToForm() {
      scrollToCard(elements.form, elements.count);
    }

    // Sets the practice form to SAT Math, Hard only, so the count, feedback,
    // and timer are the student's to choose.
    async function customizeHardReps() {
      if (!isSatSuite()) return;
      if (sectionKey() !== "sat-math") {
        elements.section.value = "sat-math";
        await changeSection();
      }
      elements.mode.value = "targeted";
      difficultyInputs().forEach((input) => {
        input.checked = input.value === "Hard";
      });
      updateMatches();
      scrollToForm();
      const label = ctx.currentTest() === "PSAT" ? "PSAT" : "SAT";
      ctx.setStatus(elements.hardRepsStatus, `The practice form is set to ${label} Math, Hard only. Choose the count, feedback, and timer there.`, "success");
    }

    /* ------------------------------------------------- tools: Desmos, Hard */

    // The Desmos drill's card among the practice tools (SAT and PSAT), built
    // here so it sits with them; #desmos/sat-math opens it.
    const desmos = (() => {
      const card = node("details", "prep-disclosure desmos-card");
      card.id = "desmosCard";
      card.dataset.testOnly = "SAT PSAT";
      const summary = node("summary");
      const heading = node("h3");
      const title = node("span", null, "Desmos drill");
      title.id = "desmosHeading";
      const summaryNote = node("span", "prep-summary-note", "SAT Math questions where graphing is a real route");
      heading.append(title, " ", summaryNote);
      summary.appendChild(heading);
      const body = node("div", "prep-disclosure-body");
      const text = node("p");
      const button = node("button", "button primary", "Start the Desmos drill");
      button.type = "button";
      const lesson = link("learn.html#sat/general/desmos", "Desmos lesson");
      const actions = node("div", "card-actions");
      actions.append(button, lesson);
      const status = node("div", "status-line");
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      body.append(text, actions, status);
      card.append(summary, body);
      return { card, summaryNote, text, button, actions, status };
    })();

    // Shown among the tools when the routes loaded; without them it hides,
    // unless #desmos/sat-math asked for it, which then says why it cannot run.
    let desmosAsked = false;
    function renderDesmos() {
      const available = Boolean(ctx.desmosRoutes("sat-math"));
      const psat = ctx.currentTest() === "PSAT";
      desmos.card.hidden = !isSatSuite() || (!available && !desmosAsked);
      desmos.actions.firstChild.hidden = !available;
      desmos.summaryNote.textContent = psat
        ? "PSAT / SAT Math questions where graphing in Desmos is a real route"
        : "SAT Math questions where graphing is a real route";
      desmos.text.textContent = available
        ? `${Analytics.ROTATION.desmos.count} ${psat ? "PSAT / SAT" : "SAT"} Math questions, each one where graphing in Desmos is a real route, ` +
          "skills you have started first. Feedback comes after each question, and the explanation shows the route. " +
          "Open desmos.com/calculator yourself, in another window beside the practice."
        : "The Desmos drill is unavailable: its solution routes did not load with this page. Refresh the page to try " +
          "again. The Desmos lesson in Learn still has the method.";
    }

    async function startDesmosDrill() {
      desmos.button.disabled = true;
      ctx.setStatus(desmos.status, "Preparing your Desmos drill…", "loading");
      try {
        const opened = await ctx.startDesmos("sat-math");
        ctx.setStatus(desmos.status, opened === 0 ? "No questions with a Desmos route are available." : "",
          opened === 0 ? "error" : "");
      } catch (error) {
        ctx.setStatus(desmos.status, error.message, "error");
      } finally {
        desmos.button.disabled = false;
      }
    }

    // Hard math reps stay reachable but no longer lead: the plan opens Hard
    // in a skill once it is routine at Medium, so the card sits last among
    // the tools, its button secondary, and says where it fits.
    function demoteHardReps() {
      const card = byId("hardRepsCard");
      if (!card) return;
      const note = card.querySelector(".prep-summary-note");
      if (note) note.textContent = "Extra Hard SAT Math, outside the plan";
      const body = card.querySelector(".prep-disclosure-body > p");
      if (body) {
        body.textContent = "Ten generated Hard-tier SAT Math problems, no timer, with a full report at the end. Your " +
          "plan already mixes Hard into a skill's drills once it is routine at Medium; use these for extra challenge.";
      }
      elements.hardRepsBtn.className = "button secondary";
      const tools = card.parentElement;
      const paper = tools && tools.querySelector(".prep-paper-link");
      if (paper) tools.insertBefore(card, paper);
      if (tools) tools.insertBefore(desmos.card, tools.firstChild);
    }

    /* --------------------------------------------------------- mini test */

    function renderMiniTests() {
      const blueprints = core.MINI_TEST_BLUEPRINTS.filter((blueprint) =>
        blueprint.test === ctx.currentTest() && core.blueprintAvailable(blueprint));
      elements.miniTestOptions.innerHTML = "";
      ctx.setStatus(elements.miniTestStatus, "");
      blueprints.forEach((blueprint, index) => {
        const item = document.createElement("div");
        item.className = "mini-test-item";
        const name = document.createElement("h4");
        name.textContent = blueprint.label;
        const summary = document.createElement("p");
        summary.textContent = blueprint.summary;
        const total = core.blueprintTotal(blueprint);
        const button = document.createElement("button");
        button.type = "button";
        button.className = `button ${index === 0 ? "primary" : "secondary"}`;
        button.textContent = `Start: ${total} questions, ${blueprint.minutes} min`;
        button.setAttribute("aria-label",
          `Start the ${blueprint.label}: ${total} questions in ${blueprint.minutes} minutes`);
        button.addEventListener("click", () => startMiniTest(blueprint, button));
        item.append(name, summary, button);
        elements.miniTestOptions.appendChild(item);
      });
    }

    async function startMiniTest(blueprint, button) {
      if (!(await ctx.confirmReplace("set"))) return;
      button.disabled = true;
      ctx.setStatus(elements.miniTestStatus, `Preparing the ${blueprint.label}…`, "loading");
      let questions;
      let practiceWarnings;
      try {
        if (blueprint.sections.every((entry) => practice.usesTemplates(entry.sectionKey))) {
          ({ questions, practiceWarnings } = await ctx.buildMiniTest(blueprint));
        } else {
          const banks = await Promise.all(blueprint.sections.map((entry) => ctx.loadBank(entry.sectionKey)));
          const bankBySection = Object.fromEntries(
            blueprint.sections.map((entry, index) => [entry.sectionKey, banks[index]]),
          );
          questions = core.buildMiniTest(bankBySection, blueprint, `${Date.now()}-${blueprint.id}`);
        }
      } catch (error) {
        ctx.setStatus(elements.miniTestStatus, `${error.message} Refresh the page and try again.`, "error");
        button.disabled = false;
        return;
      }
      button.disabled = false;
      if (questions.length < core.blueprintTotal(blueprint)) {
        ctx.setStatus(elements.miniTestStatus, "Not enough items are available to build this mini test.", "error");
        return;
      }
      ctx.setStatus(elements.miniTestStatus, "");
      // The test screen allows a calculator (the student's own) on math
      // questions only and offers the reference sheet on SAT Math only,
      // switching at each section.
      await tryLaunch({
        title: blueprint.label,
        sectionKey: blueprint.sections[0].sectionKey,
        kind: "mini",
        questions,
        practiceWarnings,
        feedback: "end",
        timeLimitSeconds: blueprint.minutes * 60,
        tools: {
          calculator: blueprint.sections.some((entry) => mathSection(entry.sectionKey)),
          reference: blueprint.sections.some((entry) => entry.sectionKey === "sat-math"),
        },
      }, elements.miniTestStatus);
    }

    /* ------------------------------------------------------------ retake */

    function resetRetake() {
      retakePending = null;
      elements.retakeBtn.textContent = "Retake";
    }

    // Templates whose version changed since this browser answered the set,
    // so they now build a different question.
    function changedTemplates(parsed, questions, templates) {
      const versions = new Map(templates.map((template) => [template.id, template.version || 1]));
      const used = new Map();
      Progress.attemptsFor(progress(), { sectionKey: parsed.sectionKey })
        .filter((attempt) => attempt.runCode === parsed.code && attempt.templateId)
        .forEach((attempt) => used.set(attempt.templateId, Number(attempt.templateVersion) || 1));
      return questions.filter((question) => used.has(question.templateId) &&
        used.get(question.templateId) !== (versions.get(question.templateId) || 1)).length;
    }

    async function retake(event) {
      event.preventDefault();
      const fallback = practice.usesTemplates(sectionKey()) ? sectionKey() : null;
      let parsed;
      try {
        parsed = practice.parseSetCode(elements.retakeInput.value, fallback);
      } catch (error) {
        resetRetake();
        ctx.setStatus(elements.retakeStatus, error.message, "error");
        return;
      }
      let run;
      let templates;
      try {
        templates = await ctx.sectionTemplates(parsed.sectionKey);
        run = practice.rebuildRun({
          parsed,
          templates,
          registry: ctx.registry(parsed.sectionKey),
          instantiate: window.LiminalFamilyShared.instantiate,
        });
      } catch (error) {
        ctx.setStatus(elements.retakeStatus, `${error.message} Refresh the page and try again.`, "error");
        return;
      }
      if (!run.questions.length) {
        resetRetake();
        ctx.setStatus(elements.retakeStatus, "None of this set's questions can be built any more.", "error");
        return;
      }
      const changed = changedTemplates(parsed, run.questions, templates);
      const warnings = [
        run.missing ? `${run.missing} of its questions can no longer be built` : "",
        changed ? `${changed} of its questions ${changed === 1 ? "has" : "have"} changed since you took it` : "",
      ].filter(Boolean);
      const key = `${parsed.sectionKey}|${parsed.code}`;
      if (warnings.length && retakePending !== key) {
        retakePending = key;
        elements.retakeBtn.textContent = "Retake anyway";
        ctx.setStatus(elements.retakeStatus,
          `${warnings.join(", and ")}, so the questions will not all match the original.`, "error");
        return;
      }
      resetRetake();
      ctx.setStatus(elements.retakeStatus, "");
      if (!(await ctx.confirmReplace("set"))) return;
      const section = ctx.sectionByKey(parsed.sectionKey);
      await tryLaunch({
        title: `${sectionDisplayName(section)}: set ${run.setCode}`,
        sectionKey: parsed.sectionKey,
        kind: "retake",
        questions: run.questions,
        runCode: run.code,
        practiceWarnings: practice.runWarnings(run),
        setCode: run.setCode,
        feedback: elements.feedbackMode.value,
        timeLimitSeconds: null,
      }, elements.retakeStatus);
    }

    /* --------------------------------------------------------- take a test */

    // A module, a section, or the full-length test, from the button's
    // data-test-kind and data-section.
    async function startTest(button) {
      const kind = button.dataset.testKind;
      const request = { kind, test: ctx.currentTest() === "PSAT" ? "PSAT" : "SAT" };
      if (kind !== "full") request.sectionKey = button.dataset.section;
      if (kind === "module") request.module = elements.testModuleKind.value;
      const buttons = elements.testArea.querySelectorAll("[data-test-kind]");
      buttons.forEach((item) => { item.disabled = true; });
      ctx.setStatus(elements.testStatus, "Preparing your test…", "loading");
      try {
        await ctx.startTest(request);
        ctx.setStatus(elements.testStatus, "");
      } catch (error) {
        ctx.setStatus(elements.testStatus, `${error.message} Refresh the page and try again.`, "error");
      } finally {
        buttons.forEach((item) => { item.disabled = false; });
      }
    }

    /* --------------------------------------------------------------- drill */

    function drillLevelInputs() {
      return Array.from(elements.drillForm.querySelectorAll('input[name="drillLevel"]'));
    }

    function drillLevel() {
      if (!core.supportsDifficulty(elements.drillSection.value)) return "";
      const checked = drillLevelInputs().find((input) => input.checked);
      return checked ? checked.value : "";
    }

    function setDrillLevel(value) {
      drillLevelInputs().forEach((input) => { input.checked = input.value === value; });
    }

    // The drill's default level for the chosen skill is the next step's
    // level for it (Analytics.skillLevel): Easy until the skill is routine,
    // Medium toward the gate, then Hard. Sections with unverified labels
    // draw without a level filter.
    function applyDrillLevel() {
      const key = elements.drillSection.value;
      const tiered = core.supportsDifficulty(key);
      drillLevelInputs().forEach((input) => {
        input.disabled = !tiered;
        input.closest("fieldset").hidden = !tiered;
      });
      if (!tiered) {
        setDrillLevel("");
        elements.drillLevelNote.textContent = "";
        return;
      }
      const skill = elements.drillSkill.value;
      const row = key && skill ? guide().row(key, skill) : null;
      if (!row) {
        elements.drillLevelNote.textContent = "";
        return;
      }
      const { level, why } = Analytics.skillLevel(row);
      setDrillLevel(level || "");
      elements.drillLevelNote.textContent = (level
        ? `Set to your next level for this skill. ${ctx.levelWords(row)}`
        : ctx.levelWords(row)) +
        (why === "medium-routine" ? " This drill takes the level you choose; the next step's drill mixes the Hard ones in." : "");
    }

    function drillCount() {
      const value = Math.round(Number(elements.drillCount.value));
      return Math.min(DRILL_MAX, Math.max(1, Number.isFinite(value) && value > 0 ? value : ctx.DRILL_COUNT));
    }

    // The drill's sections follow the SAT | ACT switch, starting at the
    // section last answered in; its skills are grouped by domain.
    function populateDrillSections() {
      const sections = availableSections();
      const current = elements.drillSection.value;
      replaceOptions(elements.drillSection, sections.map((section) => ({ value: section.key, label: section.shortLabel })));
      const recent = guide().recentSection;
      let preferred;
      if (sections.some((section) => section.key === current)) elements.drillSection.value = current;
      else if (sections.some((section) => section.key === recent)) elements.drillSection.value = recent;
      else {
        // A first visit: the plan's section, set to its next skill.
        elements.drillSection.value = planSection(sections).key;
        const step = guide().step([elements.drillSection.value]);
        const skillStep = step && step.kind === "review" ? step.then : step;
        if (skillStep && skillStep.kind === "skill") preferred = skillStep.skill;
      }
      populateDrillSkills(preferred);
    }

    function populateDrillSkills(preferred) {
      const section = ctx.sectionByKey(elements.drillSection.value);
      const current = preferred || elements.drillSkill.value;
      elements.drillSkill.innerHTML = "";
      ((section && section.domains) || []).forEach((domain) => {
        const group = document.createElement("optgroup");
        group.label = domain.name;
        Object.keys(domain.skills).forEach((skill) => {
          const option = document.createElement("option");
          option.value = skill;
          option.textContent = skill;
          group.appendChild(option);
        });
        elements.drillSkill.appendChild(group);
      });
      if ([...elements.drillSkill.options].some((option) => option.value === current)) {
        elements.drillSkill.value = current;
      }
      applyDrillLevel();
      return updateDrillNote();
    }

    // A template drill draws several variants of a design and reports reuse
    // if its finite pool runs short; a bank drill holds matching questions.
    async function updateDrillNote() {
      const key = elements.drillSection.value;
      const skill = elements.drillSkill.value;
      const level = drillLevel();
      const count = drillCount();
      elements.drillNote.className = "match-count";
      if (!key || !skill) {
        elements.drillNote.textContent = "";
        elements.drillStart.disabled = true;
        return;
      }
      let kinds = null;
      let matching = null;
      if (practice.usesTemplates(key)) {
        kinds = ctx.runs.available(countableTemplates(key), { skills: [skill], difficulties: level ? [level] : [] });
      } else {
        let bank = ctx.bankIfLoaded(key);
        // A bank loads only once the view is open.
        if (!bank && !ready) {
          elements.drillNote.textContent = "";
          return;
        }
        if (!bank) {
          try {
            bank = await ctx.loadBank(key);
          } catch (error) {
            ctx.setStatus(elements.drillStatus, `${error.message} Refresh the page and try again.`, "error");
            return;
          }
        }
        if (key !== elements.drillSection.value || skill !== elements.drillSkill.value) return;
        matching = core.filterQuestions(bank, { skills: [skill], difficulties: level ? [level] : [] }).length;
      }
      const levelWord = level ? `${level.toLowerCase()} ` : "";
      if (kinds === 0 || matching === 0) {
        elements.drillNote.textContent = `No ${levelWord}questions for this skill yet. ` +
          (core.supportsDifficulty(key) ? "Choose another level." : "Choose another skill.");
        elements.drillNote.classList.add("is-empty");
        elements.drillStart.disabled = true;
        return;
      }
      elements.drillStart.disabled = false;
      if (kinds !== null) {
        elements.drillNote.textContent = `${count} ${levelWord}question${count === 1 ? "" : "s"} from ${kinds} kind${kinds === 1 ? "" : "s"} ` +
          "of question; varied numbers and contexts are preferred, with reuse reported when needed.";
      } else if (core.isPassageDrillSection(key)) {
        elements.drillNote.textContent = `${matching} matching question${matching === 1 ? "" : "s"} in this bank. ` +
          "Draws complete passage(s) richest in this skill, in passage order.";
      } else {
        elements.drillNote.textContent = `${Math.min(count, matching)} of ${matching} matching ${levelWord}question${matching === 1 ? "" : "s"}.`;
      }
      if (key === "act-science") elements.drillNote.textContent +=
        " Questions stay grouped by passage; a skill drill may use part of a set with its full passage.";
      if (key === "act-writing") elements.drillNote.textContent +=
        " Untimed here; use Build a custom practice set for the 40:00 essay timer.";
    }

    async function startDrill(event) {
      event.preventDefault();
      const request = {
        sectionKey: elements.drillSection.value,
        skill: elements.drillSkill.value,
        difficulty: drillLevel() || null,
        count: drillCount(),
        feedback: elements.drillFeedback.value,
      };
      elements.drillCount.value = String(request.count);
      elements.drillStart.disabled = true;
      ctx.setStatus(elements.drillStatus, "Preparing your drill…", "loading");
      try {
        const opened = await ctx.startDrill(request);
        if (opened === null) {
          ctx.setStatus(elements.drillStatus, "");
          return;
        }
        const passageDrill = core.isPassageDrillSection(request.sectionKey);
        ctx.setStatus(elements.drillStatus, opened
          ? (!passageDrill && opened < request.count ? `Only ${opened} questions matched, so the drill has ${opened}.` : "")
          : "No questions match this drill. " +
            (core.supportsDifficulty(request.sectionKey) ? "Choose another level." : "Choose another skill."), opened ? "" : "error");
      } catch (error) {
        ctx.setStatus(elements.drillStatus, `${error.message} Refresh the page and try again.`, "error");
      } finally {
        elements.drillStart.disabled = false;
      }
    }

    /* ---------------------------------------------------- resume banners */

    // One row for the unfinished test and one for the unfinished set; each
    // lives in its own slot, so both can be waiting at once.
    function renderResumeBanner() {
      ["test", "set"].forEach((slot) => {
        const row = elements.resume[slot];
        let saved = ctx.activeSession.load(slot);
        if (saved && !ctx.activeSession.valid(saved)) {
          ctx.activeSession.clear(slot);
          ctx.setStatus(elements.sessionStatus,
            `An unfinished ${slot} could not be restored, so it was removed.`, "error");
          saved = null;
        }
        row.banner.classList.toggle("hidden", !saved);
        if (saved) row.text.textContent = ctx.describeSaved(saved);
      });
    }

    async function resumeSaved(slot) {
      const button = elements.resume[slot].resume;
      button.disabled = true;
      const problem = await ctx.resume(slot);
      button.disabled = false;
      if (problem) {
        ctx.setStatus(elements.sessionStatus, problem, "error");
        renderResumeBanner();
      }
    }

    async function discardSaved(slot) {
      const discarded = await ctx.confirmDiscard(slot);
      if (!discarded) return;
      ctx.setStatus(elements.sessionStatus, slot === "test"
        ? "The unfinished test was discarded. Modules you finished stay in your progress, with the questions you saw in one you had not."
        : "The unfinished set was discarded. The questions you saw are recorded in your progress.", "success");
      renderResumeBanner();
    }

    /* ---------------------------------------------------------- start here */

    // Which tests' cards the student hid, per viewer. Storage can be
    // blocked or hold anything, so every read and write is guarded.
    function hiddenStarts() {
      try {
        const value = JSON.parse(window.localStorage.getItem(START_HIDDEN_KEY) || "{}");
        return value && typeof value === "object" ? value : {};
      } catch (error) {
        return {};
      }
    }

    function hideStart() {
      try {
        const value = hiddenStarts();
        value[ctx.currentTest()] = true;
        window.localStorage.setItem(START_HIDDEN_KEY, JSON.stringify(value));
      } catch (error) {
        // Hidden for this visit only.
      }
      startHiddenNow[ctx.currentTest()] = true;
      renderStartHere();
    }

    const startHiddenNow = {};
    // Tests whose guide this visit has opened once.
    const startOpened = {};

    function node(tag, className, text) {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (text !== undefined) element.textContent = text;
      return element;
    }

    function link(href, text, external) {
      const anchor = node("a", null, text);
      anchor.href = href;
      if (external) {
        anchor.target = "_blank";
        anchor.rel = "noopener";
      }
      return anchor;
    }

    function startItem(done, title, body, extra) {
      const item = node("li", `start-step${done ? " is-done" : ""}`);
      const text = node("div", "start-text");
      const heading = node("strong", null, title);
      if (done) heading.appendChild(node("span", "start-done", " Done"));
      text.appendChild(heading);
      const paragraph = node("p", "muted");
      paragraph.append(...body);
      text.appendChild(paragraph);
      item.appendChild(text);
      if (extra) item.appendChild(extra);
      return item;
    }

    function dayText(ms) {
      return new Date(ms).toLocaleDateString(undefined, { month: "short", day: "numeric" });
    }

    function runButton(label, primary, run) {
      const button = node("button", `button ${primary ? "primary" : "secondary"}`, label);
      button.type = "button";
      button.addEventListener("click", async () => {
        button.disabled = true;
        ctx.setStatus(elements.startHereStatus, "Preparing…", "loading");
        try {
          const opened = await run(button);
          ctx.setStatus(elements.startHereStatus, opened === 0 ? "No questions match this step yet." : "",
            opened === 0 ? "error" : "");
        } catch (error) {
          ctx.setStatus(elements.startHereStatus, `${error.message} Refresh the page and try again.`, "error");
        } finally {
          button.disabled = false;
        }
      });
      return button;
    }

    // "Start here" for a student who has not begun this test: a baseline
    // from an official test, the diagnostic (SAT) or a mini test (ACT, which
    // has none), then the next step. Shown while this test's record is empty
    // or a SAT section has no diagnostic, until the student hides it.
    function renderStartHere() {
      const test = ctx.currentTest();
      const current = guide();
      const record = progress();
      const answered = Progress.attemptsFor(record, { test }).length > 0;
      const diagnosable = current.sections.filter((section) => practice.usesTemplates(section.key));
      const missing = diagnosable.filter((section) => !current.placements[section.key]);
      const hidden = hiddenStarts()[test] === true || startHiddenNow[test] === true;
      const show = !hidden && (!answered || missing.length > 0);
      elements.startHere.classList.toggle("hidden", !show);
      if (!show) return;

      // A first visit opens the guide once; after that it stays as the
      // student leaves it.
      if (!answered && !startOpened[test]) {
        startOpened[test] = true;
        elements.startHere.open = true;
      }
      const steps = [];
      if (isSatSuite(test)) {
        const psat = test === "PSAT";
        elements.startHereLede.textContent = psat
          ? "Three steps to a PSAT/NMSQT or PSAT 10 plan. Liminal reports accuracy and suggests what to study next; it never estimates a 320–1520 score or NMSC Selection Index."
          : "Three steps to a plan. Liminal reports accuracy and suggests what to study next; it never estimates a score.";
        const scores = Progress.officialScoresFor(record, test);
        const last = scores[scores.length - 1];
        steps.push(startItem(Boolean(last), psat ? "Get a baseline PSAT score" : "Get a baseline score", psat
          ? [
            "Take a full-length official PSAT/NMSQT or PSAT 10 practice test in ", link(BLUEBOOK, "Bluebook", true),
            ", then record the 320–1520 score under ", link("#progress/scores", "Progress, Official scores"),
            " (or read the ", link("learn.html#sat/general/psat-nmsqt-and-psat-10", "PSAT/NMSQT & PSAT 10 guide"), ").",
            last ? ` Recorded: ${last.label || "an official PSAT"} on ${last.date}.` : "",
          ]
          : [
            "Take a full-length official practice test in ", link(BLUEBOOK, "Bluebook", true),
            ", then record the score under ", link("#progress/scores", "Progress, Official scores"), ".",
            last ? ` Recorded: ${last.label || "an official test"} on ${last.date}.` : "",
          ]));
        const buttons = node("div", "start-actions");
        // SAT Math first, then Reading and Writing.
        diagnosable.slice().sort((left, right) => Number(right.key === "sat-math") - Number(left.key === "sat-math")).forEach((section) => {
          const taken = Boolean(current.placements[section.key]);
          buttons.appendChild(runButton(`${taken ? "Retake the" : "Take the"} ${section.shortLabel} diagnostic`, !taken,
            () => ctx.startDiagnostic(section.key)));
        });
        const firstTaken = buttons.querySelector(".button.primary");
        buttons.querySelectorAll(".button.primary").forEach((button) => {
          if (button !== firstTaken) button.className = "button secondary";
        });
        const takenText = diagnosable.filter((section) => current.placements[section.key]).map((section) => {
          const placement = current.placements[section.key];
          return ` ${section.shortLabel}: taken ${dayText(placement.finishedAt)}` +
            (placement.stage ? `, the ${section.shortLabel} plan starts at stage ${placement.stage}.` : ".");
        }).join("");
        steps.push(startItem(!missing.length, "Take the Liminal diagnostic", [
          `${Analytics.DIAGNOSTIC.count} Medium and Hard questions per section, no timer. It places you by domain; ` +
          "at two questions a skill at most, it cannot grade skills.", takenText,
        ], buttons));
      } else {
        elements.startHereLede.textContent = "ACT questions here come from fixed banks whose difficulty labels are " +
          "not verified, so ACT practice reports accuracy only, never a score.";
        const scores = Progress.officialScoresFor(record, "ACT");
        const last = scores[scores.length - 1];
        steps.push(startItem(Boolean(last), "Get a baseline score", [
          "Take a full-length official ACT practice test from ACT, timed, then record your 1–36 scores under ",
          link("#progress/scores", "Progress, Official scores"), ". Liminal does not estimate ACT scores.",
          last ? ` Recorded: ${last.label || "an official ACT"} on ${last.date}.` : "",
        ]));
        const blueprint = core.MINI_TEST_BLUEPRINTS.find((entry) => entry.test === "ACT" && core.blueprintAvailable(entry));
        steps.push(startItem(answered, "Take a practice baseline", [
          "A timed mini test samples the core sections and reports accuracy by section and domain.",
        ], blueprint ? runButton(`Start the ${blueprint.label}`, !answered, (button) => startMiniTest(blueprint, button)) : null));
      }
      const planned = current.sections.some((section) => Analytics.PLANS[section.key]);
      const step = answered || current.dueCount || planned ? current.step() : null;
      const words = ctx.stepWords(step);
      let actions = null;
      if (step) {
        actions = node("div", "start-actions");
        if (words.learnHref) {
          const lesson = link(words.learnHref, "Read the lesson");
          lesson.className = "button secondary";
          actions.appendChild(lesson);
        }
        actions.appendChild(runButton(step.kind === "skill" ? "Start next step" : words.button, answered,
          () => ctx.startStep(step)));
      }
      steps.push(startItem(false, "Follow your next step", words
        ? [node("strong", null, words.title), `${words.section ? ` (${words.section})` : ""}. ${words.reason}` +
          (answered ? "" : " After the diagnostic, this step may move later in the plan.")]
        : ["Once you have answers, it appears here, under Recommended next below, and on Progress."],
      actions));
      elements.startHereSteps.replaceChildren(...steps);
    }

    /* --------------------------------------------------------- deep link */

    function scrollToCard(card, focus) {
      // Custom setup stays folded until requested. Reveal its ancestors before
      // measuring the scroll target or moving keyboard focus into the form.
      for (let parent = card.parentElement; parent; parent = parent.parentElement) {
        if (parent.tagName === "DETAILS") parent.open = true;
      }
      const reduceMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      card.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (focus) focus.focus({ preventScroll: true });
    }

    // #desmos/<sectionKey>: the Desmos drill's card, open, or why it is
    // unavailable.
    function showDesmos(sectionKey) {
      if (sectionKey && sectionKey !== "sat-math") {
        ctx.setStatus(desmos.status, "The Desmos drill is for SAT Math.", "error");
      }
      if (!isSatSuite()) ctx.site.setTest("SAT");
      desmosAsked = true;
      renderDesmos();
      desmos.card.open = true;
      scrollToCard(desmos.card, ctx.desmosRoutes("sat-math") ? desmos.button : null);
    }

    // index.html#practice/<sectionKey>/<skillSlug> (Learn's "Practice this
    // skill"): the drill set to that skill, ready to start.
    async function applyDeepLink(params) {
      const [key, skillSlug] = params;
      const section = ctx.sectionByKey(key);
      if (!section || section.test === undefined) return;
      const keepPsat = section.test === "SAT" && ctx.currentTest() === "PSAT";
      if (!keepPsat && ctx.currentTest() !== section.test) ctx.site.setTest(section.test);
      if (!core.sectionAvailable(section)) {
        ctx.setStatus(elements.drillStatus, section.practiceNote || "This section is temporarily unavailable.", "error");
        scrollToCard(elements.drillForm);
        return;
      }
      const found = practice.findSkill(section, skillSlug);
      if (!found) {
        ctx.setStatus(elements.drillStatus, "That skill link did not match a skill in this section.", "error");
        scrollToCard(elements.drillForm);
        return;
      }
      elements.drillSection.value = section.key;
      await populateDrillSkills(found.skill);
      if (elements.drillStart.disabled) {
        setDrillLevel("");
        await updateDrillNote();
      }
      const level = drillLevel();
      ctx.setStatus(elements.drillStatus, `The drill is set to ${found.skill}` +
        (core.supportsDifficulty(key)
          ? (level ? ` at ${level}, your next level for it` : ", every level") + ". Change the level if you like, and start."
          : ". Difficulty labels here are unverified; start when ready."),
      "success");
      scrollToCard(elements.drillForm, elements.drillStart);
    }

    /* ------------------------------------------------------------ wiring */

    elements.form.addEventListener("submit", startSession);
    elements.section.addEventListener("change", changeSection);
    elements.mode.addEventListener("change", changeMode);
    elements.domain.addEventListener("change", () => {
      populateSkills();
      updateMatches();
    });
    elements.skill.addEventListener("change", updateMatches);
    elements.search.addEventListener("input", updateMatches);
    difficultyInputs().forEach((input) => input.addEventListener("change", updateMatches));
    elements.count.addEventListener("input", () => {
      const value = Math.round(Number(elements.count.value));
      if (Number.isFinite(value) && value > 0) setActiveDesiredCount(value);
      renderCountPicks(Number(elements.count.max) || 1);
      updateTimedNote();
    });
    // A typed count above what matches settles to the most available, so
    // the form never refuses to start.
    elements.count.addEventListener("change", () => {
      elements.count.value = String(requestedCount());
      renderCountPicks(Number(elements.count.max) || 1);
      updateTimedNote();
    });
    ["test", "set"].forEach((slot) => {
      elements.resume[slot].resume.addEventListener("click", () => resumeSaved(slot));
      elements.resume[slot].discard.addEventListener("click", () => discardSaved(slot));
    });
    elements.recommendBtn.addEventListener("click", startRecommended);
    elements.transferStart.addEventListener("click", startTransfer);
    elements.startHereHide.addEventListener("click", hideStart);
    elements.hardRepsBtn.addEventListener("click", startHardReps);
    desmos.button.addEventListener("click", startDesmosDrill);
    elements.hardRepsCustomize.addEventListener("click", customizeHardReps);
    elements.retakeForm.addEventListener("submit", retake);
    elements.retakeInput.addEventListener("input", resetRetake);
    elements.testArea.querySelectorAll("[data-test-kind]").forEach((button) => {
      button.addEventListener("click", () => startTest(button));
    });
    elements.drillForm.addEventListener("submit", startDrill);
    elements.drillSection.addEventListener("change", () => {
      ctx.setStatus(elements.drillStatus, "");
      populateDrillSkills();
    });
    elements.drillSkill.addEventListener("change", () => {
      applyDrillLevel();
      updateDrillNote();
    });
    elements.drillCount.addEventListener("input", updateDrillNote);
    elements.drillCount.addEventListener("change", () => {
      elements.drillCount.value = String(drillCount());
      updateDrillNote();
    });
    drillLevelInputs().forEach((input) => input.addEventListener("change", updateDrillNote));

    // The builder's section loads now when the view is on screen, else
    // when it next opens.
    function onTestChange(current) {
      guideCache = null;
      populateSections();
      populateDrillSections();
      renderSetupCopy();
      renderTransfer();
      renderMiniTests();
      renderStartHere();
      renderDesmos();
      ctx.setStatus(desmos.status, "");
      ctx.setStatus(elements.hardRepsStatus, "");
      ctx.setStatus(elements.retakeStatus, "");
      ctx.setStatus(elements.testStatus, "");
      ctx.setStatus(elements.drillStatus, "");
      ctx.setStatus(elements.startHereStatus, "");
      if (current && ready) changeSection();
      else stale = true;
    }

    demoteHardReps();
    populateSections();
    populateDrillSections();
    renderSetupCopy();
    renderTransfer();
    renderMiniTests();
    renderResumeBanner();
    renderStartHere();
    renderDesmos();

    return {
      name: "setup",
      hash: "practice",
      element: elements.view,
      open(options, params) {
        ctx.showView("setup", options);
        ready = true;
        if (stale) {
          changeSection();
          updateDrillNote();
        }
        if (params && params[0] === "desmos") showDesmos(params[1]);
        else if (params && params.length >= 2) applyDeepLink(params);
      },
      onTestChange,
      onProgressChange() {
        guideCache = null;
        renderStartHere();
        renderTransfer();
        applyDrillLevel();
        updateDrillNote();
        if (!ready) return;
        updateMatches();
        updateRecommendation();
      },
      onSessionChange(problem) {
        renderResumeBanner();
        if (problem) ctx.setStatus(elements.sessionStatus, problem, "error");
      },
    };
  }

  window.LiminalViews = window.LiminalViews || {};
  window.LiminalViews.practice = create;
})();
