// SAT modules and full-length forms built from templates.
//
// The digital SAT gives each section as two modules. Module 1 is a broad mix;
// the Module 2 a student sees is harder or easier depending on Module 1. The
// College Board does not publish its routing rules or the exact difficulty
// mix of each module, so the blueprint below is a practice approximation and
// every page that uses it must say so. What is official is kept exactly:
// module lengths and times. Domain counts below approximate the published
// section-wide shares; they are not an official per-module blueprint.
//
// A module is chosen template by template, never more than one question per
// template, and a form never repeats a template across its modules. A form is
// fully described by its code (see formCode), which rebuilds it exactly.
// Printed booklets (app/print.js) build whole forms here; the on-screen
// tests (lib/simulation.js) take one module at a time, because Module 2's
// route is known only once Module 1 is done (see ROUTING_THRESHOLD).
// Pure logic with no DOM access; loads in Node and as a plain browser script
// (window.LiminalModules, after window.LiminalTemplateMask and
// window.LiminalRuns).
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const api = factory(
    node ? require("./template-mask") : root.LiminalTemplateMask,
    node ? require("./runs") : root.LiminalRuns,
  );
  if (node) module.exports = api;
  else root.LiminalModules = api;
})(typeof self !== "undefined" ? self : this, function (Mask, Runs) {
  "use strict";

  const TIERS = ["Easy", "Medium", "Hard"];
  const PROFILES = ["SAT", "PSAT"];

  // PSAT/NMSQT & PSAT 10 share the Digital SAT module lengths, times, and
  // domain counts, but calibrate each module's difficulty profile slightly
  // heavier toward Easy/Medium and moderate Module 2's Hard ceiling while
  // preserving distinct harder vs. easier adaptive routing.
  const PSAT_MIXES = {
    "sat-reading-writing": {
      1: { Easy: 11, Medium: 11, Hard: 5 },
      h: { Easy: 5, Medium: 13, Hard: 9 },
      e: { Easy: 13, Medium: 12, Hard: 2 },
    },
    "sat-math": {
      1: { Easy: 9, Medium: 9, Hard: 4 },
      h: { Easy: 4, Medium: 10, Hard: 8 },
      e: { Easy: 11, Medium: 9, Hard: 2 },
    },
  };

  function normalizeProfile(options) {
    const raw = typeof options === "string"
      ? options
      : options && (options.profile || options.test);
    return raw === "PSAT" ? "PSAT" : "SAT";
  }

  // Distinct psat- seed scoping ensures PSAT forms never recycle SAT seeds
  // even when given the same raw seed string.
  function scopedSeed(seed, profile) {
    const text = String(seed === undefined ? "" : seed);
    return normalizeProfile(profile) === "PSAT" && !text.startsWith("psat-") ? `psat-${text}` : text;
  }

  // When a domain x tier cell runs short, it borrows from the nearest tier of
  // the same domain. Medium borrows Hard before Easy: a short module then errs
  // harder, never easier, because practice that overstates readiness is the
  // failure this site exists to avoid.
  const NEAREST = {
    Easy: ["Medium", "Hard"],
    Medium: ["Hard", "Easy"],
    Hard: ["Medium", "Easy"],
  };

  // Module 2 routes. "1" is Module 1. The letters appear in form codes, so
  // they are permanent.
  const MODULES = {
    1: { key: "1", label: "Module 1", route: null },
    h: { key: "h", label: "Module 2", route: "harder" },
    e: { key: "e", label: "Module 2", route: "easier" },
  };

  // Per module: length, minutes, domain counts in the official order, and
  // the difficulty mix of each module kind (Easy / Medium / Hard). Section
  // letters appear in form codes, so they are permanent.
  const SECTIONS = {
    "sat-reading-writing": {
      key: "sat-reading-writing",
      letter: "r",
      label: "Reading and Writing",
      size: 27,
      minutes: 32,
      // Reading and Writing questions are grouped by domain in this order.
      order: "domain",
      domains: [
        { name: "Craft and Structure", count: 8 },
        { name: "Information and Ideas", count: 7 },
        { name: "Standard English Conventions", count: 7 },
        { name: "Expression of Ideas", count: 5 },
      ],
      mixes: {
        1: { Easy: 9, Medium: 9, Hard: 9 },
        h: { Easy: 3, Medium: 10, Hard: 14 },
        e: { Easy: 11, Medium: 12, Hard: 4 },
      },
      directions:
        "Each question has its own passage or pair of passages, which may " +
        "include a table or a graph. Read each passage and question " +
        "carefully, then choose the best answer based on the passage. Every " +
        "question has exactly one best answer.",
    },
    "sat-math": {
      key: "sat-math",
      letter: "m",
      label: "Math",
      size: 22,
      minutes: 35,
      // Math questions run Easy to Hard, shuffled within each tier.
      order: "tier",
      domains: [
        { name: "Algebra", count: 8 },
        { name: "Advanced Math", count: 8 },
        { name: "Problem-Solving and Data Analysis", count: 3 },
        { name: "Geometry and Trigonometry", count: 3 },
      ],
      mixes: {
        1: { Easy: 7, Medium: 8, Hard: 7 },
        h: { Easy: 2, Medium: 8, Hard: 12 },
        e: { Easy: 9, Medium: 10, Hard: 3 },
      },
      directions:
        "A calculator is allowed on every question. Unless a question says " +
        "otherwise, all numbers are real and figures lie in a plane; a figure " +
        "marked as not drawn to scale may not show true lengths or angles. " +
        "For a question without answer " +
        "choices, write one answer on the line: up to 5 characters for a " +
        "positive answer and 6 for a negative one (the minus sign counts); " +
        "a fraction or a decimal, not a mixed number; no units, commas, or " +
        "percent signs.",
    },
  };

  const BREAK_MINUTES = 10;
  const SECTION_ORDER = ["sat-reading-writing", "sat-math"];
  // The framework groups these domains by skill before increasing difficulty
  // within each skill. It does not prescribe the skill order: use the catalog's
  // order. Standard English Conventions increases by difficulty across skills.
  const RW_SKILLS = {
    "Craft and Structure": ["Words in Context", "Text Structure and Purpose", "Cross-Text Connections"],
    "Information and Ideas": ["Central Ideas and Details", "Inferences", "Command of Evidence"],
    "Expression of Ideas": ["Rhetorical Synthesis", "Transitions"],
  };

  // On-screen tests route Module 2 by Module 1: the harder module at or
  // above this share of Module 1 correct, the easier one below it. A
  // practice approximation, like the mixes above: the real test routes on
  // its own scoring of Module 1, which is not published. Unanswered
  // questions count as incorrect.
  const ROUTING_THRESHOLD = 0.6;

  function hash(text) {
    let value = 2166136261;
    for (let index = 0; index < text.length; index += 1) {
      value ^= text.charCodeAt(index);
      value = Math.imul(value, 16777619);
    }
    return value >>> 0;
  }

  function sectionBlueprint(sectionKey) {
    const section = SECTIONS[sectionKey];
    if (!section) throw new RangeError(`No module blueprint for section "${sectionKey}"`);
    return section;
  }

  function moduleKind(key) {
    const kind = MODULES[String(key)];
    if (!kind) throw new RangeError(`Unknown module "${key}" (use 1, h, or e)`);
    return kind;
  }

  /* ----------------------------------------------------------- blueprint */

  // All k-element subsets of 0..n-1, in lexicographic order.
  function combinations(n, k, start) {
    const from = start || 0;
    if (k === 0) return [[]];
    const result = [];
    for (let first = from; first <= n - k; first += 1) {
      combinations(n, k - 1, first + 1).forEach((rest) => result.push([first, ...rest]));
    }
    return result;
  }

  // Splits a module into domain x tier cells whose rows sum to the domain
  // counts and whose columns sum to the tier mix, as close to proportional
  // as integers allow (controlled rounding). Each cell takes the floor of
  // its share, domain x tier / module size; the questions left over go one
  // per cell to the cells whose shares were cut the most, over every
  // placement that keeps both sums (a 4 x 3 table has at most 81), the
  // first in domain and tier order winning a tie. Integer arithmetic only,
  // so the split never depends on floating point.
  function cellCounts(domains, mix) {
    const total = domains.reduce((sum, domain) => sum + domain.count, 0);
    const mixTotal = TIERS.reduce((sum, tier) => sum + (mix[tier] || 0), 0);
    if (total !== mixTotal || !total) {
      throw new RangeError(`Domain counts (${total}) and difficulty mix (${mixTotal}) disagree`);
    }
    const product = (row, column) => domains[row].count * (mix[TIERS[column]] || 0);
    const base = domains.map((domain, row) => TIERS.map((tier, column) => Math.floor(product(row, column) / total)));
    const cut = domains.map((domain, row) => TIERS.map((tier, column) => product(row, column) % total));
    const rowLeft = domains.map((domain, row) => domain.count - base[row].reduce((sum, value) => sum + value, 0));
    const columnLeft = TIERS.map((tier, column) =>
      (mix[tier] || 0) - base.reduce((sum, row) => sum + row[column], 0));

    let best = null;
    let bestScore = -1;
    const picks = [];
    (function place(row, score) {
      if (row === domains.length) {
        if (columnLeft.every((left) => left === 0) && score > bestScore) {
          best = picks.slice();
          bestScore = score;
        }
        return;
      }
      combinations(TIERS.length, rowLeft[row]).forEach((columns) => {
        if (columns.some((column) => columnLeft[column] <= 0)) return;
        columns.forEach((column) => { columnLeft[column] -= 1; });
        picks.push(columns);
        place(row + 1, score + columns.reduce((sum, column) => sum + cut[row][column], 0));
        picks.pop();
        columns.forEach((column) => { columnLeft[column] += 1; });
      });
    })(0, 0);
    if (!best) throw new Error("Could not split the module across domains and tiers");

    const cells = {};
    domains.forEach((domain, row) => {
      cells[domain.name] = {};
      TIERS.forEach((tier, column) => {
        cells[domain.name][tier] = base[row][column] + (best[row].includes(column) ? 1 : 0);
      });
    });
    return cells;
  }

  // Everything one module needs: its length, time, label, tier mix, domain
  // counts, and the domain x tier cells a chooser fills. Optional `options`
  // accepts `"PSAT"` or `{ profile: "PSAT" }` / `{ test: "PSAT" }` for the
  // calibrated PSAT/NMSQT & PSAT 10 difficulty profile; SAT is the default.
  function moduleSpec(sectionKey, key, options) {
    const section = sectionBlueprint(sectionKey);
    const kind = moduleKind(key);
    const profile = normalizeProfile(options);
    const mix = profile === "PSAT" ? PSAT_MIXES[sectionKey][kind.key] : section.mixes[kind.key];
    return {
      sectionKey,
      profile,
      module: kind.key,
      route: kind.route,
      label: `${section.label} — ${kind.label}`,
      size: section.size,
      minutes: section.minutes,
      order: section.order,
      directions: section.directions,
      mix: { ...mix },
      domains: section.domains.map((domain) => ({ ...domain })),
      cells: cellCounts(section.domains, mix),
    };
  }

  /* ------------------------------------------------------------- routing */

  // The fewest correct answers out of `total` that route to the harder
  // Module 2 (17 of 27, 14 of 22). Whole numbers only, so the cutoff never
  // depends on how 0.6 rounds in floating point.
  function routeCutoff(total, threshold) {
    const share = threshold === undefined ? ROUTING_THRESHOLD : Number(threshold);
    const count = Math.max(0, Math.trunc(Number(total) || 0));
    const permille = Math.round(share * 1000);
    return Math.ceil((count * permille) / 1000);
  }

  // "h" (harder) or "e" (easier) for a Module 1 result.
  function routeFor(correct, total, threshold) {
    const count = Math.max(0, Math.trunc(Number(total) || 0));
    if (!count) return "e";
    return (Number(correct) || 0) >= routeCutoff(count, threshold) ? "h" : "e";
  }

  /* ------------------------------------------------------------ choosing */

  // Reading and Writing: fixed domain order, then skill and Easy to Hard,
  // except Standard English Conventions, which is Easy to Hard across skills.
  // Math is Easy to Hard across the module. Ties fall to a seeded
  // shuffle, so the order depends only on the templates, their labels, and
  // the seed.
  function orderModule(templates, sectionKey, seed) {
    const section = sectionBlueprint(sectionKey);
    const domainRank = (template) => {
      const index = section.domains.findIndex((domain) => domain.name === template.domain);
      return index < 0 ? section.domains.length : index;
    };
    const tierRank = (template) => {
      const index = TIERS.indexOf(template.difficulty);
      return index < 0 ? TIERS.length : index;
    };
    const skillRank = (template) => {
      const skills = section.order === "domain" && RW_SKILLS[template.domain];
      if (!skills) return [0, ""];
      const index = skills.indexOf(template.skill);
      return [index < 0 ? skills.length : index, String(template.skill || "")];
    };
    const rank = (template) => [
      section.order === "domain" ? domainRank(template) : 0,
      ...skillRank(template),
      tierRank(template),
      hash(`${seed}|order|${template.id}`),
      template.id,
    ];
    return templates.slice().sort((left, right) => {
      const [a, b] = [rank(left), rank(right)];
      for (let place = 0; place < a.length; place += 1) {
        if (a[place] !== b[place]) return a[place] < b[place] ? -1 : 1;
      }
      return 0;
    });
  }

  // Chooses one module's templates: each domain x tier cell of `spec` from
  // its own tier first, preferring the skill used least so far in the
  // module, then a seeded shuffle. Only then does a short cell borrow from
  // the nearest tier of its domain (NEAREST), so borrowing never starves
  // another cell. Never two of one template; never one in `exclude` (ids).
  // With `recency` ({ [templateId]: last serve number }, as runs.js takes
  // it), a cell first prefers templates never served, then those served
  // longest ago, so a student's on-screen tests rotate through the pool;
  // printed forms use the same browser history when supplied.
  // Returns the ordered templates, their mask, and one shortfall per cell
  // that its own tier could not fill:
  //   { domain, tier, wanted, filled, borrowed: [{ tier, count }], missing }
  // A cell still `missing` questions leaves the module short: templates are
  // never borrowed across domains, preserving the chosen domain allocation.
  function chooseModule(templates, spec, options) {
    const settings = options || {};
    const seed = String(settings.seed === undefined ? "" : settings.seed);
    const excluded = new Set(settings.exclude || []);
    const recency = settings.recency && typeof settings.recency === "object" ? settings.recency : null;
    // Serve numbers start at 1, so -1 ranks a template never served first.
    const served = (template) => (recency && Object.prototype.hasOwnProperty.call(recency, template.id)
      ? Number(recency[template.id]) || 0
      : -1);
    const taken = new Set();
    const skillUses = new Map();
    const chosen = [];

    function take(domain, tier, count) {
      const pool = templates.filter((template) =>
        template.domain === domain && template.difficulty === tier &&
        !excluded.has(template.id) && !taken.has(template.id));
      const order = new Map(pool.map((template) => [template.id, hash(`${seed}|${template.id}`)]));
      let got = 0;
      while (got < count) {
        let best = null;
        pool.forEach((template) => {
          if (taken.has(template.id)) return;
          if (!best) {
            best = template;
            return;
          }
          const uses = (entry) => skillUses.get(entry.skill) || 0;
          const difference = (recency ? served(template) - served(best) : 0) ||
            uses(template) - uses(best) ||
            order.get(template.id) - order.get(best.id);
          if (difference < 0 || (difference === 0 && template.id < best.id)) best = template;
        });
        if (!best) break;
        taken.add(best.id);
        chosen.push(best);
        skillUses.set(best.skill, (skillUses.get(best.skill) || 0) + 1);
        got += 1;
      }
      return got;
    }

    const cells = [];
    spec.domains.forEach((domain) => {
      TIERS.forEach((tier) => {
        const wanted = (spec.cells[domain.name] || {})[tier] || 0;
        if (!wanted) return;
        cells.push({ domain: domain.name, tier, wanted, filled: take(domain.name, tier, wanted), borrowed: [] });
      });
    });
    cells.forEach((cell) => {
      let short = cell.wanted - cell.filled;
      NEAREST[cell.tier].forEach((tier) => {
        if (!short) return;
        const got = take(cell.domain, tier, short);
        if (got) cell.borrowed.push({ tier, count: got });
        short -= got;
      });
      cell.missing = short;
    });

    const ordered = orderModule(chosen, spec.sectionKey, seed);
    return {
      templates: ordered,
      mask: Mask.fromBits(ordered.map((template) => template.bit)),
      shortfalls: cells
        .filter((cell) => cell.filled < cell.wanted)
        .map((cell) => ({
          sectionKey: spec.sectionKey,
          module: spec.module,
          domain: cell.domain,
          tier: cell.tier,
          wanted: cell.wanted,
          filled: cell.filled,
          borrowed: cell.borrowed,
          missing: cell.missing,
        })),
    };
  }

  /* --------------------------------------------------------------- forms */

  // A form is a list of module slots, in the order they are taken.
  function slot(sectionKey, key) {
    sectionBlueprint(sectionKey);
    return { sectionKey, module: moduleKind(key).key };
  }

  // One section: Module 1, then Module 2 on the given route.
  function sectionSlots(sectionKey, route) {
    return [slot(sectionKey, "1"), slot(sectionKey, route || "h")];
  }

  // The whole test: Reading and Writing, a 10-minute break, then Math.
  function fullLengthSlots(route) {
    return SECTION_ORDER.flatMap((sectionKey) => sectionSlots(sectionKey, route));
  }

  // Seeds go into form codes, so they are lower-case letters and digits.
  function normalizeSeed(seed) {
    const text = String(seed === undefined || seed === null ? "" : seed)
      .toLowerCase()
      .replace(/[^0-9a-z]/g, "");
    if (!text) throw new RangeError("A form seed needs at least one letter or digit.");
    return text;
  }

  function slotTag(slots) {
    return slots.map((entry) => `${SECTIONS[entry.sectionKey].letter}${entry.module}`).join("");
  }

  // The break falls between the two sections of a full-length form.
  function breakAfter(slots) {
    const index = slots.findIndex((entry, position) =>
      position + 1 < slots.length && slots[position + 1].sectionKey !== entry.sectionKey);
    return index < 0 ? null : index;
  }

  // Four base-36 digits over the form's templates, in order, with their
  // versions. A rebuild recomputes it: a mismatch means a template was
  // relabeled, revised, or retired since the code was made (or the code was
  // mistyped), so the booklet may differ from the printed one.
  function checkDigits(tag, seed, modules, attempts, profile) {
    const body = modules
      .map((entry) => entry.templates.map((template) => `${template.id}@${template.version || 1}`).join(","))
      .join("/");
    const draws = attempts ? `|${attempts.map((digits) => digits.join("")).join(".")}` : "";
    const scopedTag = normalizeProfile(profile) === "PSAT" ? `psat-${tag}` : tag;
    return (hash(`${scopedTag}|${seed}|${body}${draws}`) % 36 ** 4).toString(36).padStart(4, "0");
  }

  // A form's code: its module slots, its seed, one template mask per module,
  // and check digits, e.g. "r1rhm1mh-k3x9q2-<mask>.<mask>.<mask>.<mask>-7qx4"
  // (or "psat-r1rhm1mh-..." for PSAT forms).
  // Masks use the permanent registry bits (template-mask.js), so a code names
  // the same templates however many are added later; the seed fixes each
  // question's draw and the order within each tier. New completed forms add
  // one attempt digit per mask bit in each module, separated by dots.
  function formCode(form) {
    const prefix = normalizeProfile(form) === "PSAT" ? "psat-" : "";
    const base = `${prefix}${form.tag}-${form.seed}-${form.modules.map((entry) => Mask.toCode(entry.mask)).join(".")}-${form.check}`;
    return form.attempts ? `${base}-${form.attempts.map((digits) => digits.join("")).join(".")}` : base;
  }

  const CODE = /^(psat-)?((?:[rm][1he])+)-([0-9a-z]+)-([0-9a-z]+(?:\.[0-9a-z]+)*)-([0-9a-z]{4})(?:-([0-9a-z]*(?:\.[0-9a-z]*)*))?$/;
  const LETTERS = { r: "sat-reading-writing", m: "sat-math" };

  function parseFormCode(code) {
    const text = String(code || "").trim().toLowerCase().replace(/\s+/g, "");
    const match = CODE.exec(text);
    if (!match) throw new SyntaxError(`"${String(code || "").trim()}" is not a form code.`);
    const profile = match[1] ? "PSAT" : "SAT";
    const slots = match[2].match(/[rm][1he]/g).map((pair) => slot(LETTERS[pair[0]], pair[1]));
    const masks = match[4].split(".").map((part) => Mask.fromCode(part));
    if (masks.length !== slots.length) {
      throw new SyntaxError(`Form code has ${masks.length} masks for ${slots.length} modules.`);
    }
    const result = { code: text, test: profile, profile, tag: match[2], slots, seed: match[3], masks, check: match[5] };
    if (match[6] !== undefined) {
      const attempts = match[6].split(".").map((digits) => [...digits]);
      if (attempts.length !== masks.length || attempts.some((digits, index) => digits.length !== Mask.size(masks[index]))) {
        throw new SyntaxError("Form code attempts do not match its module masks.");
      }
      result.attempts = attempts;
    }
    return result;
  }

  function finishForm(slots, seed, modules, attempts, profile) {
    const resolvedProfile = normalizeProfile(profile);
    const tag = slotTag(slots);
    const form = {
      test: resolvedProfile,
      profile: resolvedProfile,
      seed,
      tag,
      slots,
      breakAfter: breakAfter(slots),
      minutes: modules.reduce((sum, entry) => sum + entry.minutes, 0),
      modules,
      shortfalls: modules.flatMap((entry) => entry.shortfalls || []),
      check: checkDigits(tag, seed, modules, attempts, resolvedProfile),
    };
    if (attempts) form.attempts = attempts;
    form.code = formCode(form);
    return form;
  }

  function moduleEntry(spec, templates, mask, shortfalls) {
    return {
      sectionKey: spec.sectionKey,
      profile: spec.profile,
      module: spec.module,
      route: spec.route,
      label: spec.label,
      minutes: spec.minutes,
      size: spec.size,
      directions: spec.directions,
      spec,
      templates,
      mask,
      shortfalls,
    };
  }

  // Builds a form from each section's templates (runs.catalogTemplates
  // output, keyed by section): the full-length test by default, with
  // Module 2 on `route` ("h" harder, the default, or "e" easier), or any
  // `slots`. Modules of one section never share a template. Pass `profile: "PSAT"`
  // or `test: "PSAT"` for PSAT/NMSQT & PSAT 10 difficulty mixes and `psat-`
  // form/seed scoping.
  function buildForm(sectionTemplates, options) {
    const settings = options || {};
    const profile = normalizeProfile(settings);
    const seed = normalizeSeed(settings.seed);
    const drawSeed = scopedSeed(seed, profile);
    const slots = (settings.slots || fullLengthSlots(settings.route))
      .map((entry) => slot(entry.sectionKey, entry.module));
    const used = new Map();
    const modules = slots.map((entry) => {
      const spec = moduleSpec(entry.sectionKey, entry.module, { profile });
      const exclude = used.get(entry.sectionKey) || new Set();
      used.set(entry.sectionKey, exclude);
      const pool = (sectionTemplates || {})[entry.sectionKey] || [];
      const history = (settings.history || {})[entry.sectionKey];
      let recency;
      if (history) {
        recency = { ...(history.lastServed || {}) };
        let seen = Mask.EMPTY;
        try { seen = Mask.fromCode(history.mask || "0"); } catch (error) { /* ignore invalid old history */ }
        pool.forEach((template) => {
          if (Mask.has(seen, template.bit) && recency[template.id] === undefined) recency[template.id] = 0;
        });
      }
      const chosen = chooseModule(pool, spec, { seed: drawSeed, exclude, recency });
      chosen.templates.forEach((template) => exclude.add(template.id));
      return moduleEntry(spec, chosen.templates, chosen.mask, chosen.shortfalls);
    });
    const form = finishForm(slots, seed, modules, undefined, profile);
    form.history = settings.history || {};
    return form;
  }

  // Rebuilds the form a code names: exactly its templates, in the official
  // order. `missing` lists mask bits no live template holds (retired since);
  // `drift` is true when the check digits no longer match.
  function rebuildForm(sectionTemplates, code) {
    const parsed = parseFormCode(code);
    const drawSeed = scopedSeed(parsed.seed, parsed.profile);
    const missing = [];
    const modules = parsed.slots.map((entry, index) => {
      const spec = moduleSpec(entry.sectionKey, entry.module, { profile: parsed.profile });
      const pool = (sectionTemplates || {})[entry.sectionKey] || [];
      const mask = parsed.masks[index];
      const templates = orderModule(Runs.templatesForMask(pool, mask), entry.sectionKey, drawSeed);
      const live = new Set(templates.map((template) => template.bit));
      Mask.bits(mask).filter((bit) => !live.has(bit)).forEach((bit) => {
        missing.push({ sectionKey: entry.sectionKey, module: entry.module, bit });
      });
      return moduleEntry(spec, templates, mask, []);
    });
    const form = finishForm(parsed.slots, parsed.seed, modules, parsed.attempts, parsed.profile);
    form.legacy = !parsed.attempts;
    form.drift = form.check !== parsed.check;
    form.check = parsed.check;
    form.code = parsed.code;
    form.missing = missing;
    return form;
  }

  // Draws one question per template with runs.drawQuestions, a section at a
  // time so no two questions of a section share a scene, and returns each
  // module with its questions in module order. Question ids are
  // "<section>:<template>:<seed>", as in practice runs, so any question can
  // be rebuilt from its id. drawQuestions retries a draw that throws or
  // fails its own check and leaves out a template with no good draw; those
  // are listed in `skipped` ({ sectionKey, module, templateId, reason }).
  //
  // New codes pin every attempted draw, including zeros. Old codes retain
  // the original scene-only draw algorithm; rebuilding never uses history.
  // Return the finalized `code`/`form`: the initial template-only code from
  // buildForm cannot describe steering around the student's history.
  function drawForm(form, instantiate, options) {
    const settings = options || {};
    const profile = normalizeProfile(form);
    const drawSeed = scopedSeed(form.seed, profile);
    const history = settings.history || form.history || {};
    const bySection = new Map();
    form.modules.forEach((entry) => {
      bySection.set(entry.sectionKey, (bySection.get(entry.sectionKey) || []).concat(entry.templates));
    });
    const drawn = new Map();
    const reasons = new Map();
    const repeats = [];
    const attemptsBySection = new Map();
    bySection.forEach((templates, sectionKey) => {
      const pinned = {};
      if (form.attempts) form.modules.forEach((entry, index) => {
        if (entry.sectionKey !== sectionKey) return;
        const byBit = new Map(Mask.bits(entry.mask).map((bit, place) => [bit, parseInt(form.attempts[index][place], 36)]));
        entry.templates.forEach((template) => { pinned[template.id] = byBit.get(template.bit); });
      });
      const drawOptions = form.legacy ? { legacy: true } : form.attempts ? { attempts: pinned } :
        Runs.exposureOptions(history[sectionKey]);
      const questions = Runs.drawQuestions(templates, drawSeed, instantiate, `${sectionKey}:`, drawOptions);
      attemptsBySection.set(sectionKey, questions.attempts);
      (questions.repeats || []).forEach((entry) => repeats.push({ sectionKey, ...entry }));
      (questions.skipped || []).forEach((entry) => reasons.set(`${sectionKey}:${entry.templateId}`, entry.reason));
      questions.forEach((question) => {
        if (question && question.verified !== false) drawn.set(`${sectionKey}:${question.templateId}`, question);
      });
    });
    const skipped = [];
    const modules = form.modules.map((entry) => ({
      ...entry,
      questions: entry.templates
        .map((template) => {
          const key = `${entry.sectionKey}:${template.id}`;
          const question = drawn.get(key);
          if (!question) {
            skipped.push({
              sectionKey: entry.sectionKey,
              module: entry.module,
              templateId: template.id,
              reason: reasons.get(key) || "unverified",
            });
          }
          return question;
        })
        .filter(Boolean),
    }));
    modules.forEach((entry) => {
      const ids = new Set(entry.questions.map((question) => question.id));
      entry.templateIds = entry.questions.map((question) => question.templateId);
      entry.itemIdentities = entry.questions.map(Runs.visibleIdentity).filter(Boolean);
      entry.scenes = Object.fromEntries(entry.questions.filter((question) => question.scene)
        .map((question) => [question.templateId, question.scene]));
      entry.servedMaskCode = Mask.toCode(Mask.fromBits(entry.templates
        .filter((template) => entry.templateIds.includes(template.id)).map((template) => template.bit)));
      entry.repeats = repeats.filter((report) => ids.has(report.questionId));
      entry.shortfall = Math.max(0, entry.size - entry.questions.length);
    });
    let finalized = form;
    if (!form.legacy && !form.attempts) {
      const attempts = modules.map((entry) => {
        const byBit = new Map(entry.templates.map((template) => [template.bit, template.id]));
        const sectionAttempts = attemptsBySection.get(entry.sectionKey) || {};
        return Mask.bits(entry.mask).map((bit) => (sectionAttempts[byBit.get(bit)] || 0).toString(36));
      });
      finalized = { ...form, attempts, check: checkDigits(form.tag, form.seed, form.modules, attempts, profile) };
      finalized.code = formCode(finalized);
    }
    return { modules, skipped, repeats, form: finalized, code: finalized.code,
      itemIdentities: modules.flatMap((entry) => entry.itemIdentities),
      shortfall: modules.reduce((sum, entry) => sum + entry.shortfall, 0) };
  }

  return {
    BREAK_MINUTES,
    MODULES,
    NEAREST,
    PROFILES,
    PSAT_MIXES,
    ROUTING_THRESHOLD,
    SECTIONS,
    SECTION_ORDER,
    TIERS,
    buildForm,
    cellCounts,
    chooseModule,
    drawForm,
    formCode,
    fullLengthSlots,
    moduleSpec,
    normalizeProfile,
    normalizeSeed,
    orderModule,
    parseFormCode,
    rebuildForm,
    routeCutoff,
    routeFor,
    scopedSeed,
    sectionSlots,
    slot,
  };
});
