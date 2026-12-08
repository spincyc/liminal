/* The month view of a level's date calendar. The grid's cells, runs and
   span starts come from lib/reading-calendar.js (monthGrid); this file only
   builds the DOM, as text. Seven columns on wide screens; a list of days on
   phones (styles/daily-reading.css). */
(function () {
  "use strict";
  const D = window.LiminalDailyReading, Cal = window.LiminalReadingCalendar, R = window.LiminalDailyReadingRender, C = window.LiminalReaderControls;
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  let monthNav = null;

  function navigation(grade, month, today) {
    const previous = Cal.addMonths(month, -1), next = Cal.addMonths(month, 1), name = Cal.monthLabel;
    // Months end at 0001-01 and 9999-12: past either end there is no link.
    const step = (value, word) => { const href = value && D.monthRoute(grade, value); return href ? { href, label: word + " month: " + name(value) } : null; };
    monthNav = C.navigation({ label: "Months", compact: true, steps: ["previous", "next"], previous: step(previous, "Previous"), next: step(next, "Next") }, monthNav);
    const holder = document.getElementById("dailyMonthNavigation");
    if (!monthNav.parentElement) holder.append(monthNav);
    let todayLink = holder.querySelector(".daily-today");
    if (!todayLink) { todayLink = R.el("a", "This month", "daily-today"); holder.append(todayLink); }
    const currentMonth = (today || Cal.today()).slice(0, 7);
    todayLink.href = D.monthRoute(grade, currentMonth);
    todayLink.hidden = month === currentMonth;
    const printLink = document.getElementById("dailyMonthPrint");
    const bounds = D.monthBounds ? D.monthBounds(month) : null;
    if (printLink) {
      if (bounds) { printLink.href = D.printRoute({ date: bounds.first, until: bounds.last, grades: [grade] }); printLink.hidden = false; }
      else printLink.hidden = true;
    }
    const selectField = document.getElementById("dailyMonthSelectField"), yearField = document.getElementById("dailyMonthYearField");
    if (selectField) selectField.hidden = false;
    if (yearField) yearField.hidden = false;
  }
  function legendList() {
    const legend = R.el("ul", undefined, "daily-cal-legend");
    legend.setAttribute("aria-label", "Calendar key");
    for (const [kind, label] of [["run", "Continued story"], ["holiday", "Holiday reading"], ["span", "Shared span start"], ["today", "Today"]]) {
      const li = R.el("li");
      const swatch = R.el("span", undefined, "daily-cal-swatch daily-cal-swatch-" + kind);
      swatch.setAttribute("aria-hidden", "true");
      li.append(swatch, document.createTextNode(label));
      legend.append(li);
    }
    return legend;
  }
  function show(grid, { grade, month, calendar, spans, today }) {
    navigation(grade, month, today);
    const model = Cal.monthGrid(calendar, spans, month), runs = new Map();
    const head = R.el("div", undefined, "daily-cal-days"); head.setAttribute("aria-hidden", "true");
    WEEKDAYS.forEach(day => head.append(R.el("span", day.slice(0, 3))));
    const list = R.el("ol", undefined, "daily-cal-grid");
    model.weeks.flat().forEach((cell, i) => {
      if (!cell) { const pad = R.el("li", undefined, "daily-cal-pad"); pad.setAttribute("aria-hidden", "true"); list.append(pad); return; }
      const item = R.el("li", undefined, "daily-cal-cell daily-run-" + cell.run + (cell.spanStart ? " daily-span-start" : "") + (cell.holiday ? " is-holiday" : "") + (cell.date === today ? " is-today" : ""));
      const link = R.link("", D.dateRoute(grade, cell.date));
      const weekday = WEEKDAYS[i % 7], run = cell.run === "single" ? null : runs.get(cell.date) || Cal.runOn(calendar, cell.date);
      const short = R.el("span", weekday.slice(0, 3), "daily-cal-weekday"); short.setAttribute("aria-hidden", "true");
      const dayNumber = R.el("span", String(cell.day), "daily-cal-day");
      const number = R.el("span", undefined, "daily-cal-date"); number.append(short, dayNumber);
      const body = R.el("span", undefined, "daily-cal-body");
      if (cell.holiday) body.append(R.el("span", cell.holiday.name, "daily-cal-holiday"));
      body.append(R.el("span", cell.entry ? cell.entry.title : "No reading", "daily-cal-title"));
      if (run) body.append(R.el("span", "Part " + run.part + " of " + run.of, "daily-cal-part"));
      if (cell.entry && cell.entry.week) body.append(R.el("span", "School " + D.nightLabel(cell.entry.week, cell.entry.day).replace("Week ", "week ").replace("Day ", "day "), "daily-cal-school"));
      link.append(R.el("span", weekday + ", " + Cal.MONTHS[model.month - 1] + " ", "daily-sr"), number);
      if (cell.date === today) link.append(R.el("span", " (today)", "daily-sr"));
      link.append(body);
      if (cell.date === today) link.setAttribute("aria-current", "date");
      item.append(link); list.append(item);
    });
    grid.replaceChildren(legendList(), head, list);
  }
  // A level without a calendar has no months to step through: the month
  // navigation of the level shown before goes too.
  function unavailable(grid, grade) {
    document.getElementById("dailyMonthNavigation").replaceChildren(); monthNav = null;
    const printLink = document.getElementById("dailyMonthPrint");
    if (printLink) printLink.hidden = true;
    const selectField = document.getElementById("dailyMonthSelectField"), yearField = document.getElementById("dailyMonthYearField");
    if (selectField) selectField.hidden = true;
    if (yearField) yearField.hidden = true;
    const note = R.el("section", undefined, "daily-unavailable");
    note.append(R.el("p", "The date calendar for " + D.gradeLabel(grade) + " is not available yet. " + NOT_YET));
    note.append(links([{ label: "Open the " + D.gradeLabel(grade) + " school year", href: D.browseRoute(grade) }]));
    grid.replaceChildren(note);
  }
  const NOT_YET = "A level’s date calendar appears once the level has a full year of readings.";
  function links(items) {
    const list = R.el("ul", undefined, "daily-unavailable-links");
    items.forEach(item => { const li = R.el("li"); li.append(R.link(item.label, item.href)); list.append(li); });
    return list;
  }
  window.LiminalDailyReadingCalendar = { show, unavailable, links, NOT_YET };
})();
