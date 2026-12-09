/* ap.html: course plans, assessments, exam preparation and course
   references for the AP® course modules. Routes (LiminalAp.resolve): "#" all
   courses, "#group/<group>" discipline filter, "#<course>[/u<n>]" a plan,
   "#<course>/test/<id>" a student copy, "#<course>/test/<id>/key" its answer
   key, "#<course>/reference", "#<course>/prep" the exam-prep page and
   "#<course>/guide/<id>" a guide. Student and key copies are separate routes,
   so a printout carries only one. Plan pacing reuses LiminalHighSchool.pacedUnits;
   weekly links use LiminalWeekly. */
(function () {
  "use strict";
  const plan = window.LIMINAL_AP_PLAN;
  const data = window.LIMINAL_AP;
  const A = window.LiminalAp;
  const R = window.LiminalApRender;
  const H = window.LiminalHighSchool;
  const W = window.LiminalWeekly;
  const index = window.LIMINAL_WEEKLY_INDEX;
  const status = document.getElementById("apStatus");
  if (!plan || !Array.isArray(plan.courses) || !data || !A || !R || !H || !window.LiminalRender) {
    status.textContent = "The course plans could not be loaded. Reload this page to try again.";
    return;
  }
  const container = document.getElementById("apContent");
  const navigation = document.getElementById("apCourses");
  const cache = new Map();
  let request = 0;
  const el = R.el, link = R.link;
  function list(values) { const node = el("ul"); (values || []).forEach(value => node.append(el("li", value))); return node; }
  function disclosure(label, className) { const node = el("details", undefined, className); node.append(el("summary", label)); return node; }
  function block(title, values) { const node = el("section"); node.append(el("h3", title), Array.isArray(values) ? list(values) : el("p", values)); return node; }
  function button(label, action, className) { const node = el("button", label, className); node.type = "button"; node.addEventListener("click", action); return node; }
  async function printReady() {
    try {
      if (document.fonts) {
        const faces = await Promise.all(["", "bold ", "italic ", "bold italic "].map(face => document.fonts.load(face + '10pt "Liminal Reading Serif"')));
        if (faces.some(loaded => !loaded.length)) throw new Error("Print font unavailable");
        await document.fonts.ready;
      }
      window.print();
    } catch (_) { status.classList.toggle("weekly-sr", false); status.textContent = "The print typeface could not load. Reload the page and try printing again."; }
  }
  function standard(id) { return (plan.standards || []).find(s => s.id === id); }
  function source(id) { return (plan.sources || []).find(s => s.id === id); }
  function externalLink(entry) { return entry && /^https:\/\//i.test(entry.url) ? link(entry.title, entry.url) : el("span", entry ? entry.title : ""); }
  function weeklyHref(course, week) {
    if (!W || !index || !W.courseAt(index, "ap", course.id)) return "";
    return "weeks.html" + W.route("ap", course.id, week);
  }
  function available(course, id) { return (data.assessments || []).find(a => a.courseId === course.id && a.id === id) || null; }
  function guideEntry(course, id) { return (data.guides || []).find(g => g.courseId === course.id && g.id === id) || null; }
  // A ref's link, only when its page exists in this build.
  function refLink(course, ref) {
    const parsed = A.parseRef(ref);
    if (!parsed) return "";
    if (parsed.kind === "week") return weeklyHref(course, Number(parsed.id));
    if (parsed.kind === "guide" && !guideEntry(course, parsed.id)) return "";
    if ((parsed.kind === "test" || parsed.kind === "key") && !available(course, parsed.id)) return "";
    return A.refHref(course.id, ref);
  }
  // What an assessment is called on the page: the prep block's label for a
  // practice-exam form, the set's title, or "Unit n test".
  function assessmentName(course, id) {
    const prep = A.prepOf(course);
    const form = prep && (prep.exams || []).find(e => e.id === id);
    if (form) return form.label;
    const entry = available(course, id);
    if (A.assessmentKind(course, id) === "unit-test") return "Unit " + id.slice(5) + " test";
    if (id === "practice-exam") return "Practice exam";
    return entry ? entry.title : /^mixed-/.test(id) ? "Mixed set " + id.slice(6) : "Free-response set";
  }
  function referenceEntry(course) {
    const refId = A.referenceId(course);
    return refId ? (data.references || []).find(r => r.courseId === course.id || r.courseId === refId) || null : null;
  }
  function assessmentLinks(course, id, label) {
    const node = el("p", undefined, "ap-test-links");
    const entry = available(course, id);
    node.append(el("span", label + ": ", "ap-test-label"));
    if (!entry) { node.append(el("span", "in preparation", "weekly-meta")); return node; }
    node.append(link("Student copy", A.route(course.id, "student", id)), document.createTextNode(" · "), link("Answer key", A.route(course.id, "key", id)),
      el("span", " · " + entry.mc + " MC, " + entry.fr + " FR, " + entry.minutes + " min", "weekly-meta"));
    return node;
  }
  function scoreNote() { return el("p", "Unit tests, sets and practice exams report raw points by section and unit. They are practice, not AP scores, and give no score conversion. For official practice, use College Board's Bluebook previews and released materials.", "ap-note"); }

  function groupedCourses() {
    const courses = A.planCourses(plan);
    return A.GROUPS.map(group => ({
      ...group,
      courses: courses.filter(course => A.courseGroup(course) === group.id),
    })).filter(group => group.courses.length);
  }

  function renderHub(activeGroup) {
    const article = el("article", undefined, "ap-hub");
    const title = el("h2", plan.track.title); title.id = "apHeading"; title.tabIndex = -1; title.className = "ap-sr";
    article.append(title, el("p", "Each course pairs a 36-week plan with unit tests, full-length printable practice exams, and targeted exam preparation across mathematics, computer science & cybersecurity, physics, sciences, English, economics & business, and history & social sciences.", "ap-lede"));
    const groups = groupedCourses();
    const sections = [];
    const buttons = [];
    function applyFilter(selectedId) {
      buttons.forEach(({ id, node }) => node.setAttribute("aria-pressed", String(id === selectedId)));
      sections.forEach(({ id, node }) => { node.hidden = !!selectedId && id !== selectedId; });
    }
    if (groups.length > 1) {
      const filters = el("div", undefined, "ap-hub-filters");
      filters.setAttribute("role", "group");
      filters.setAttribute("aria-label", "Filter courses by subject");
      const allBtn = button("All courses", () => applyFilter(null), "ap-hub-filter");
      buttons.push({ id: null, node: allBtn });
      filters.append(allBtn);
      groups.forEach(group => {
        const btn = button(group.label, () => applyFilter(group.id), "ap-hub-filter");
        buttons.push({ id: group.id, node: btn });
        filters.append(btn);
      });
      article.append(filters);
    }
    groups.forEach(group => {
      const section = el("section", undefined, "ap-hub-group");
      const heading = el("h3", undefined, "ap-hub-group-title");
      heading.append(el("span", group.label), el("span", group.courses.length + (group.courses.length === 1 ? " course" : " courses"), "ap-hub-group-count"));
      section.append(heading);
      const gridClass = group.courses.length === 3 || group.courses.length >= 5 ? "ap-cards ap-cards-wide" : "ap-cards";
      const grid = el("div", undefined, gridClass);
      group.courses.forEach(course => {
        const card = el("section", undefined, "ap-card");
        card.append(el("h4", course.shortTitle), el("p", course.summary));
        const links = el("p", undefined, "ap-card-links");
        links.append(link("Course plan", A.route(course.id)));
        const weekly = weeklyHref(course, 1);
        if (weekly) links.append(link("Weekly work", weekly));
        if (A.prepOf(course)) links.append(link("Exam prep", A.route(course.id, "prep")));
        if (available(course, "practice-exam")) links.append(link("Practice exam", A.route(course.id, "student", "practice-exam")));
        if (referenceEntry(course)) links.append(link(A.referenceLabel(course), A.route(course.id, "reference")));
        card.append(links); grid.append(card);
      });
      section.append(grid);
      sections.push({ id: group.id, node: section });
      article.append(section);
    });
    if (buttons.length) applyFilter(activeGroup || null);
    article.append(scoreNote());
    const about = disclosure("About these courses", "ap-notes");
    about.append(
      el("p", plan.track.scopeNote),
      el("p", "The AP® Physics, Biology, Chemistry, and Environmental Science courses require at least 25% of instructional time in hands-on laboratory work. Liminal's paper investigations with supplied data are for practice and do not replace hands-on lab work, satisfy the AP Course Audit, or establish college lab credit."),
      el("p", "AP® Computer Science Principles includes College Board's Create Performance Task, and AP® Business with Personal Finance includes the Business Canvas project and exam Business Canvas Validation. Liminal's sample project references and practice prompts are for practice only and do not replace a student's own original work."),
      el("p", "For English, history, government, psychology, and human geography courses, analytical, short-answer, and essay rubrics are for self- or teacher-guided practice, not official College Board readers, and give no score conversion or prediction.")
    );
    article.append(about);
    return article;
  }

  function renderCourseNav(selected) {
    if (!selected.course) {
      navigation.replaceChildren();
      return;
    }
    const course = selected.course;
    const bar = el("div", undefined, "ap-course-bar");
    bar.append(link("← All AP courses", "#", "ap-back-all"));
    const picker = el("label", undefined, "ap-course-picker");
    picker.append(el("span", "Switch AP course", "ap-sr"));
    const select = el("select", undefined, "ap-course-select");
    select.setAttribute("aria-label", "Switch AP course");
    groupedCourses().forEach(group => {
      const optgroup = el("optgroup");
      optgroup.setAttribute("label", group.label);
      group.courses.forEach(entry => {
        const option = el("option", entry.shortTitle);
        option.value = entry.id;
        if (entry.id === course.id) option.selected = true;
        optgroup.append(option);
      });
      select.append(optgroup);
    });
    select.value = course.id;
    select.addEventListener("change", () => {
      const next = A.route(select.value);
      if (next) window.location.hash = next;
    });
    picker.append(select);
    bar.append(picker);
    const tabs = el("div", undefined, "ap-course-tabs");
    const planLink = link("Course plan", A.route(course.id));
    if (selected.view === "plan") planLink.setAttribute("aria-current", "page");
    tabs.append(planLink);
    if (A.prepOf(course)) {
      const prepLink = link("Exam prep", A.route(course.id, "prep"));
      if (selected.view === "prep" || selected.view === "guide") prepLink.setAttribute("aria-current", "page");
      tabs.append(prepLink);
    }
    if (referenceEntry(course)) {
      const refLinkNode = link(A.referenceLabel(course), A.route(course.id, "reference"));
      if (selected.view === "reference") refLinkNode.setAttribute("aria-current", "page");
      tabs.append(refLinkNode);
    }
    const weekly = weeklyHref(course, 1);
    if (weekly) tabs.append(link("Weekly work", weekly));
    bar.append(tabs);
    navigation.replaceChildren(bar);
  }

  function examFormat(course) {
    const exam = course.exam;
    const node = disclosure("Exam format (" + exam.effective + ")", "ap-notes ap-exam");
    const table = el("table", undefined, "ap-table");
    const head = el("tr"); ["Section", "Questions", "Minutes", "Calculator"].forEach(h => { const th = el("th", h); th.scope = "col"; head.append(th); });
    const thead = el("thead"); thead.append(head); table.append(thead);
    const body = el("tbody");
    exam.sections.forEach(section => section.parts.forEach(part => {
      const row = el("tr"); const th = el("th", "Section " + section.id + (section.parts.length > 1 ? " Part " + part.id : "") + ": " + (part.title || section.title) + " (" + (part.weight || section.weight) + ")"); th.scope = "row";
      row.append(th, el("td", String(part.questions)), el("td", String(part.minutes)), el("td", A.calculatorLabel(part.calculator))); body.append(row);
    }));
    table.append(body);
    node.append(table, list([...exam.notes, exam.calculator, exam.reference, exam.delivery]));
    const credit = el("p", "Checked " + exam.checked + ". Source: ", "weekly-meta"); credit.append(externalLink(source(exam.sourceId))); node.append(credit);
    return node;
  }
  function references(unit) {
    const node = disclosure("Framework topics", "high-school-standards");
    const items = el("ul");
    unit.standards.forEach(id => {
      const entry = standard(id);
      const item = el("li");
      item.append(el("span", id + (entry ? " · " + entry.label : ""), entry && entry.kind === "editorial-objective" ? "ap-editorial" : ""));
      if (entry && entry.kind === "editorial-objective") item.append(el("small", " (Editorial objective)"));
      items.append(item);
    });
    node.append(items); return node;
  }
  function weekList(course, unit) {
    const node = disclosure("Weeks " + unit.startWeek + "–" + unit.endWeek, "ap-weeks");
    const items = el("ol", undefined, "ap-week-list");
    course.schedule.filter(entry => entry.unitId === unit.id).forEach(entry => {
      const li = el("li"); li.setAttribute("value", String(entry.week));
      const href = weeklyHref(course, entry.week);
      const label = "Week " + entry.week + ": " + entry.title;
      li.append(href ? link(label, href) : el("span", label));
      const marks = [entry.investigation ? "paper investigation" : "", entry.assessment === "practice-exam" ? "practice exam" : entry.assessment ? "unit test" : ""].filter(Boolean);
      if (marks.length) li.append(el("span", " · " + marks.join(" · "), "weekly-meta"));
      items.append(li);
    });
    node.append(items); return node;
  }
  function courseSources(course) {
    if (Array.isArray(course.sourceIds) && course.sourceIds.length) {
      return course.sourceIds.map(source).filter(Boolean);
    }
    return (plan.sources || []).filter(s => s.id.endsWith(course.id) || s.id.startsWith("ced-" + course.id));
  }
  function renderPlan(course) {
    const article = el("article", undefined, "high-school-course ap-course");
    const header = el("header");
    const title = el("h2", course.title); title.id = "apHeading"; title.tabIndex = -1;
    header.append(el("p", "36 weeks · Course plan", "weekly-meta"), title, el("p", course.summary));
    const tools = el("div", undefined, "reader-actions ap-print-tools");
    const weekly = weeklyHref(course, 1);
    if (weekly) {
      tools.append(link("Open weekly work →", weekly));
      if (available(course, "practice-exam")) tools.append(link("Practice exam", A.route(course.id, "student", "practice-exam")));
      if (A.prepOf(course)) tools.append(link("Exam prep", A.route(course.id, "prep")));
    } else if (!A.hasWeekly(course)) {
      if (A.prepOf(course)) tools.append(link("Exam prep →", A.route(course.id, "prep"), "ap-primary-cta"));
      if (available(course, "practice-exam")) tools.append(link("Practice exam", A.route(course.id, "student", "practice-exam")));
    } else {
      tools.append(el("span", "Weekly work is being prepared.", "weekly-meta"));
      if (available(course, "practice-exam")) tools.append(link("Practice exam", A.route(course.id, "student", "practice-exam")));
      if (A.prepOf(course)) tools.append(link("Exam prep", A.route(course.id, "prep")));
    }
    if (referenceEntry(course)) tools.append(link(A.referenceLabel(course), A.route(course.id, "reference")));
    tools.append(button("Print plan", () => printReady()));
    header.append(tools);
    const notice = course.labNote || course.notice;
    if (notice) header.append(el("p", notice, "ap-note"));
    header.append(scoreNote(), examFormat(course));
    article.append(header);
    const peWeek = course.schedule.find(e => e.assessment === "practice-exam");
    H.pacedUnits(course).forEach(unit => {
      const node = el("details", undefined, "high-school-unit"); node.id = "ap-unit-" + unit.id;
      const summary = el("summary");
      summary.append(el("span", "Weeks " + unit.startWeek + "–" + unit.endWeek, "high-school-unit-week"), el("span", (unit.unit ? "Unit " + unit.unit + ": " : "") + unit.title, "high-school-unit-title"));
      const body = el("div", undefined, "high-school-unit-body");
      body.append(el("p", unit.focus));
      if (unit.assessed === false) body.append(el("p", "Not assessed on the AP® exam", "weekly-meta"));
      else if (unit.mcWeight) body.append(el("p", "Exam multiple-choice weighting: " + unit.mcWeight, "weekly-meta"));
      body.append(block("Goals", unit.learning));
      const teaching = disclosure("Teaching and practice"); teaching.append(block("Coursework", unit.activities), block("Check understanding", unit.evidence), block("Next connection", unit.bridge));
      body.append(teaching, weekList(course, unit), references(unit));
      const testLabel = unit.test === "practice-exam"
        ? (peWeek ? "Practice exam (week " + peWeek.week + ")" : "Practice exam")
        : "Unit test (week " + unit.endWeek + ")";
      body.append(assessmentLinks(course, unit.test, testLabel));
      const links = el("div", undefined, "weekly-links");
      const start = weeklyHref(course, unit.startWeek); if (start) links.append(link("Start week " + unit.startWeek, start));
      links.append(link("Link to unit", A.route(course.id, "unit", unit.id))); body.append(links);
      node.append(summary, body); article.append(node);
    });
    const notes = disclosure("Scope and starting points", "high-school-notes");
    notes.append(el("p", course.scopeNote), block("Starting points", course.prerequisites));
    if (Array.isArray(course.prerequisiteLinks) && course.prerequisiteLinks.length) {
      const p = el("p", "Related plans: ");
      course.prerequisiteLinks.forEach((entry, i) => { if (i) p.append(document.createTextNode(" · ")); p.append(link(entry.label, entry.href)); });
      notes.append(p);
    }
    notes.append(block("Course goals", course.outcomes), block("After this course", course.nextStep), block("Calculators and references", [course.calculatorNote, course.referenceNote]));
    article.append(notes);
    const sources = disclosure("Sources and alignment notes", "high-school-notes high-school-sources");
    sources.append(el("p", "Topic numbers and titles identify alignment with College Board's course framework. They are references, not a claim of authorization or endorsement."));
    courseSources(course).forEach(entry => {
      const p = el("p"); p.append(externalLink(entry), document.createTextNode(" · " + entry.edition + ". Checked " + entry.accessed + ". " + entry.note)); sources.append(p);
    });
    article.append(sources);
    return article;
  }

  function assessmentTools(course, selected, entry) {
    const tools = el("div", undefined, "reader-actions ap-print-tools");
    const unit = course.units.find(u => u.test === selected.assessmentId);
    tools.append(unit ? link("← " + course.shortTitle + " plan", A.route(course.id, "unit", unit.id)) : link("← Exam preparation", A.route(course.id, "prep")));
    const copies = el("nav", undefined, "ap-copies"); copies.setAttribute("aria-label", "Copy");
    [["student", "Student copy"], ["key", "Answer key"]].forEach(([copy, label]) => {
      const a = link(label, A.route(course.id, copy, selected.assessmentId)); if (selected.copy === copy) a.setAttribute("aria-current", "page"); copies.append(a);
    });
    tools.append(copies, button(selected.copy === "key" ? "Print answer key" : "Print student copy", () => printReady()));
    return tools;
  }
  async function load(file) {
    if (!cache.has(file)) {
      const pending = fetch(file).then(response => {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      });
      cache.set(file, pending);
      pending.catch(() => { if (cache.get(file) === pending) cache.delete(file); });
    }
    return cache.get(file);
  }
  async function renderAssessment(course, selected, token) {
    const entry = available(course, selected.assessmentId);
    const wrap = el("div", undefined, "ap-assessment");
    wrap.append(assessmentTools(course, selected, entry));
    if (!entry) {
      const title = el("h2", assessmentName(course, selected.assessmentId)); title.id = "apHeading"; title.tabIndex = -1;
      wrap.append(title, el("p", "This assessment is being prepared."));
      return wrap;
    }
    const doc = await load(entry.file);
    const ref = referenceEntry(course);
    const reference = ref && selected.copy === "student" ? await load(ref.file) : null;
    if (token !== request) return null;
    const context = course.title;
    if (selected.copy === "key") {
      wrap.append(R.key(A.keyCopy(doc), { context, course,
        topicLabel: id => { const s = standard(id); return s ? s.label : ""; },
        unitTitle: n => { const u = course.units.find(unit => unit.unit === n); return u ? u.title : ""; } }));
    } else wrap.append(R.booklet(A.studentCopy(doc), { context, course, reference }));
    return wrap;
  }
  async function renderReference(course, token) {
    const entry = referenceEntry(course);
    const wrap = el("div", undefined, "ap-assessment");
    const tools = el("div", undefined, "reader-actions ap-print-tools");
    tools.append(link("← " + course.shortTitle + " plan", A.route(course.id)), button("Print reference", () => printReady()));
    wrap.append(tools);
    if (!entry) {
      const title = el("h2", A.referenceLabel(course) || "Course reference"); title.id = "apHeading"; title.tabIndex = -1;
      wrap.append(title, el("p", "This reference is being prepared."), el("p", course.referenceNote));
      return wrap;
    }
    const ref = await load(entry.file);
    if (token !== request) return null;
    wrap.append(R.referenceSheet(ref, { note: course.referenceNote }));
    return wrap;
  }

  // Exam preparation: how to use it, review plans, practice exams, mixed
  // sets, the free-response workshop, unit reviews and strategy guides.
  function section(title, intro) {
    const node = el("section", undefined, "ap-prep-section");
    node.append(el("h3", title));
    if (intro) node.append(el("p", intro, "ap-prep-intro"));
    return node;
  }
  function copyLinks(course, id) {
    const node = el("span", undefined, "ap-prep-copies");
    const entry = available(course, id);
    if (!entry) { node.append(el("span", "in preparation", "weekly-meta")); return node; }
    node.append(link("Student copy", A.route(course.id, "student", id)), document.createTextNode(" · "), link("Answer key", A.route(course.id, "key", id)));
    node.append(el("span", " · " + [entry.mc ? entry.mc + " MC" : "", entry.fr ? entry.fr + " FR" : "", entry.minutes + " min"].filter(Boolean).join(", "), "weekly-meta"));
    return node;
  }
  function guideLink(course, id, fallback) {
    const entry = guideEntry(course, id);
    return entry ? link(entry.title, A.route(course.id, "guide", id)) : el("span", fallback + " (in preparation)");
  }
  function duration(minutes) {
    const hours = Math.floor(minutes / 60), rest = minutes % 60;
    return [hours ? hours + (hours === 1 ? " hour" : " hours") : "", rest ? rest + " minutes" : ""].filter(Boolean).join(" ");
  }
  // Timing and calculator sentences come from the exam block and blueprints, never fixed text.
  function prepIntros(course) {
    const parts = course.exam.sections.flatMap(s => s.parts);
    const total = parts.reduce((n, p) => n + p.minutes, 0);
    const mixed = course.blueprints.mixedSet, set = course.blueprints.frSet;
    const count = mixed ? mixed.parts.reduce((n, p) => n + p.questions, 0) : 0;
    const calculator = policy => policy === "none" ? "without a calculator"
      : policy === "four-function" ? "with a four-function calculator"
      : policy === "scientific" ? "with a four-function or scientific calculator"
      : policy === "graphing" ? "with a graphing calculator" : "with a calculator";
    const calcPhrase = parts.every(p => p.calculator === "none") ? "without a calculator"
      : parts.every(p => p.calculator === "four-function") ? "with a four-function calculator throughout"
      : parts.every(p => p.calculator === "scientific") ? "with a four-function or scientific calculator throughout"
      : parts.every(p => p.calculator === "graphing") ? "with a graphing calculator throughout"
      : parts.every(p => p.calculator === "any") ? "with a calculator throughout"
      : "with the calculator only in the parts that allow it";
    const refNote = A.referenceId(course) ? " and the " + A.referenceLabel(course).toLowerCase() + " printed at the end of the student copy." : ".";
    const minutesByType = set ? A.frTypeMinutes(course, set) : null;
    const pace = !set ? "15 minutes a question"
      : minutesByType ? "its printed time (" + Object.keys(minutesByType).map(type => minutesByType[type] + " minutes a " + A.frTypeLabel(type, course) + " question").join(", ") + ", inside the suggested times printed on the practice exams)"
      : set.minutesPerQuestion + " minutes a question";
    return {
      exams: "Each form follows the " + course.exam.effective + " format and takes " + duration(total) + ". Take it in one sitting, or Section I and Section II on separate days, " + calcPhrase + refNote,
      mixed: mixed ? count + " questions from across the course at the exam's pace: " + mixed.parts.map(p => p.questions + " " + calculator(p.calculator) + " in " + p.minutes + " minutes").join(", then ") + ". Mixing makes you choose the method, which practising one topic at a time never asks." : "",
      workshop: "One guide and one practice set for each kind of task the free-response section asks for. Read the guide, do the set at " + pace + ", then score it with the rubric.",
    };
  }
  function renderPrep(course) {
    const prep = A.prepOf(course);
    const intros = prepIntros(course);
    const article = el("article", undefined, "ap-prep");
    const header = el("header");
    const title = el("h2", prep.title + ": " + course.shortTitle); title.id = "apHeading"; title.tabIndex = -1;
    header.append(el("p", course.title, "weekly-meta"), title, el("p", prep.summary));
    const tools = el("div", undefined, "reader-actions ap-print-tools");
    tools.append(link("← " + course.shortTitle + " plan", A.route(course.id)), button("Print this page", () => printReady()));
    header.append(tools);
    const notice = course.labNote || course.notice;
    if (notice) header.append(el("p", notice, "ap-note"));
    header.append(scoreNote());
    article.append(header);
    const steps = section("How to use it");
    const ordered = el("ol", undefined, "ap-prep-steps"); prep.steps.forEach(text => ordered.append(el("li", text)));
    steps.append(ordered); article.append(steps);
    const plans = section("Review plans", "Each plan spaces the work so every unit comes back more than once. Line up its last week with your exam date.");
    prep.plans.forEach(entry => {
      const node = disclosure(entry.title, "ap-plan");
      node.append(el("p", entry.summary));
      const listNode = el("ol", undefined, "ap-sessions");
      entry.sessions.forEach(sessionEntry => {
        const li = el("li", undefined, "ap-session");
        li.append(el("h4", sessionEntry.label + ": " + sessionEntry.title));
        const tasks = el("ul", undefined, "ap-tasks");
        sessionEntry.tasks.forEach(task => {
          const item = el("li");
          const href = task.ref ? refLink(course, task.ref) : "";
          item.append(href ? link(task.text, href) : el("span", task.text));
          tasks.append(item);
        });
        li.append(tasks); listNode.append(li);
      });
      node.append(listNode); plans.append(node);
    });
    article.append(plans);
    const exams = section("Full-length practice exams", intros.exams);
    const examList = el("ul", undefined, "ap-prep-list");
    prep.exams.forEach(entry => { const li = el("li"); li.append(el("strong", entry.label), el("span", ". " + entry.note + " "), copyLinks(course, entry.id)); examList.append(li); });
    exams.append(examList); article.append(exams);
    const mixed = section("Mixed sets", intros.mixed);
    const mixedList = el("ul", undefined, "ap-prep-list");
    prep.mixed.forEach(id => { const li = el("li"); li.append(el("strong", "Mixed set " + id.slice(6)), document.createTextNode(" "), copyLinks(course, id)); mixedList.append(li); });
    mixed.append(mixedList); article.append(mixed);
    const workshop = section("Free-response workshop", intros.workshop);
    const workshopList = el("ul", undefined, "ap-prep-list");
    prep.workshop.forEach(id => { const li = el("li"); li.append(guideLink(course, id, id), el("span", " · Practice set: ", "ap-prep-label"), copyLinks(course, id)); workshopList.append(li); });
    workshop.append(workshopList); article.append(workshop);
    const reviews = section("Unit reviews", "Each review starts with checks to answer before you look anything up, then summarizes what to know.");
    const reviewList = el("ul", undefined, "ap-prep-list");
    prep.reviews.forEach(id => {
      const unit = course.units.find(u => "review-u" + u.unit === id);
      const li = el("li"); li.append(guideLink(course, id, "Unit " + (unit ? unit.unit + ": " + unit.title : id)));
      const entry = guideEntry(course, id);
      if (entry) li.append(el("span", " · " + entry.checks + " checks · about " + entry.minutes + " min", "weekly-meta"));
      if (unit && available(course, unit.test)) li.append(document.createTextNode(" · "), link("Unit " + unit.unit + " test", A.route(course.id, "student", unit.test)));
      reviewList.append(li);
    });
    reviews.append(reviewList); article.append(reviews);
    const strategy = section("Exam strategy");
    const strategyList = el("ul", undefined, "ap-prep-list");
    prep.strategy.forEach(id => { const li = el("li"); li.append(guideLink(course, id, id)); const entry = guideEntry(course, id); if (entry) li.append(el("span", " · " + entry.summary, "ap-prep-summary")); strategyList.append(li); });
    strategy.append(strategyList); article.append(strategy);
    article.append(examFormat(course));
    return article;
  }
  async function renderGuide(course, selected, token) {
    const entry = guideEntry(course, selected.guideId);
    const wrap = el("div", undefined, "ap-assessment ap-guide-view");
    const tools = el("div", undefined, "reader-actions ap-print-tools");
    tools.append(link("← Exam preparation", A.route(course.id, "prep")), button("Print guide", () => printReady()));
    wrap.append(tools);
    if (!entry) {
      const title = el("h2", "Exam-prep guide"); title.id = "apHeading"; title.tabIndex = -1;
      wrap.append(title, el("p", "This guide is being prepared."));
      return wrap;
    }
    const doc = await load(entry.file);
    if (token !== request) return null;
    wrap.append(R.guide(doc, { context: course.title, href: ref => refLink(course, ref) }));
    return wrap;
  }

  async function render(focus) {
    const token = ++request;
    const selected = A.resolve(plan, window.location.hash);
    renderCourseNav(selected);
    document.body.dataset.view = selected.view;
    let node;
    container.setAttribute("aria-busy", "true");
    // Remove the previous copy before any network wait: a student route must
    // never leave an earlier answer key visible or available to print.
    container.replaceChildren(el("p", "Loading…"));
    try {
      if (selected.view === "hub") node = renderHub(selected.group);
      else if (selected.view === "plan") node = renderPlan(selected.course);
      else if (selected.view === "reference") node = await renderReference(selected.course, token);
      else if (selected.view === "prep") node = renderPrep(selected.course);
      else if (selected.view === "guide") node = await renderGuide(selected.course, selected, token);
      else node = await renderAssessment(selected.course, selected, token);
    } catch (error) {
      if (token !== request) return;
      node = el("p", "This document could not be loaded. Check the connection and reload the page.");
    }
    if (token !== request || !node) return;
    container.replaceChildren(node);
    container.setAttribute("aria-busy", "false");
    const guide = selected.view === "guide" ? guideEntry(selected.course, selected.guideId) : null;
    const groupInfo = selected.group ? A.GROUPS.find(g => g.id === selected.group) : null;
    const name = !selected.course ? plan.track.title + (groupInfo ? " · " + groupInfo.label : "")
      : selected.course.title + (selected.view === "assessment" ? " · " + assessmentName(selected.course, selected.assessmentId) + " · " + (selected.copy === "key" ? "Answer key" : "Student copy")
        : selected.view === "reference" ? " · " + A.referenceLabel(selected.course)
        : selected.view === "prep" ? " · Exam preparation"
        : selected.view === "guide" ? " · " + (guide ? guide.title : "Exam-prep guide") : "");
    document.title = name + " — Liminal";
    status.classList.toggle("weekly-sr", !selected.invalid);
    status.textContent = (selected.invalid ? "That link was not recognized. Showing " : "Showing ") + name + ".";
    if (selected.unitId) {
      const unit = document.getElementById("ap-unit-" + selected.unitId);
      if (unit) { unit.open = true; unit.querySelector("summary").focus(); unit.scrollIntoView({ block: "start" }); }
    } else if (focus) { const heading = document.getElementById("apHeading"); if (heading) heading.focus(); }
  }
  // Print opens plan disclosures. Reference notes and the required footer
  // finish the final column flow, without becoming a separate credit page.
  let printDisclosures = [];
  let restoreFooter = null;
  window.addEventListener("beforeprint", () => {
    if (restoreFooter) restoreFooter();
    restoreFooter = null;
    printDisclosures = [...container.querySelectorAll("details:not([open])")];
    printDisclosures.forEach(node => { node.open = true; });
    const flow = [...container.querySelectorAll(".ap-reference-body")].at(-1);
    const footer = document.querySelector("body > footer");
    if (flow && footer) {
      const parent = footer.parentNode, next = footer.nextSibling;
      flow.append(footer); footer.classList.add("worksheet-footer");
      restoreFooter = () => { parent.insertBefore(footer, next); footer.classList.remove("worksheet-footer"); };
    }
  });
  window.addEventListener("afterprint", () => {
    printDisclosures.forEach(node => { node.open = false; }); printDisclosures = [];
    if (restoreFooter) restoreFooter();
    restoreFooter = null;
  });
  window.addEventListener("hashchange", () => render(true));
  document.getElementById("apBrowser").hidden = false;
  render(false);
})();
