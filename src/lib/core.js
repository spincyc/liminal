(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(node ? require("../../content/catalog.json") : root.PRACTICE_CATALOG);
  if (node) module.exports = api;
  else root.PracticeCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (catalog) {
  "use strict";

  const DIFFICULTY_ORDER = ["Easy", "Medium", "Hard"];

  // Only current SAT template sections support editorial difficulty labels.
  // These are practice judgments, not empirically calibrated exam difficulty;
  // fixed ACT bank tiers must not guide selection or appear in feedback.
  function supportsDifficulty(sectionOrKey) {
    const key = sectionOrKey && typeof sectionOrKey === "object"
      ? sectionOrKey.key || sectionOrKey.sectionKey : sectionOrKey;
    return key === "sat-math" || key === "sat-reading-writing";
  }

  // Availability controls new practice only. Archived answers, question ids,
  // and blueprint metadata remain readable when a section is withdrawn.
  function sectionAvailable(sectionOrKey) {
    const section = sectionOrKey && typeof sectionOrKey === "object" ? sectionOrKey
      : ((catalog && catalog.sections) || []).find((entry) => entry.key === sectionOrKey);
    return !section || section.practiceAvailable !== false;
  }

  // A reopened section can retain older questions for history without serving
  // them again. Read the id as well as sectionKey so a saved snapshot cannot
  // bypass its archive boundary by carrying a different section label.
  function questionAvailable(questionOrId, sectionKey) {
    const question = questionOrId && typeof questionOrId === "object" ? questionOrId : null;
    const id = question ? question.id || question.questionId : questionOrId;
    const sections = (catalog && catalog.sections) || [];
    const named = sections.find((entry) => entry.key ===
      (typeof sectionKey === "string" ? sectionKey : question && question.sectionKey));
    const identified = typeof id === "string" && sections.find((entry) =>
      id.startsWith(`${entry.key}-`) || id.startsWith(`${entry.key}:`));
    if (named && identified && named.key !== identified.key) return false;
    const section = identified || named;
    if (!sectionAvailable(section)) return false;
    if (!section || !Number.isInteger(section.activeQuestionIdMin)) return true;
    const match = typeof id === "string" && id.match(new RegExp(`^${section.key}-(\\d{4})$`));
    return Boolean(match && Number(match[1]) >= section.activeQuestionIdMin);
  }

  function blueprintAvailable(blueprint) {
    return Boolean(blueprint) && blueprint.sections.every((entry) => sectionAvailable(entry.sectionKey));
  }

  function requireAvailable(keys) {
    const key = keys.find((entry) => !sectionAvailable(entry));
    if (!key) return;
    const section = ((catalog && catalog.sections) || []).find((entry) => entry.key === key);
    throw new RangeError(`${section.shortLabel || key} practice is unavailable. ${section.practiceNote || ""}`.trim());
  }

  // Mini tests mirror each test's real section weighting inside 20 questions.
  // Minute budgets come from official per-question pacing, rounded up:
  // SAT 71s reading/writing and 95s math; ACT 42s English, 67s math and
  // reading, 60s science. These are practice benchmarks, not scaled scores.
  const MINI_TEST_DIFFICULTY_MIX = [
    { difficulty: "Easy", weight: 0.3 },
    { difficulty: "Medium", weight: 0.45 },
    { difficulty: "Hard", weight: 0.25 },
  ];

  // PSAT/NMSQT & PSAT 10 practice mini tests weight slightly heavier toward
  // Easy and Medium and moderate the Hard share relative to the SAT.
  const PSAT_MINI_TEST_DIFFICULTY_MIX = [
    { difficulty: "Easy", weight: 0.35 },
    { difficulty: "Medium", weight: 0.5 },
    { difficulty: "Hard", weight: 0.15 },
  ];

  // Printed booklets need a label, a time box, and directions for every
  // section, so both the mini and full blueprints draw from one source.
  const SECTION_LABELS = {
    "sat-reading-writing": "Reading and Writing",
    "sat-math": "Math",
    "act-english": "English",
    "act-mathematics": "Mathematics",
    "act-reading": "Reading",
    "act-science": "Science",
  };

  const SECTION_DIRECTIONS = {
    "sat-reading-writing":
      "Each question refers to the passage or passages that precede it. " +
      "Choose the best answer to each question.",
    "sat-math":
      "A calculator is permitted throughout. Unless stated otherwise, all " +
      "figures lie in a plane and all numbers used are real numbers.",
    "act-english":
      "Choose the alternative that best expresses the idea, makes the " +
      "statement acceptable in standard written English, or is worded most " +
      "consistently with the style and tone of the passage.",
    "act-mathematics":
      "Solve each problem and choose the correct answer. A calculator is " +
      "permitted. Illustrative figures are not necessarily drawn to scale.",
    "act-reading":
      "Each question refers to the passage that precedes it. Choose the best " +
      "answer on the basis of what is stated or implied.",
    "act-science":
      "Each set of data is followed by questions. Refer to the data as often " +
      "as necessary. A calculator is not permitted on this section.",
  };

  // Real-test seconds per question from official section timing: SAT Reading
  // and Writing 32 min / 27, SAT Math 35 min / 22; ACT English 35 / 50,
  // Mathematics 50 / 45, Reading 40 / 36, Science 40 / 40, Writing 40 / 1.
  const SECONDS_PER_QUESTION = {
    "sat-reading-writing": (32 * 60) / 27,
    "sat-math": (35 * 60) / 22,
    "act-english": (35 * 60) / 50,
    "act-mathematics": (50 * 60) / 45,
    "act-reading": (40 * 60) / 36,
    "act-science": (40 * 60) / 40,
    "act-writing": 40 * 60,
  };

  // Sections whose skill drills draw coherent whole passages richest in the
  // target skill rather than isolated items from unrelated passages.
  const PASSAGE_DRILL_SECTIONS = ["act-english", "act-reading"];

  function isPassageDrillSection(sectionKey) {
    return PASSAGE_DRILL_SECTIONS.includes(sectionKey);
  }

  // Time budget, in whole seconds, for `count` questions at real-test pace, or
  // null for a section the real test does not pace per question.
  function paceBudgetSeconds(sectionKey, count) {
    const perQuestion = SECONDS_PER_QUESTION[sectionKey];
    return perQuestion && count > 0 ? Math.round(perQuestion * count) : null;
  }

  // The same budget for a list that may mix sections (a mini test): each
  // question at its own section's pace. Null when any question's section is
  // not paced per question.
  function paceBudgetForQuestions(questions, fallbackSectionKey) {
    const list = questions || [];
    if (!list.length) return null;
    let total = 0;
    for (const question of list) {
      const perQuestion = SECONDS_PER_QUESTION[(question && question.sectionKey) || fallbackSectionKey];
      if (!perQuestion) return null;
      total += perQuestion;
    }
    return Math.round(total);
  }

  function section(sectionKey, count, minutes, label) {
    return {
      sectionKey,
      count,
      minutes,
      label: label || SECTION_LABELS[sectionKey] || sectionKey,
      directions: SECTION_DIRECTIONS[sectionKey] || "",
    };
  }

  const MINI_TEST_BLUEPRINTS = [
    {
      id: "sat",
      test: "SAT",
      label: "SAT mini test",
      minutes: 28,
      summary:
        "Eleven Reading and Writing items and nine Math items, weighted like " +
        "the digital SAT's 54/44 split.",
      sections: [
        section("sat-reading-writing", 11, 13),
        section("sat-math", 9, 15),
      ],
    },
    {
      id: "psat-mini",
      test: "PSAT",
      label: "PSAT/NMSQT & PSAT 10 mini test",
      minutes: 28,
      difficultyMix: PSAT_MINI_TEST_DIFFICULTY_MIX,
      summary:
        "Eleven Reading and Writing items and nine Math items, weighted like " +
        "the digital PSAT/NMSQT and PSAT 10's 54/44 split with a moderated PSAT difficulty mix.",
      sections: [
        section("sat-reading-writing", 11, 13),
        section("sat-math", 9, 15),
      ],
    },
    {
      id: "act",
      test: "ACT",
      label: "ACT mini test",
      minutes: 20,
      summary:
        "Eight English, seven Mathematics, and five Reading items, allocated " +
        "roughly in proportion to the enhanced ACT's section lengths.",
      sections: [
        section("act-english", 8, 6),
        section("act-mathematics", 7, 8),
        section("act-reading", 5, 6),
      ],
    },
    {
      id: "act-science",
      test: "ACT",
      label: "ACT mini test with Science",
      minutes: 20,
      summary:
        "Six English, five Mathematics, four Reading, and five Science items. " +
        "Science is optional on the ACT and sits outside the Composite.",
      sections: [
        section("act-english", 6, 4),
        section("act-mathematics", 5, 6),
        section("act-reading", 4, 5),
        section("act-science", 5, 5),
      ],
    },
  ];

  // Full-length forms mirror the official section counts and time limits:
  // digital SAT 54 Reading and Writing across two 32-minute modules plus 44
  // Math across two 35-minute modules; enhanced ACT 50 English, 45
  // Mathematics, and 36 Reading, with the optional 40-item Science section
  // sitting outside the Composite.
  const FULL_TEST_BLUEPRINTS = [
    {
      id: "sat-full",
      test: "SAT",
      label: "SAT full-length practice test",
      minutes: 134,
      breakAfter: 1,
      summary:
        "Ninety-eight questions in four modules, matching the digital SAT's " +
        "54 Reading and Writing and 44 Math structure.",
      sections: [
        section("sat-reading-writing", 27, 32, "Reading and Writing — Module 1"),
        section("sat-reading-writing", 27, 32, "Reading and Writing — Module 2"),
        section("sat-math", 22, 35, "Math — Module 1"),
        section("sat-math", 22, 35, "Math — Module 2"),
      ],
    },
    {
      id: "psat-full",
      test: "PSAT",
      label: "PSAT/NMSQT & PSAT 10 full-length practice test",
      minutes: 134,
      breakAfter: 1,
      difficultyMix: PSAT_MINI_TEST_DIFFICULTY_MIX,
      summary:
        "Ninety-eight questions in four modules (2 hours 14 minutes), matching the " +
        "digital PSAT/NMSQT and PSAT 10's 54 Reading and Writing and 44 Math structure.",
      sections: [
        section("sat-reading-writing", 27, 32, "Reading and Writing — Module 1"),
        section("sat-reading-writing", 27, 32, "Reading and Writing — Module 2"),
        section("sat-math", 22, 35, "Math — Module 1"),
        section("sat-math", 22, 35, "Math — Module 2"),
      ],
    },
    {
      id: "act-full",
      test: "ACT",
      label: "ACT full-length practice test",
      minutes: 125,
      breakAfter: 1,
      summary:
        "One hundred thirty-one questions across English, Mathematics, and " +
        "Reading, matching the enhanced ACT's Composite sections.",
      sections: [
        section("act-english", 50, 35),
        section("act-mathematics", 45, 50),
        section("act-reading", 36, 40),
      ],
    },
    {
      id: "act-full-science",
      test: "ACT",
      label: "ACT full-length practice test with Science",
      minutes: 165,
      breakAfter: 1,
      summary:
        "The three Composite sections plus the optional 40-question Science " +
        "section, which is reported separately.",
      sections: [
        section("act-english", 50, 35),
        section("act-mathematics", 45, 50),
        section("act-reading", 36, 40),
        section("act-science", 40, 40),
      ],
    },
  ];

  const ALL_BLUEPRINTS = MINI_TEST_BLUEPRINTS.concat(FULL_TEST_BLUEPRINTS);

  function blueprintById(id) {
    return ALL_BLUEPRINTS.find((blueprint) => blueprint.id === id) || null;
  }

  function blueprintTotal(blueprint) {
    return blueprint.sections.reduce((total, entry) => total + entry.count, 0);
  }

  // Largest-remainder allocation so weighted counts always sum to the total.
  function allocateByWeight(total, weights) {
    const raw = weights.map((weight) => weight * total);
    const counts = raw.map((value) => Math.floor(value));
    let remaining = total - counts.reduce((sum, value) => sum + value, 0);
    const order = raw
      .map((value, index) => ({ index, remainder: value - Math.floor(value) }))
      .sort((left, right) => right.remainder - left.remainder);
    let cursor = 0;
    while (remaining > 0 && order.length) {
      counts[order[cursor % order.length].index] += 1;
      cursor += 1;
      remaining -= 1;
    }
    return counts;
  }

  // Passages in a seeded order, each with its
  // questions in passage order, until `count` is filled; the last passage
  // gives only as many of its first questions as are needed. A set of 36
  // Reading questions then reads four passages, as the real test does,
  // instead of thirty.
  function drawPassageSets(questions, count, seed, options) {
    requireAvailable(questions.map((question) => question.sectionKey));
    const settings = options || {};
    const avoid = new Set(settings.avoidIds || []);
    const byPassage = new Map();
    questions.filter(questionAvailable).forEach((question) => {
      if (!byPassage.has(question.passageId)) byPassage.set(question.passageId, []);
      byPassage.get(question.passageId).push(question);
    });
    const groups = deterministicShuffle([...byPassage.keys()], `${seed}-passages`)
      .map((id) => byPassage.get(id).slice().sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
    // One previously served question moves its whole passage behind fresh
    // passages; splitting fresh/old questions would repeat the same context.
    const order = groups.filter((items) => !items.some((question) => avoid.has(question.id)))
      .concat(groups.filter((items) => items.some((question) => avoid.has(question.id))));
    // Keep the seeded/recency order even when the last set must be shortened.
    // Exact whole-set matching can exclude entire passage types whose sizes
    // cannot add up to a common practice count (such as six-item sets at 20).
    // Full Science forms use drawScienceForm's separate complete-set blueprint.
    const chosen = [];
    for (const items of order) {
      if (chosen.length >= count) break;
      chosen.push(...items.slice(0, count - chosen.length));
    }
    return chosen;
  }

  // Selects complete passage(s) from a shared-passage bank richest in items
  // matching `filters` (such as one ACT English or Reading skill), keeping each
  // passage's questions contiguous and in passage order. Fresh passages come
  // before recently served ones; ties follow a seeded order. Returns [] when
  // nothing in the bank matches `filters`.
  function drawPassageDrill(questions, filters, count, seed, options) {
    requireAvailable(questions.map((question) => question.sectionKey));
    const available = questions.filter(questionAvailable);
    const settings = options || {};
    const target = Math.max(1, Number(count) || 10);
    const matching = filterQuestions(available, filters || {});
    if (!matching.length) return [];
    if (!sharesPassages(available)) return buildSession(matching, target, seed, settings);

    const avoid = new Set(settings.avoidIds || []);
    const matchedIds = new Set(matching.map((question) => question.id));
    const byPassage = new Map();
    available.forEach((question) => {
      if (!byPassage.has(question.passageId)) byPassage.set(question.passageId, []);
      byPassage.get(question.passageId).push(question);
    });
    const order = new Map(deterministicShuffle([...byPassage.keys()], `${seed}-passages`)
      .map((id, index) => [id, index]));
    const candidates = [...byPassage.entries()]
      .map(([id, list]) => {
        const items = list.slice().sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
        return {
          id,
          items,
          hits: items.filter((question) => matchedIds.has(question.id)).length,
          recent: items.some((question) => avoid.has(question.id)),
          tie: order.get(id),
        };
      })
      .filter((group) => group.hits > 0)
      .sort((left, right) => Number(left.recent) - Number(right.recent) ||
        right.hits - left.hits || left.tie - right.tie);

    const chosen = [];
    for (const group of candidates) {
      if (!chosen.length) {
        chosen.push(...group.items);
        continue;
      }
      if (chosen.length >= target) break;
      if (Math.abs((chosen.length + group.items.length) - target) <= Math.abs(target - chosen.length)) {
        chosen.push(...group.items);
      } else {
        break;
      }
    }
    return chosen;
  }

  const sharesPassages = (questions) => questions.length > 0 && questions.every((question) => question.passageId);

  // Review may collect isolated Science questions in due-date order. Keep
  // their shared context together without adding questions the user did not
  // request. Other sections retain their original order.
  function groupScienceQuestions(questions) {
    const groups = new Map();
    const ordered = [];
    questions.forEach((question) => {
      if (question.sectionKey !== "act-science" || !question.passageId) {
        ordered.push([question]);
        return;
      }
      if (!groups.has(question.passageId)) {
        const group = [];
        groups.set(question.passageId, group);
        ordered.push(group);
      }
      groups.get(question.passageId).push(question);
    });
    groups.forEach((items) => items.sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
    return ordered.flat();
  }

  // The Science practice form has seven complete sets. All forty questions
  // count toward practice accuracy; this does not simulate hidden pretest items.
  function drawScienceForm(questions, count, seed) {
    const mix = count === 5
      ? [["data-representation", 1, 5]]
      : [["data-representation", 2, 5], ["research-summaries", 4, 6], ["conflicting-viewpoints", 1, 6]];
    const sets = new Map();
    questions.forEach((question) => {
      if (!sets.has(question.passageId)) sets.set(question.passageId, []);
      sets.get(question.passageId).push(question);
    });
    const chosen = [];
    for (const [type, needed, size] of mix) {
      const pool = [...sets.values()].filter((items) => items.length === size &&
        items.every((question) => question.passageId && question.stimulus && question.stimulus.type === type));
      chosen.push(...deterministicShuffle(pool, `${seed}-${type}`).slice(0, needed));
    }
    return deterministicShuffle(chosen, `${seed}-sets`).flatMap((items) =>
      items.slice().sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0));
  }

  // Draws `count` scoreable items from one section. SAT's editorial tiers
  // set its mix, backfilled when a tier is short; unverified ACT labels do
  // not affect selection. Shared passages stay together (drawPassageSets).
  function drawSectionItems(bank, count, seed, excludeIds, difficultyMix) {
    requireAvailable(bank.map((question) => question.sectionKey));
    const blocked = excludeIds || new Set();
    const science = bank.some((question) => question.sectionKey === "act-science");
    const blockedPassages = new Set(science ? bank.filter((question) => blocked.has(question.id))
      .map((question) => question.passageId).filter(Boolean) : []);
    const scoreable = bank.filter(
      (question) => questionAvailable(question) && question.responseType !== "essay" &&
        !blocked.has(question.id) && !blockedPassages.has(question.passageId),
    );
    if (science && (count === 5 || count === 40)) return drawScienceForm(scoreable, count, seed);
    if (sharesPassages(scoreable)) return drawPassageSets(scoreable, count, seed);
    if (!scoreable.every((question) => supportsDifficulty(question.sectionKey))) {
      return spreadByFamily(deterministicShuffle(scoreable, `${seed}-order`), count);
    }
    const mix = Array.isArray(difficultyMix) && difficultyMix.length ? difficultyMix : MINI_TEST_DIFFICULTY_MIX;
    const targets = allocateByWeight(
      count,
      mix.map((entry) => entry.weight),
    );
    const chosen = [];
    const used = new Set();
    mix.forEach((entry, index) => {
      const pool = deterministicShuffle(
        scoreable.filter((question) => question.difficulty === entry.difficulty),
        `${seed}-${entry.difficulty}`,
      );
      pool.slice(0, targets[index]).forEach((question) => {
        chosen.push(question);
        used.add(question.id);
      });
    });
    if (chosen.length < count) {
      deterministicShuffle(scoreable, `${seed}-backfill`)
        .filter((question) => !used.has(question.id))
        .slice(0, count - chosen.length)
        .forEach((question) => {
          chosen.push(question);
          used.add(question.id);
        });
    }
    return deterministicShuffle(chosen, `${seed}-order`).slice(0, count);
  }

  // Returns blueprint questions in section order, so the test reads like the
  // real thing rather than jumping between sections.
  function buildMiniTest(bankBySection, blueprint, seed) {
    if (!blueprint) return [];
    requireAvailable(blueprint.sections.map((entry) => entry.sectionKey));
    const prefix = blueprint.test === "PSAT" ? "psat-" : "";
    const questions = [];
    blueprint.sections.forEach((entry) => {
      const bank = bankBySection[entry.sectionKey] || [];
      questions.push(
        ...drawSectionItems(bank, entry.count, `${prefix}${seed}-${entry.sectionKey}`, null, blueprint.difficultyMix),
      );
    });
    return questions;
  }

  // Builds a printable form as grouped sections rather than one flat list.
  // Unlike buildMiniTest, each entry is seeded by position and excludes items
  // already drawn, so two modules that share a bank never repeat a question.
  function buildTestForm(bankBySection, blueprint, seed) {
    if (!blueprint) return [];
    requireAvailable(blueprint.sections.map((entry) => entry.sectionKey));
    const prefix = blueprint.test === "PSAT" ? "psat-" : "";
    const used = new Set();
    return blueprint.sections.map((entry, index) => {
      const bank = bankBySection[entry.sectionKey] || [];
      const questions = drawSectionItems(
        bank,
        entry.count,
        `${prefix}${seed}-${index}-${entry.sectionKey}`,
        used,
        blueprint.difficultyMix,
      );
      questions.forEach((question) => used.add(question.id));
      return {
        entry,
        label: entry.label || entry.sectionKey,
        minutes: entry.minutes || null,
        directions: entry.directions || "",
        questions,
      };
    });
  }

  // The ACT alternates answer labels between odd and even questions so a
  // misread row on the answer sheet is obvious. The SAT and PSAT use A-D throughout.
  const ANSWER_LETTERS = {
    SAT: [["A", "B", "C", "D"]],
    PSAT: [["A", "B", "C", "D"]],
    ACT: [["A", "B", "C", "D"], ["F", "G", "H", "J"]],
  };

  function answerLetters(test, questionNumber) {
    const sets = ANSWER_LETTERS[test] || ANSWER_LETTERS.SAT;
    return sets[(questionNumber - 1) % sets.length];
  }

  // Accuracy only. This never estimates a scaled SAT total or ACT composite.
  function summarizeMiniTest(questions, responses) {
    const answers = responses instanceof Map ? responses : new Map(responses || []);
    const summary = {
      total: questions.length,
      answered: 0,
      correct: 0,
      unanswered: 0,
      accuracy: null,
      bySection: [],
      byDomain: [],
      items: [],
    };
    const sections = new Map();
    const domains = new Map();

    questions.forEach((question) => {
      const hasResponse = answers.has(question.id) &&
        answers.get(question.id) !== null &&
        answers.get(question.id) !== "";
      const correct = hasResponse
        ? scoreResponse(question, answers.get(question.id)) === true
        : false;
      if (hasResponse) summary.answered += 1;
      else summary.unanswered += 1;
      if (correct) summary.correct += 1;

      const sectionKey = question.sectionKey;
      if (!sections.has(sectionKey)) {
        sections.set(sectionKey, {
          sectionKey,
          test: question.test,
          section: question.section,
          total: 0,
          correct: 0,
          accuracy: 0,
        });
      }
      const sectionRow = sections.get(sectionKey);
      sectionRow.total += 1;
      if (correct) sectionRow.correct += 1;

      const domainKey = `${sectionKey}|${question.domain}`;
      if (!domains.has(domainKey)) {
        domains.set(domainKey, {
          sectionKey,
          section: question.section,
          domain: question.domain,
          total: 0,
          correct: 0,
          accuracy: 0,
        });
      }
      const domainRow = domains.get(domainKey);
      domainRow.total += 1;
      if (correct) domainRow.correct += 1;

      summary.items.push({
        question,
        response: hasResponse ? answers.get(question.id) : null,
        answered: hasResponse,
        correct,
      });
    });

    summary.accuracy = summary.total ? summary.correct / summary.total : null;
    summary.bySection = [...sections.values()].map((row) => ({
      ...row,
      accuracy: row.total ? row.correct / row.total : 0,
    }));
    summary.byDomain = [...domains.values()]
      .map((row) => ({ ...row, accuracy: row.total ? row.correct / row.total : 0 }))
      .sort((left, right) => left.accuracy - right.accuracy);
    return summary;
  }

  // Accuracy per difficulty tier. Attempts carry their own difficulty (so
  // generated questions that are in no bank still count); older attempts
  // fall back to the bank record.
  function accuracyByDifficulty(attempts, questions) {
    const byId = new Map((questions || []).map((question) => [question.id, question]));
    const tiers = {};
    DIFFICULTY_ORDER.forEach((tier) => {
      tiers[tier] = { attempted: 0, correct: 0, accuracy: null };
    });
    (attempts || []).forEach((attempt) => {
      if (attempt.correct !== true && attempt.correct !== false) return;
      const difficulty = attempt.difficulty ||
        (byId.get(attempt.questionId) || {}).difficulty;
      if (!tiers[difficulty]) return;
      tiers[difficulty].attempted += 1;
      if (attempt.correct) tiers[difficulty].correct += 1;
    });
    Object.values(tiers).forEach((tier) => {
      tier.accuracy = tier.attempted ? tier.correct / tier.attempted : null;
    });
    return tiers;
  }

  function normalize(value) {
    return String(value || "")
      .normalize("NFKD")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}.+-]+/gu, " ")
      .trim()
      .replace(/\s+/g, " ");
  }

  function filterQuestions(questions, filters) {
    const domains = new Set(filters.domains || []);
    const skills = new Set(filters.skills || []);
    const difficulties = new Set(filters.difficulties || []);
    const query = normalize(filters.query);
    const includedIds = filters.includedIds ? new Set(filters.includedIds) : null;

    return questions.filter((question) => {
      if (!questionAvailable(question)) return false;
      if (domains.size && !domains.has(question.domain)) return false;
      if (skills.size && !skills.has(question.skill)) return false;
      if (difficulties.size && !difficulties.has(question.difficulty)) return false;
      if (includedIds && !includedIds.has(question.id)) return false;
      if (!query) return true;
      const searchable = normalize([
        question.id,
        question.domain,
        question.skill,
        question.subskill,
        question.stem,
        question.stimulus && question.stimulus.content,
      ].join(" "));
      return query.split(" ").every((term) => searchable.includes(term));
    });
  }

  // Typed numeric text with the U+2212 minus made ASCII and the thousands
  // commas and spaces the grid never holds removed.
  function cleanNumericText(value) {
    return String(value === null || value === undefined ? "" : value)
      .trim()
      .replace(/\u2212/g, "-")
      .replace(/[,\s]/g, "");
  }

  const NUMERIC_PATTERN = /^(-?)(\d+\.?\d*|\.\d+)(?:\/(\d+\.?\d*|\.\d+))?$/;

  // A typed response may be a decimal or a fraction, with an ASCII hyphen or a
  // U+2212 minus sign, as the real answer grid accepts. NaN when it is neither.
  function parseNumericResponse(value) {
    const match = NUMERIC_PATTERN.exec(cleanNumericText(value));
    if (!match) return NaN;
    const denominator = match[3] === undefined ? 1 : Number(match[3]);
    return denominator ? (match[1] ? -1 : 1) * Number(match[2]) / denominator : NaN;
  }

  /* ---- exact rationals, so scoring never depends on floating point */

  function gcdBig(a, b) {
    let left = a < 0n ? -a : a;
    let right = b < 0n ? -b : b;
    while (right) [left, right] = [right, left % right];
    return left || 1n;
  }

  function decimalRational(text) {
    const [whole, decimals = ""] = text.split(".");
    return { n: BigInt(`${whole || "0"}${decimals}`), d: 10n ** BigInt(decimals.length) };
  }

  // { n, d } in lowest terms with d > 0, or null for text that is not a
  // number, a decimal, or a fraction (whose parts may be decimals).
  function parseRational(value) {
    const match = NUMERIC_PATTERN.exec(cleanNumericText(value));
    if (!match) return null;
    let { n, d } = decimalRational(match[2]);
    if (match[3] !== undefined) {
      const bottom = decimalRational(match[3]);
      if (bottom.n === 0n) return null;
      n *= bottom.d;
      d *= bottom.n;
    }
    if (match[1]) n = -n;
    const divisor = gcdBig(n, d);
    return { n: n / divisor, d: d / divisor };
  }

  function sameRational(left, right) {
    return left.n === right.n && left.d === right.d;
  }

  // The grid holds five characters, six when the first is a negative sign.
  const GRID_POSITIVE = 5;
  const GRID_NEGATIVE = 6;

  // Whether the value's exact decimal fits the grid, written as short as it
  // can be (".5", not "0.5"). A repeating decimal never fits.
  function decimalFitsGrid(value) {
    let rest = value.d;
    let places = 0;
    while (rest % 10n === 0n) { rest /= 10n; places += 1; }
    while (rest % 2n === 0n) { rest /= 2n; places += 1; }
    while (rest % 5n === 0n) { rest /= 5n; places += 1; }
    if (rest !== 1n) return false;
    const magnitude = value.n < 0n ? -value.n : value.n;
    const whole = magnitude / value.d;
    const length = (value.n < 0n ? 1 : 0) + (whole ? String(whole).length : 0) +
      (places ? places + 1 : 0);
    return length <= (value.n < 0n ? GRID_NEGATIVE : GRID_POSITIVE);
  }

  // The value cut off, or rounded half up, at `places` decimal places.
  function atPlaces(value, places, round) {
    const scale = 10n ** BigInt(places);
    const negative = value.n < 0n;
    const magnitude = negative ? -value.n : value.n;
    const scaled = round
      ? (magnitude * scale * 2n + value.d) / (value.d * 2n)
      : (magnitude * scale) / value.d;
    const divisor = gcdBig(scaled, scale);
    return { n: (negative ? -scaled : scaled) / divisor, d: scale / divisor };
  }

  // The real test's rules for a student-produced response. A key whose exact
  // decimal fits the grid takes that value exactly, as any equivalent
  // fraction or decimal. A key that does not fit (a repeating decimal such as
  // "7/3", or a long one) also takes a decimal that fills the grid, rounded or
  // cut off: 2/3 accepts .6666, .6667, 0.666, and 0.667 but not .66 or .67.
  // Keys that are not numbers (legacy "50\u00b0") compare as normalized text.
  function numericEqual(actual, expected) {
    const key = parseRational(expected);
    if (!key) {
      const text = normalize(actual).replace(/,/g, "");
      return text !== "" && text === normalize(expected).replace(/,/g, "");
    }
    const response = parseRational(actual);
    if (!response) return false;
    if (sameRational(response, key)) return true;
    if (decimalFitsGrid(key)) return false;
    const text = cleanNumericText(actual);
    if (text.includes("/") || !text.includes(".")) return false;
    const negative = text.startsWith("-");
    const [whole, decimals] = text.replace(/^-/, "").split(".");
    // Leading zeros before a nonzero whole part do not fill the grid.
    const wholeLength = /^0*$/.test(whole) ? whole.length : whole.replace(/^0+/, "").length;
    const length = (negative ? 1 : 0) + wholeLength + 1 + decimals.length;
    if (length < (negative ? GRID_NEGATIVE : GRID_POSITIVE)) return false;
    return sameRational(response, atPlaces(key, decimals.length, false)) ||
      sameRational(response, atPlaces(key, decimals.length, true));
  }

  // A choice response must be a choice index; nothing else is ever correct.
  function choiceIndex(response) {
    if (typeof response === "number") return Number.isInteger(response) ? response : null;
    if (typeof response === "string" && /^\s*\d+\s*$/.test(response)) return Number(response);
    return null;
  }

  function scoreResponse(question, response) {
    if (question.responseType === "essay") return null;
    if (question.responseType === "multiple-choice") {
      const choice = choiceIndex(response);
      return choice !== null && choice === question.correctAnswer;
    }
    return numericEqual(response, question.correctAnswer);
  }

  // Attempts that resolve to no question (no bank record and no skill of
  // their own) are left out of every count, numerator and denominator alike.
  function summarizeProgress(attempts, questions) {
    const byId = new Map(questions.map((question) => [question.id, question]));
    const summary = {
      attempted: 0,
      correct: 0,
      accuracy: null,
      uniqueCompleted: new Set(),
      bySkill: {},
      recent: [],
    };
    let scored = 0;
    const resolved = [];
    attempts.forEach((attempt) => {
      // Generated questions are in no bank; their attempts carry their own
      // section and skill.
      const question = byId.get(attempt.questionId) ||
        (attempt.skill ? { sectionKey: attempt.sectionKey, skill: attempt.skill } : null);
      if (!question) return;
      resolved.push(attempt);
      summary.attempted += 1;
      summary.uniqueCompleted.add(attempt.questionId);
      if (attempt.correct === true) summary.correct += 1;
      if (attempt.correct === true || attempt.correct === false) scored += 1;
      if (attempt.correct === true || attempt.correct === false) {
        const key = `${question.sectionKey}|${question.skill}`;
        if (!summary.bySkill[key]) {
          summary.bySkill[key] = {
            sectionKey: question.sectionKey,
            skill: question.skill,
            attempted: 0,
            correct: 0,
            accuracy: 0,
          };
        }
        summary.bySkill[key].attempted += 1;
        if (attempt.correct) summary.bySkill[key].correct += 1;
      }
    });
    summary.accuracy = scored ? summary.correct / scored : null;
    Object.values(summary.bySkill).forEach((skill) => {
      skill.accuracy = skill.correct / skill.attempted;
    });
    summary.uniqueCompleted = summary.uniqueCompleted.size;
    summary.recent = resolved.slice(-10).reverse();
    return summary;
  }

  function deterministicShuffle(items, seed) {
    const result = items.slice();
    let state = 2166136261;
    String(seed).split("").forEach((character) => {
      state ^= character.charCodeAt(0);
      state = Math.imul(state, 16777619);
    });
    function random() {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    }
    for (let index = result.length - 1; index > 0; index -= 1) {
      const target = Math.floor(random() * (index + 1));
      [result[index], result[target]] = [result[target], result[index]];
    }
    return result;
  }

  // A question's template family. Generators tag items with `family:<name>` or
  // `templateFamily:<name>`; without either tag the taxonomy is the best
  // available proxy. Two items in the same family are the same underlying
  // question wearing different numbers or names, so a session should rarely
  // take two from one family.
  function questionFamily(question) {
    const tags = (question && question.tags) || [];
    const tagged = tags.find((tag) => typeof tag === "string" &&
      (tag.startsWith("family:") || tag.startsWith("templateFamily:")));
    if (tagged) {
      return tagged.startsWith("family:")
        ? tagged.slice("family:".length)
        : tagged.slice("templateFamily:".length);
    }
    return `${question.sectionKey}|${question.skill}|${question.subskill}`;
  }

  // Round-robin across families: every family contributes its first item
  // before any family contributes a second.
  function spreadByFamily(ordered, target) {
    const families = new Map();
    ordered.forEach((question) => {
      const key = questionFamily(question);
      if (!families.has(key)) families.set(key, []);
      families.get(key).push(question);
    });
    const queues = [...families.values()];
    const picked = [];
    let progressed = true;
    while (picked.length < target && progressed) {
      progressed = false;
      for (const queue of queues) {
        if (picked.length >= target) break;
        if (!queue.length) continue;
        picked.push(queue.shift());
        progressed = true;
      }
    }
    return picked;
  }

  // Builds a session that avoids recently served questions and spreads across
  // template families, so refreshing the page does not recycle the same items
  // and one family cannot dominate. Both constraints relax rather than fail
  // when the filtered pool is too small to honour them. With
  // `options.passageSets` (and always for Science), shared passages stay
  // together; only the final set may be shortened to fit the requested count.
  function buildSession(questions, count, seed, options) {
    requireAvailable(questions.map((question) => question.sectionKey));
    questions = questions.filter(questionAvailable);
    const settings = options || {};
    const avoid = new Set(settings.avoidIds || []);
    const target = count === "all"
      ? questions.length
      : Math.max(1, Number(count) || 10);

    // `passageSets`: grouped passages, recently served ones last.
    const science = questions.length > 0 && questions.every((question) => question.sectionKey === "act-science");
    if ((settings.passageSets || science) && sharesPassages(questions)) {
      return drawPassageSets(questions, target, seed, { avoidIds: settings.avoidIds });
    }

    const shuffled = deterministicShuffle(questions, seed);
    const fresh = shuffled.filter((question) => !avoid.has(question.id));
    // Recently served items go to the back rather than being dropped, so a
    // small pool still fills the requested length.
    const ordered = fresh.length >= target
      ? fresh
      : fresh.concat(shuffled.filter((question) => avoid.has(question.id)));

    if (settings.spreadFamilies === false) return ordered.slice(0, target);
    return spreadByFamily(ordered, target);
  }

  return {
    ALL_BLUEPRINTS,
    ANSWER_LETTERS,
    DIFFICULTY_ORDER,
    FULL_TEST_BLUEPRINTS,
    MINI_TEST_BLUEPRINTS,
    MINI_TEST_DIFFICULTY_MIX,
    PSAT_MINI_TEST_DIFFICULTY_MIX,
    allocateByWeight,
    answerLetters,
    blueprintById,
    blueprintTotal,
    buildMiniTest,
    buildSession,
    buildTestForm,
    drawSectionItems,
    drawPassageSets,
    drawPassageDrill,
    PASSAGE_DRILL_SECTIONS,
    isPassageDrillSection,
    deterministicShuffle,
    filterQuestions,
    groupScienceQuestions,
    normalize,
    numericEqual,
    accuracyByDifficulty,
    parseNumericResponse,
    parseRational,
    paceBudgetForQuestions,
    paceBudgetSeconds,
    SECONDS_PER_QUESTION,
    questionFamily,
    questionAvailable,
    scoreResponse,
    sectionAvailable,
    supportsDifficulty,
    blueprintAvailable,
    summarizeMiniTest,
    summarizeProgress,
  };
});
