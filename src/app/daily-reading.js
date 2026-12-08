/* Nightly readings: routing, loading and the reader. Views: Year (with
   Tonight), a school night, a calendar date, one reading by id, a month of
   the date calendar, and the multi-level day print. Every decision comes
   from lib/ (daily-reading, reading-calendar, reading-library,
   reading-level); this file builds the DOM, as text. */
(function () {
  "use strict";
  const D = window.LiminalDailyReading, Cal = window.LiminalReadingCalendar, Lib = window.LiminalReadingLibrary, LL = window.LiminalReadingLevel;
  const R = window.LiminalDailyReadingRender, B = window.LiminalDailyReadingBrowse, M = window.LiminalDailyReadingCalendar, P = window.LiminalDailyReadingPrint, C = window.LiminalReaderControls;
  const $ = id => document.getElementById(id);
  const status = $("dailyStatus"), reader = $("dailyReader"), container = $("dailyContent"), browsePanel = $("dailyBrowse");
  const monthPanel = $("dailyMonth"), printPanel = $("dailyPrint"), crumbList = $("dailyCrumbList");
  const gradeSelect = $("dailyGrade"), weekSelect = $("dailyWeek"), daySelect = $("dailyDay"), dateInput = $("dailyDate");
  const weekField = $("dailyWeekField"), dayField = $("dailyDayField"), dateField = $("dailyDateField");
  const browseGrade = $("dailyBrowseGrade"), monthGrade = $("dailyMonthGrade"), monthSelect = $("dailyMonthSelect"), monthYear = $("dailyMonthYear");
  const printFooter = $("dailyPrintFooter"), toolbar = $("dailyToolbar"), topNav = $("dailyNavigation"), dateTodayLink = $("dailyDateToday");
  let index, request = 0, preservePickerFocus = false, inFlight = null, topNavigation, pendingNavigation = null, shownTitle = null;
  let packetShown = null, remembered = null, shownDate = null, dateTyping = false;
  const more = C.menu("More", "reader-more", { wideLabel: "Print & more" });
  $("dailyMore").append(more.element);
  // Generate PDF typesets the reading shown, in the packet style
  // (lib/reading-tex.js), in this browser (app/pdf-action.js; see
  // docs/printing.md). It lives in the More menu; its progress shows under
  // the toolbar. Without the typesetter the button is disabled and the menu
  // says why.
  const T = window.LiminalReadingTeX, A = window.LiminalPdfAction;
  let pdfJob = null;
  const pdf = T && A ? A.control({ prepare: () => pdfJob && { ...T.nightTeX(pdfJob.entry), filename: pdfJob.filename } }) : null;
  const pdfLine = R.el("p", undefined, "daily-pdf");
  if (pdf && pdf.available) { pdfLine.append(pdf.status, " ", pdf.credits); toolbar.after(pdfLine); }

  // ---- Loading ----
  // One main load at a time: a newer choice cancels the download it
  // supersedes. `current` is the request the load belongs to: a view that
  // has itself been superseded (it was still waiting for a calendar, say)
  // gets an AbortError instead of cancelling the newer view's download.
  // Supporting files (browse lists, calendars, library records) are cached
  // promises shared by every view.
  async function load(path, current) {
    if (current !== request) throw new DOMException("Superseded", "AbortError");
    if (inFlight) inFlight.abort();
    const controller = inFlight = new AbortController();
    try {
      const response = await fetch(path, { signal: controller.signal });
      if (!response.ok) throw new Error("Unavailable");
      return await response.json();
    } finally { if (inFlight === controller) inFlight = null; }
  }
  const cache = new Map();
  function getJson(path) {
    if (!path) return Promise.reject(new Error("No path"));
    if (!cache.has(path)) cache.set(path, fetch(path).then(response => { if (!response.ok) throw new Error("Unavailable"); return response.json(); })
      .catch(error => { cache.delete(path); throw error; }));
    return cache.get(path);
  }
  async function browseData(grade) {
    const data = await getJson(D.browseFile(grade));
    if (data.schemaVersion !== 1 || data.grade !== grade || !Array.isArray(data.nights) || !Array.isArray(data.progression)) throw new Error("Browse mismatch");
    return data;
  }
  async function calendarData(grade) {
    const calendar = await getJson(D.calendarFile(grade));
    if (calendar.schemaVersion !== 2 || calendar.grade !== grade || !Array.isArray(calendar.sets) || !calendar.sets.length) throw new Error("Calendar mismatch");
    return calendar;
  }

  // ---- Remembered place (this browser only; never required) ----
  function readRemembered() { try { return D.parseRemembered(window.localStorage.getItem(D.STORAGE_KEY)); } catch (_) { return null; } }
  function saveRemembered(selected) {
    if (selected.invalid) return; // An unrecognized link never replaces the remembered place.
    remembered = D.remember(remembered, selected);
    try { window.localStorage.setItem(D.STORAGE_KEY, JSON.stringify(remembered)); } catch (_) { /* Private mode or storage off: nothing is remembered. */ }
  }
  // The reading-level plan, when this browser has one, names tonight's
  // night. Its bundle (night titles, which place stretch nights) loads only then.
  let planBundle = null;
  function bundle() {
    if (window.LIMINAL_READING_LEVEL) return Promise.resolve(window.LIMINAL_READING_LEVEL);
    return planBundle = planBundle || new Promise((resolve, reject) => {
      const script = document.createElement("script"); script.src = "content/reading-level.js";
      script.onload = () => window.LIMINAL_READING_LEVEL ? resolve(window.LIMINAL_READING_LEVEL) : reject(new Error("No bundle"));
      script.onerror = () => { planBundle = null; reject(new Error("No bundle")); }; document.head.append(script);
    });
  }
  async function planNight(today) {
    try {
      if (!LL) return null;
      const raw = window.localStorage.getItem(LL.STORAGE_KEY), state = raw ? LL.parseState(raw) : null;
      if (!state || !state.plan || state.plan.complete) return null;
      const data = await bundle();
      const plan = LL.makePlan({ ...state.plan, libraryLevels: data.library.map(entry => entry.level), titles: Object.fromEntries(data.library.map(entry => [entry.level, entry.nights])) });
      return LL.nightOn(plan, today);
    } catch (_) { return null; }
  }

  // ---- Page furniture ----
  function announce(message, visible = false) { status.textContent = message; status.classList.toggle("daily-sr", !visible); }
  function button(label, action, className) { const node = R.el("button", label, className); node.type = "button"; node.addEventListener("click", action); return node; }
  function option(label, value) { const node = R.el("option", label); node.value = value; return node; }
  function showOnly(name) {
    if (!printPanel.hidden && name !== "print") P.cancel();
    document.body.dataset.readingView = name;
    browsePanel.hidden = name !== "browse"; reader.hidden = !["read", "date", "reading"].includes(name);
    monthPanel.hidden = name !== "month"; printPanel.hidden = name !== "print";
    if (name !== "read" && name !== "date" && name !== "reading") { printFooter.textContent = ""; packetShown = null; clearPdf(); }
    weekField.hidden = dayField.hidden = name !== "read"; dateField.hidden = name !== "date";
    dateTodayLink.hidden = true;
  }
  // One breadcrumb names the place; the last item is the current page.
  function crumbs(items) {
    const all = [{ label: "Readings", href: "daily-reading.html" }, ...items];
    crumbList.replaceChildren(...all.map((item, i) => {
      const li = R.el("li"), current = i === all.length - 1;
      if (item.href && !current) li.append(R.link(item.label, item.href));
      else { const span = R.el("span", item.label); if (current) span.setAttribute("aria-current", "page"); li.append(span); }
      return li;
    }));
  }
  function setTitle(parts) { shownTitle = null; document.title = D.documentTitle(parts); }
  function gradeOptions(select, short) {
    select.replaceChildren(...index.grades.map(course => {
      const choice = option(short ? D.gradeKey(course.grade).toUpperCase() : D.gradeLabel(course.grade), D.gradeKey(course.grade));
      choice.setAttribute("aria-label", D.gradeLabel(course.grade)); return choice;
    }));
  }
  function today() { return Cal.today(); }
  // Every date has a reading once a level has a calendar (the index says
  // which do), so no view promises a date before loading anything.
  function hasReading(grade, date) { return D.calendarHas(index, grade, date); }

  // ---- The More menu: secondary actions for the reading shown ----
  // A view with nothing to offer here (today's notice, say) hides the menu.
  function renderMenuItem(item) {
    if (item.node) return [item.node, ...(item.after ? [item.after] : [])];
    const node = item.href ? R.link(item.label, item.href) : button(item.label, item.run);
    if (item.disabled) node.disabled = true;
    return [node];
  }
  function menuItems(groups) {
    const normalized = groups.filter(Boolean).map(entry => Array.isArray(entry.items)
      ? { heading: entry.heading, items: entry.items.filter(Boolean) }
      : { heading: null, items: [entry] }).filter(group => group.items.length);
    const nodes = [];
    normalized.forEach((group, i) => {
      if (group.heading) {
        const heading = R.el("p", group.heading, "reader-more-group" + (i > 0 ? " reader-more-sep" : ""));
        heading.setAttribute("role", "presentation");
        nodes.push(heading);
      } else if (i > 0 && nodes.length) {
        const sep = R.el("div", undefined, "reader-more-divider");
        sep.setAttribute("role", "separator");
        nodes.push(sep);
      }
      group.items.forEach(item => nodes.push(...renderMenuItem(item)));
    });
    more.panel.replaceChildren(...nodes);
    more.element.hidden = !nodes.length;
    if (!nodes.length) more.element.open = false;
  }
  // The PDF control for the reading shown; a new reading cancels a PDF in progress.
  function pdfItem() {
    if (!pdf) return null;
    pdf.button.disabled = !pdf.available || !pdfJob;
    const after = pdf.available ? null : R.el("p", undefined, "reader-more-note");
    if (after) after.append(pdf.status);
    return { node: pdf.button, after };
  }
  function clearPdf() { if (pdf) pdf.cancel(); pdfJob = null; }
  function printStudent() { if (!packetShown) return; window.print(); }
  function printAdult() {
    if (!packetShown) return;
    // The adult copy prints the discussion help and "Before you read".
    const toggle = container.querySelector(".daily-help-toggle"), wasOpen = toggle && toggle.getAttribute("aria-expanded") === "true";
    const before = container.querySelector(".daily-before"), beforeOpen = before && before.open;
    if (toggle && !wasOpen) toggle.click();
    if (before) before.open = true;
    document.body.classList.add("daily-print-adult");
    const done = () => {
      document.body.classList.remove("daily-print-adult");
      if (toggle && !wasOpen && toggle.getAttribute("aria-expanded") === "true") toggle.click();
      if (before) before.open = beforeOpen;
      window.removeEventListener("afterprint", done);
    };
    window.addEventListener("afterprint", done); window.print();
  }
  function download(packet) {
    if (!packet) return;
    const css = [...document.styleSheets].filter(sheet => /\/(tokens|home|daily-reading|brand|reading-print)\.css(?:\?|$)/.test(sheet.href || ""))
      .map(sheet => { try { return [...sheet.cssRules].map(rule => rule.cssText).join("\n"); } catch (_) { return ""; } }).join("\n");
    const href = new URL("daily-reading.html" + window.location.hash, window.location.href).href;
    const fontLicense = document.querySelector('meta[name="font-license"]').content;
    const doc = R.exportDocument(packet, css, href, fontLicense), html = "<!doctype html>\n" + doc.documentElement.outerHTML;
    const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" })), anchor = R.link("Download reading", url);
    anchor.download = "liminal-" + packet.day.id + (packet.date ? "-" + packet.date : "") + "-student.html"; document.body.append(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000); announce("Downloaded the student copy of this reading, without discussion help.");
  }
  function documentActions(printExtra = [], jumpItems = []) {
    return [
      { heading: "Print & save", items: [
        pdfItem(),
        { label: "Print student copy", run: printStudent, disabled: !packetShown },
        { label: "Print adult copy (with help)", run: printAdult, disabled: !packetShown },
        { label: "Download student copy (HTML)", run: () => download(packetShown), disabled: !packetShown },
        ...printExtra,
      ] },
      { heading: "Jump to", items: jumpItems },
    ];
  }

  // ---- Sequence navigation (top keeps focus and position; bottom returns to the top) ----
  reader.addEventListener("click", event => {
    const link = event.target.closest("a[data-reader-step]");
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    pendingNavigation = { href: link.hash, step: link.dataset.readerStep, top: toolbar.contains(link), y: toolbar.getBoundingClientRect().top };
  });
  function takeMovement() { const movement = pendingNavigation && pendingNavigation.href === window.location.hash ? pendingNavigation : null; pendingNavigation = null; return movement; }
  function topNavigationOf(options) {
    topNavigation = C.navigation({ compact: true, steps: ["previous", "next"], ...options }, topNavigation);
    if (!topNavigation.parentElement) topNav.append(topNavigation);
    return topNavigation;
  }
  function afterRender(movement, focus) {
    if (movement) {
      if (movement.top) window.scrollBy({ top: toolbar.getBoundingClientRect().top - movement.y, behavior: "instant" });
      else { toolbar.scrollIntoView({ block: "start", behavior: "instant" }); C.focusNavigation(topNavigation, movement.step); }
    } else if (focus) {
      const heading = $("dailyHeading"); if (heading) heading.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  function busy(on) {
    container.setAttribute("aria-busy", String(on));
    if (on) clearPdf();
    for (const control of more.panel.querySelectorAll("button")) if (on) control.disabled = true;
  }

  // ---- Cross-references ("Around this reading") ----
  // Built after the reading shows, from the library and calendar records;
  // each part appears only when its data exists.
  function relatedSection() { const section = R.el("section", undefined, "daily-related"); section.setAttribute("aria-label", "Around this reading"); section.hidden = true; return section; }
  function relatedGroup(section, heading, links) {
    if (!links.length) return;
    const group = R.el("div", undefined, "daily-related-group"), list = R.el("ul");
    links.forEach(item => {
      const li = R.el("li"), anchor = R.link("", item.href);
      anchor.className = "daily-related-link";
      anchor.append(R.el("span", item.label, "daily-related-title"));
      if (item.note) {
        const cleanNote = item.note.replace(/^\s*·\s*/, "").replace(/^\((.*)\)$/, "$1");
        anchor.append(R.el("span", cleanNote, "daily-related-note"));
      }
      li.append(anchor);
      list.append(li);
    });
    group.append(R.el("h2", heading), list); section.append(group); section.hidden = false;
  }
  async function fillRelated(section, { grade, reading, source, current, date: shown }) {
    const work = source && source.library && Lib.validWorkId(source.library) ? source.library : null;
    const place = [];
    if (work) place.push({ label: "Read it in the full work", href: Lib.fullWorkHref(work, reading), note: "(" + source.title + ")" });
    if (reading.week && D.hasCalendar(index, grade)) {
      try {
        // On a date page the reading's own date is already shown; name the next one.
        const from = shown && shown >= today() ? Cal.addDays(shown, 1) : today(), date = Cal.nextDateOf(await calendarData(grade), reading.id, from);
        const holiday = Cal.holidayOn(date);
        if (date && current()) place.push({ label: "On the date calendar: " + Cal.longDate(date) + (holiday ? " (" + holiday.name + ")" : ""), href: "daily-reading.html" + D.dateRoute(grade, date) });
      } catch (_) { /* The calendar is optional here. */ }
    }
    if (!current()) return;
    relatedGroup(section, "This reading elsewhere", place);
    if (!work) return;
    try {
      const [meta, library] = await Promise.all([getJson(Lib.metaFile(work)), getJson(Lib.INDEX_FILE).catch(() => null)]);
      if (!current()) return;
      const others = Lib.related(meta, reading.id), here = (meta.uses || []).findIndex(use => use.id === reading.id);
      // The readings nearest this passage in the work, any level.
      const nearest = others.map(use => ({ use, distance: Math.abs((meta.uses || []).indexOf(use) - here) })).sort((a, b) => a.distance - b.distance).slice(0, 6)
        .map(({ use }) => use).sort((a, b) => meta.uses.indexOf(a) - meta.uses.indexOf(b));
      const fromWork = nearest.map(use => ({ label: use.title, href: Lib.useHref(use), note: "· " + Lib.useLabel(use) }));
      if (others.length > nearest.length) fromWork.push({ label: "All " + (others.length + 1) + " readings from this work", href: Lib.href(work) });
      relatedGroup(section, "More from " + source.title, fromWork);
      const author = library && Array.isArray(library.works) ? library.works.filter(item => item.author === source.author && item.id !== work && item.readings > 0) : [];
      relatedGroup(section, "More by " + source.author, author.slice(0, 8).map(item => ({ label: item.title, href: Lib.href(item.id), note: "· " + item.readings + (item.readings === 1 ? " reading" : " readings") })));
    } catch (_) { /* The library record is optional here. */ }
  }

  // ---- Year view ----
  async function browse(selected, focus) {
    const current = ++request;
    showOnly("browse");
    browseGrade.value = D.gradeKey(selected.grade);
    crumbs([{ label: D.gradeLabel(selected.grade) }]);
    const list = $("dailyYear"); list.setAttribute("aria-busy", "true");
    announce("Opening " + D.gradeLabel(selected.grade) + "…");
    // The date calendar opens at this month.
    const monthLink = $("dailyMonthLink"), opens = D.hasCalendar(index, selected.grade);
    monthLink.hidden = !opens;
    if (opens) { monthLink.href = D.monthRoute(selected.grade, today().slice(0, 7)); monthLink.textContent = "Date calendar"; }
    const lastNight = remembered && remembered.night && remembered.night.grade === selected.grade ? remembered.night : null;
    $("dailyPrintLink").href = hasReading(selected.grade, today()) ? D.printRoute({ date: today(), grades: [selected.grade] }) :
      D.printRoute({ week: selected.week || (lastNight ? lastNight.week : 1), day: selected.week ? 1 : lastNight ? lastNight.day : 1, grades: [selected.grade] });
    try {
      const data = await browseData(selected.grade);
      if (current !== request) return;
      // Returning to the year reveals the night just read; the home view and
      // the grade picker only mark it, leaving focus and scroll alone.
      B.show(data, { last: remembered && remembered.night, week: selected.week, focus, reveal: focus && !selected.home });
      setTitle([selected.week ? "Week " + selected.week : null, D.gradeLabel(selected.grade) + " nightly readings"]);
      announce((selected.invalid ? "That link was not recognized. Showing " : "Showing ") + D.gradeLabel(selected.grade) + ": " + data.nights.length + " nights.", selected.invalid);
      saveRemembered(selected);
      tonightCard(current, selected.grade, data.nights);
    } catch (_) {
      if (current !== request) return;
      announce("This grade could not be loaded. Try again, or choose another grade.", true);
    } finally { if (current === request) list.setAttribute("aria-busy", "false"); }
  }
  function tonightSlot({ className, eyebrow, label, title, href }) {
    const anchor = R.link("", href); anchor.className = className;
    const copy = R.el("span", undefined, "daily-tonight-copy");
    if (eyebrow) copy.append(R.el("span", eyebrow, "daily-tonight-eyebrow"));
    copy.append(R.el("span", label, "daily-tonight-label"));
    const titleNode = R.el("span", title || "", "daily-tonight-title");
    titleNode.hidden = !title;
    copy.append(titleNode);
    const arrow = R.el("span", "→", "daily-tonight-arrow");
    arrow.setAttribute("aria-hidden", "true");
    anchor.append(copy, arrow);
    return { anchor, titleNode };
  }
  async function tonightCard(current, activeGrade, activeNights = null) {
    const card = $("dailyTonight"), list = $("dailyTonightList"), when = today();
    const last = remembered && remembered.night;
    const nights = last ? (last.grade === activeGrade && activeNights ? activeNights : await browseData(last.grade).then(data => data.nights).catch(() => null)) : null;
    const plan = await planNight(when);
    if (current !== request) return;
    const entries = D.tonight({ index, state: remembered, planNight: plan, today: when, nights });
    const shortToday = Cal.shortDate(when).replace(/, \d{4}$/, ""), holiday = Cal.holidayOn(when);
    const stripGrade = (text, grade) => grade === activeGrade ? text.replace(D.gradeLabel(grade) + ", ", "") : text;
    list.replaceChildren(...entries.map(entry => {
      const item = R.el("li", undefined, "daily-tonight-" + entry.kind + (entry.next ? " has-next" : ""));
      if (entry.kind === "plan") {
        const tonightPlan = entry.label.startsWith("Tonight");
        const dest = stripGrade(entry.label.replace(/^(?:Tonight|Next) in your plan:\s*/, ""), entry.grade);
        item.append(tonightSlot({ className: "daily-tonight-link", eyebrow: tonightPlan ? "Your plan" : "Your plan · Up next", label: dest, title: entry.title, href: entry.href }).anchor);
      } else if (entry.kind === "continue") {
        const dest = stripGrade(entry.label.replace(/^Last opened:\s*/, ""), entry.grade);
        item.append(tonightSlot({ className: "daily-tonight-link", eyebrow: "Last opened", label: dest, title: entry.title, href: entry.href }).anchor);
        if (entry.next) {
          const nextDest = entry.next.label.replace(/^Next:\s*/, "");
          item.append(tonightSlot({ className: "daily-tonight-next", eyebrow: "Up next", label: nextDest, title: entry.next.title, href: entry.next.href }).anchor);
        }
      } else if (entry.kind === "date") {
        const eyebrow = "Today · " + shortToday + (holiday ? " · " + holiday.name : "");
        const label = entry.grade === activeGrade ? (holiday ? holiday.name + " reading" : "Today’s reading")
          : D.gradeLabel(entry.grade) + " · " + (holiday ? holiday.name : "Today’s reading");
        const slot = tonightSlot({ className: "daily-tonight-link", eyebrow, label, title: null, href: entry.href });
        item.append(slot.anchor);
        calendarData(entry.grade).then(calendar => {
          if (current !== request) return;
          const calEntry = Cal.readingOn(calendar, when);
          if (calEntry && calEntry.title) { slot.titleNode.textContent = calEntry.title; slot.titleNode.hidden = false; }
        }).catch(() => {});
      } else {
        const startTitle = entry.grade === activeGrade && activeNights && activeNights[0] ? activeNights[0].title : null;
        const label = entry.grade === activeGrade ? D.nightLabel(1, 1) : D.gradeLabel(entry.grade) + ", " + D.nightLabel(1, 1);
        item.append(tonightSlot({ className: "daily-tonight-link", eyebrow: "Start here", label, title: startTitle, href: entry.href }).anchor);
      }
      return item;
    }));
    card.hidden = !entries.length;
  }

  // ---- One reading shown in the reader (school night, date or id) ----
  // `print` is { meta, run } for the PDF: its footer and place in a run.
  function showReading({ grade, reading, source, packet, run, current, bottom, before, printActions = [], jumpActions = [], print = {} }) {
    const article = R.reading(packet, { notes: reading.questions, challenge: reading.challenge, run,
      fullWork: source.library && Lib.validWorkId(source.library) ? Lib.fullWorkHref(source.library, reading) : null });
    const related = relatedSection();
    container.replaceChildren(...(before ? [before] : []), article, ...(bottom ? [bottom] : []), related);
    packetShown = packet;
    pdfJob = T ? { entry: { day: reading, source, meta: print.meta || D.printMeta(grade, { date: packet.date }), run: print.run || null },
      filename: "liminal-" + reading.id + (packet.date ? "-" + packet.date : "") + ".pdf" } : null;
    menuItems(documentActions(printActions, jumpActions));
    printFooter.textContent = R.printFooterText(packet);
    shownTitle = reading.title;
    fillRelated(related, { grade, reading, source, current, date: packet.date || null });
  }
  function failed(current, message) {
    if (current !== request) return;
    announce(message, true);
    container.replaceChildren(R.el("p", message, "daily-error"), button("Try again", () => route()));
  }
  function readerToolbar(selected) {
    gradeSelect.value = D.gradeKey(selected.grade);
    if (selected.view === "read") { weekSelect.value = selected.week; daySelect.value = selected.day; }
    if (selected.view === "date") { dateInput.value = selected.date; shownDate = selected.date; dateTyping = false; }
  }

  // A school night.
  async function read(selected, focus) {
    const current = ++request, movement = takeMovement();
    showOnly("read"); readerToolbar(selected); busy(true);
    const pages = D.navigation(selected), label = page => page && "Week " + page.week + ", Day " + page.day;
    topNavigationOf({ label: "Nightly readings, top", previous: pages.previous && { href: pages.previous.href, label: "Previous night: " + label(pages.previous) },
      next: pages.next && { href: pages.next.href, label: "Next night: " + label(pages.next) } });
    if (movement && movement.top) C.focusNavigation(topNavigation, movement.step);
    crumbs([{ label: D.gradeLabel(selected.grade), href: D.browseRoute(selected.grade) }, { label: "Week " + selected.week, href: D.browseRoute(selected.grade, selected.week) }, { label: "Day " + selected.day }]);
    announce("Opening " + D.gradeLabel(selected.grade) + ", " + D.nightLabel(selected.week, selected.day) + "…");
    saveRemembered(selected);
    try {
      // Only the night's week (five nights and their sources), not the grade.
      const [course, nights] = await Promise.all([load(D.weekFile(selected.grade, selected.week), current), browseData(selected.grade).then(data => data.nights).catch(() => null)]);
      if (course.schemaVersion !== 1 || course.grade !== selected.grade || course.week !== selected.week || !Array.isArray(course.days) || course.days.length !== 5 ||
        course.days.some(day => day.week !== selected.week) || !Array.isArray(course.sources)) throw new Error("Reading mismatch");
      if (current !== request) return;
      const day = D.dayAt(course, selected.week, selected.day), source = D.sourceAt(course, day), packet = D.studentReading(course, selected.week, selected.day);
      if (!day || !packet) throw new Error("Night unavailable");
      const bottom = C.navigation({ label: "Nightly readings, bottom", steps: ["previous", "next"],
        previous: pages.previous && { href: pages.previous.href, text: "‹ Previous: " + label(pages.previous) }, next: pages.next && { href: pages.next.href, text: "Next: " + label(pages.next) + " ›" } });
      // The browse list knows a run across week boundaries; the week file alone may not.
      const run = D.continuation(selected.grade, nights, selected.week, selected.day), tex = T && T.entry(course, day, T.schoolMeta(selected.grade, day));
      showReading({ grade: selected.grade, reading: day, source, packet, run, current: () => current === request, bottom,
        print: { meta: tex ? tex.meta : null, run: run ? { part: run.part, of: run.of } : tex && tex.run },
        printActions: [{ label: "Print for several levels", href: D.printRoute({ week: selected.week, day: selected.day, grades: [selected.grade] }) }],
        jumpActions: [pages.first && { label: "First night of the year", href: pages.first.href }, pages.last && { label: "Last night of the year", href: pages.last.href }] });
      setTitle([day.title, D.gradeLabel(selected.grade) + ", " + D.nightLabel(day.week, day.day)]);
      announce((selected.invalid ? "That reading link was not recognized. Showing " : "Showing ") + D.gradeLabel(selected.grade) + ", " + D.nightLabel(day.week, day.day) + ": " + day.title + ".", selected.invalid);
      afterRender(movement, focus);
    } catch (error) {
      if (error && error.name === "AbortError") return;
      failed(current, "This reading could not be loaded. Try again, or choose another grade.");
    } finally { if (current === request) busy(false); }
  }

  // The date calendar's reading for a date.
  async function dateView(selected, focus) {
    const current = ++request, movement = takeMovement(), date = selected.date, grade = selected.grade;
    showOnly("date"); readerToolbar(selected); busy(true);
    // Dates end at 0001-01-01 and 9999-12-31: past either end there is no link.
    const previous = Cal.addDays(date, -1), next = Cal.addDays(date, 1);
    const dayLink = (value, extra) => { const href = D.dateRoute(grade, value); return href ? { href, ...extra } : null; };
    topNavigationOf({ label: "Calendar days, top", previous: dayLink(previous, { label: "Previous day: " + Cal.longDate(previous) }),
      next: dayLink(next, { label: "Next day: " + Cal.longDate(next) }) });
    if (movement && movement.top) C.focusNavigation(topNavigation, movement.step);
    const month = date.slice(0, 7);
    crumbs([{ label: D.gradeLabel(grade), href: D.browseRoute(grade) }, { label: Cal.monthLabel(month), href: D.hasCalendar(index, grade) ? D.monthRoute(grade, month) : null }, { label: Cal.longDate(date).replace(/, \d{4}$/, "") }]);
    saveRemembered(selected);
    const todayAction = date !== today() && { label: "Today", href: D.dateRoute(grade, today()) };
    dateTodayLink.href = D.dateRoute(grade, today());
    dateTodayLink.hidden = date === today();
    const printExtra = [{ label: "Print for several levels", href: D.printRoute({ date, grades: [grade] }) }];
    const jumpActions = [todayAction, D.hasCalendar(index, grade) && { label: "Month calendar", href: D.monthRoute(grade, month) }];
    // Honest absence, without loading anything: a level with no calendar
    // says so, and links to where readings are.
    const absent = (section, heading, message) => {
      packetShown = null; clearPdf(); dateTodayLink.hidden = true; menuItems([todayAction]); printFooter.textContent = "";
      container.replaceChildren(section);
      setTitle([Cal.longDate(date), D.gradeLabel(grade)]);
      announce((selected.invalid ? "That date was not recognized. Showing today. " : "") + message, selected.invalid); busy(false);
      if (focus) { heading.focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: "instant" }); }
    };
    if (!D.hasCalendar(index, grade)) {
      const note = R.el("section", undefined, "daily-unavailable");
      const heading = R.el("h1", "The date calendar for " + D.gradeLabel(grade) + " is not available yet"); heading.tabIndex = -1;
      note.append(heading, R.el("p", M.NOT_YET + " Meanwhile, the school year’s 180 nights are ready."));
      const links = [{ label: "Open the " + D.gradeLabel(grade) + " school year", href: D.browseRoute(grade) }];
      // Another level's calendar, at this date or the nearest one it has.
      const other = index.grades.find(course => course.calendar);
      if (other) links.push({ label: "Date calendar for " + D.gradeLabel(other.grade), href: D.dateRoute(other.grade, date) });
      note.append(M.links(links));
      absent(note, heading, "The date calendar for " + D.gradeLabel(grade) + " is not available yet.");
      return;
    }
    announce("Opening the reading for " + Cal.longDate(date) + "…");
    try {
      const calendar = await calendarData(grade);
      if (current !== request) return;
      const entry = Cal.readingOn(calendar, date);
      if (!entry || !D.validReadingId(grade, entry.id)) throw new Error("No reading for this date");
      const data = await load(D.readingFile(grade, entry.id), current);
      if (current !== request) return;
      if (data.schemaVersion !== 1 || data.grade !== grade || !data.reading || data.reading.id !== entry.id || !data.source) throw new Error("Reading mismatch");
      const packet = { ...D.studentPacket(grade, data.reading, data.source), date }, run = Cal.runOn(calendar, date);
      // A story that pauses for a moveable holiday goes on the day after it.
      const runLinks = run && { part: run.part, of: run.of,
        from: run.previous ? dayLink(run.previous, { label: Cal.shortDate(run.previous) }) : null,
        to: run.next ? dayLink(run.next, { label: Cal.shortDate(run.next) }) : null };
      const before = R.el("div", undefined, "daily-date-note"), mainRow = R.el("div", undefined, "daily-date-main");
      const holiday = Cal.holidayOn(date), dayNote = Cal.dayNote(calendar, date);
      if (holiday) mainRow.append(R.el("span", holiday.name, "daily-holiday-pill"));
      mainRow.append(R.el("span", Cal.longDate(date), "daily-date-long"));
      before.append(mainRow);
      const returnText = holiday && dayNote.startsWith(holiday.name + " · ")
        ? dayNote.slice((holiday.name + " · ").length) : dayNote;
      if (returnText || entry.week) {
        const metaRow = R.el("p", undefined, "daily-date-meta");
        if (returnText) metaRow.append(R.el("span", returnText[0].toUpperCase() + returnText.slice(1) + "."));
        if (entry.week) {
          const schoolLink = R.link("Also school " + D.nightLabel(entry.week, entry.day), D.route(grade, entry.week, entry.day));
          schoolLink.className = "daily-date-school";
          metaRow.append(schoolLink);
        }
        before.append(metaRow);
      }
      const bottom = C.navigation({ label: "Calendar days, bottom", steps: ["previous", "next"],
        previous: dayLink(previous, { text: "‹ " + Cal.shortDate(previous) }), next: dayLink(next, { text: Cal.shortDate(next) + " ›" }) });
      showReading({ grade, reading: data.reading, source: data.source, packet, run: runLinks, current: () => current === request, bottom, before, printActions: printExtra, jumpActions,
        print: { meta: D.printMeta(grade, { date }), run: run && { part: run.part, of: run.of } } });
      setTitle([data.reading.title, D.gradeLabel(grade) + ", " + Cal.shortDate(date)]);
      announce((selected.invalid ? "That date was not recognized. Showing today: " : "Showing ") + D.gradeLabel(grade) + ", " + Cal.longDate(date) + ": " + data.reading.title + ".", selected.invalid);
      afterRender(movement, focus);
    } catch (error) {
      if (error && error.name === "AbortError") return;
      failed(current, "The reading for this date could not be loaded. Try again, or choose another date.");
    } finally { if (current === request) busy(false); }
  }

  // Any one reading by id (links from the library and the calendar).
  async function readingView(selected, focus) {
    const current = ++request, grade = selected.grade;
    showOnly("reading"); readerToolbar(selected); busy(true);
    crumbs([{ label: D.gradeLabel(grade), href: D.browseRoute(grade) }, { label: "Calendar reading" }]);
    announce("Opening this reading…");
    try {
      const data = await load(D.readingFile(grade, selected.id), current);
      if (current !== request) return;
      if (data.schemaVersion !== 1 || data.grade !== grade || !data.reading || data.reading.id !== selected.id || !data.source) throw new Error("Reading mismatch");
      const excerpt = data.reading.excerpt, step = id => id && D.validReadingId(grade, id) ? { href: D.readingRoute(grade, id) } : null;
      topNavigationOf({ label: "Continued reading, top", previous: step(excerpt.continuesFrom) && { ...step(excerpt.continuesFrom), label: "Previous part" },
        next: step(excerpt.continuesTo) && { ...step(excerpt.continuesTo), label: "Next part" } });
      // The next date this reading falls on.
      let before = null, calendar = null, date = null;
      if (D.hasCalendar(index, grade)) {
        calendar = await calendarData(grade).catch(() => null);
        if (current !== request) return;
        date = calendar && Cal.nextDateOf(calendar, selected.id, today());
      }
      if (date) {
        const holiday = Cal.holidayOn(date);
        before = R.el("div", undefined, "daily-date-note");
        const mainRow = R.el("div", undefined, "daily-date-main");
        if (holiday) mainRow.append(R.el("span", holiday.name, "daily-holiday-pill"));
        mainRow.append(R.el("span", "On the date calendar:", "daily-muted"), R.link(Cal.longDate(date), D.dateRoute(grade, date)));
        before.append(mainRow);
      }
      const run = { part: 0, of: 0, from: step(excerpt.continuesFrom) && { label: "the previous part", href: D.readingRoute(grade, excerpt.continuesFrom) },
        to: step(excerpt.continuesTo) && { label: "the next part", href: D.readingRoute(grade, excerpt.continuesTo) } };
      showReading({ grade, reading: data.reading, source: data.source, packet: D.studentPacket(grade, data.reading, data.source), run, current: () => current === request, before,
        jumpActions: date ? [{ label: "Open on date calendar", href: D.dateRoute(grade, date) }] : [] });
      setTitle([data.reading.title, D.gradeLabel(grade)]);
      announce("Showing " + D.gradeLabel(grade) + ": " + data.reading.title + ".");
      afterRender(null, focus);
    } catch (error) {
      if (error && error.name === "AbortError") return;
      failed(current, "This reading could not be loaded. It may have moved; try the school year or the library.");
    } finally { if (current === request) busy(false); }
  }

  // A month of a level's date calendar.
  async function monthView(selected, focus) {
    const current = ++request, grade = selected.grade, month = selected.month;
    showOnly("month"); monthGrade.value = D.gradeKey(grade);
    monthSelect.value = month.slice(5, 7); monthYear.value = String(Number(month.slice(0, 4)));
    const label = Cal.monthLabel(month);
    crumbs([{ label: D.gradeLabel(grade), href: D.browseRoute(grade) }, { label }]);
    $("dailyMonthHeading").textContent = label + " · " + D.gradeLabel(grade);
    setTitle([label, D.gradeLabel(grade) + " date calendar"]);
    saveRemembered(selected);
    const grid = $("dailyMonthGrid");
    if (!D.hasCalendar(index, grade)) {
      M.unavailable(grid, grade); $("dailyMonthNote").textContent = "";
      announce("The date calendar for " + D.gradeLabel(grade) + " is not available yet.");
      if (focus) $("dailyMonthHeading").focus();
      return;
    }
    grid.setAttribute("aria-busy", "true"); announce("Opening " + label + "…");
    try {
      const [calendar, spans] = await Promise.all([calendarData(grade), getJson(D.SPANS_FILE)]);
      if (current !== request) return;
      M.show(grid, { grade, month, calendar, spans, today: today() });
      $("dailyMonthNote").textContent = Cal.monthNote(month, calendar);
      announce((selected.invalid ? "That month was not recognized. Showing " : "Showing ") + label + ".", selected.invalid);
      if (focus) $("dailyMonthHeading").focus();
    } catch (_) {
      if (current !== request) return;
      announce("This month could not be loaded. Try again.", true);
    } finally { if (current === request) grid.setAttribute("aria-busy", "false"); }
  }

  async function printView(selected, focus) {
    ++request;
    const holidays = selected.view === "holidays", heading = holidays ? "Holiday reading weeks" : "Print readings for several levels";
    showOnly("print"); crumbs([{ label: holidays ? heading : "Print readings" }]);
    $("dailyPrintHeading").textContent = heading;
    announce(heading + ".");
    setTitle([heading]);
    P.show(selected, { index, getJson, today: today(), remembered, announce });
    if (focus) $("dailyPrintHeading").focus();
  }

  // ---- Routing ----
  function route(focus = false) {
    const selected = D.view(index, window.location.hash, { grade: remembered && remembered.grade, today: today() });
    if (selected.view === "print" || selected.view === "holidays") return printView(selected, focus);
    if (!selected.course) return;
    if (selected.view === "browse") return browse(selected, focus);
    if (selected.view === "date") return dateView(selected, focus);
    if (selected.view === "month") return monthView(selected, focus);
    if (selected.view === "reading") return readingView(selected, focus);
    // A school night's reading id opens the night (lib decides; the route is never empty).
    if (selected.redirect) { const target = D.route(selected.grade, selected.week, selected.day); if (target) { window.location.replace(target); return; } }
    return read(selected, focus);
  }
  function go(href) { if (href && window.location.hash !== href) { preservePickerFocus = true; window.location.hash = href; } }
  // Changing grade keeps the place: the same week and day, or the same date.
  function chooseReader(event) {
    const grade = D.gradeFromKey(gradeSelect.value), view = document.body.dataset.readingView;
    if (view === "date") return go(D.dateRoute(grade, D.validDate(shownDate) ? shownDate : today()));
    if (view === "reading") return go(D.browseRoute(grade));
    const week = Number(weekSelect.value), day = event && event.target === weekSelect ? 1 : Number(daySelect.value);
    go(D.route(grade, week, day));
  }
  async function start() {
    if (!D || !R || !Cal || !Lib || !C) { announce("The readings could not be loaded. Reload this page to try again.", true); return; }
    remembered = readRemembered();
    try {
      const response = await fetch("content/reading-daily/index.json");
      if (!response.ok) throw new Error("Index unavailable"); index = await response.json();
      if (index.schemaVersion !== 1 || !Array.isArray(index.grades) || index.grades.some(course => !D.validGrade(course.grade)) || new Set(index.grades.map(course => course.grade)).size !== index.grades.length) throw new Error("Index mismatch");
      if (!index.grades.length) {
        announce("The nightly readings are being prepared. ", true);
        status.append(R.link("Open weekly reading lessons", "weeks.html#common-core-reading/k/1"), document.createTextNode(" or "), R.link("explore the reading year plans.", "curriculum.html#common-core-reading/k"));
        return;
      }
      gradeOptions(gradeSelect, true); gradeOptions(browseGrade, false); gradeOptions(monthGrade, true);
      monthSelect.replaceChildren(...Cal.MONTHS.map((name, i) => option(name, String(i + 1).padStart(2, "0"))));
      for (let week = 1; week <= 36; week++) weekSelect.append(option(week, week));
      for (let day = 1; day <= 5; day++) daySelect.append(option(day, day));
      [gradeSelect, weekSelect, daySelect].forEach(select => select.addEventListener("change", chooseReader));
      // The date field opens a date when the picker chooses one, or when a
      // typed date is committed with Enter or by leaving the field; the
      // partial years typed on the way (0002, 0020, 0202) open nothing.
      const commitDate = explicit => {
        const value = D.dateCommit({ value: dateInput.value, current: shownDate, typing: dateTyping, explicit });
        if (value) { dateTyping = false; go(D.dateRoute(D.gradeFromKey(gradeSelect.value), value)); }
      };
      dateInput.addEventListener("keydown", event => {
        if (event.key === "Enter") { event.preventDefault(); commitDate(true); }
        else if (/^(?:\d|Backspace|Delete|ArrowUp|ArrowDown)$/.test(event.key)) dateTyping = true;
      });
      dateInput.addEventListener("change", () => commitDate(false));
      dateInput.addEventListener("blur", () => commitDate(true));
      document.querySelector(".daily-filters").addEventListener("submit", event => {
        event.preventDefault();
        if (document.body.dataset.readingView === "date") commitDate(true); else chooseReader();
      });
      browseGrade.addEventListener("change", () => go(D.browseRoute(D.gradeFromKey(browseGrade.value))));
      $("dailyBrowseGradeForm").addEventListener("submit", event => event.preventDefault());
      const commitMonth = () => {
        const grade = D.gradeFromKey(monthGrade.value), year = Math.trunc(Number(monthYear.value));
        const fallback = /\/month\/(\d{4}-\d{2})$/.exec(window.location.hash);
        const target = Number.isInteger(year) && year >= 1 && year <= 9999 && monthSelect.value
          ? String(year).padStart(4, "0") + "-" + monthSelect.value
          : fallback ? fallback[1] : today().slice(0, 7);
        go(D.monthRoute(grade, target));
      };
      monthGrade.addEventListener("change", commitMonth);
      monthSelect.addEventListener("change", commitMonth);
      monthYear.addEventListener("change", commitMonth);
      $("dailyMonthForm").addEventListener("submit", event => { event.preventDefault(); commitMonth(); });
      window.addEventListener("hashchange", () => { const focus = !preservePickerFocus; preservePickerFocus = false; route(focus); });
      // Browser print headers use the reading's own title; grade and place
      // are in the printed footer.
      let saved = null;
      window.addEventListener("beforeprint", () => { if (shownTitle && !reader.hidden) { saved = document.title; document.title = shownTitle; } });
      window.addEventListener("afterprint", () => { if (saved) document.title = saved; saved = null; });
      route();
    } catch (_) {
      announce("The readings could not be loaded. Reload this page to try again, or explore the year plans.", true);
    }
  }
  start();
})();
