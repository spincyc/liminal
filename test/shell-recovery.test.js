"use strict";

// Behavioral DOM checks for the app adapters. This deliberately does not claim
// browser layout, native keyboard navigation, or accessibility-tree coverage.
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function dom() {
  const document = { listeners: new Map() };
  class Text {
    constructor(text) { this.nodeType = 3; this.textContent = String(text); this.parentNode = null; }
    remove() { if (this.parentNode) this.parentNode.childNodes.splice(this.parentNode.childNodes.indexOf(this), 1); this.parentNode = null; }
    replaceWith(...nodes) {
      const parent = this.parentNode;
      if (!parent) return;
      const replacements = nodes.map((node) => (typeof node === "string" ? new Text(node) : node));
      const next = parent.childNodes.slice(parent.childNodes.indexOf(this) + 1)
        .find((node) => !replacements.includes(node));
      replacements.forEach((node) => node.remove());
      this.remove();
      replacements.forEach((node) => {
        node.remove();
        parent.childNodes.splice(next ? parent.childNodes.indexOf(next) : parent.childNodes.length, 0, node);
        node.parentNode = parent;
      });
    }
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
      this.checked = false;
      this.validity = { badInput: false };
      this.scrollTop = 0;
      this.classList = {
        contains: (name) => this.className.split(/\s+/).includes(name),
        add: (...names) => { this.className = [...new Set([...this.className.split(/\s+/).filter(Boolean), ...names])].join(" "); },
        remove: (...names) => { this.className = this.className.split(/\s+/).filter((name) => !names.includes(name)).join(" "); },
        toggle: (name, force) => {
          const add = force === undefined ? !this.classList.contains(name) : force;
          this.classList[add ? "add" : "remove"](name);
          return add;
        },
      };
    }
    set textContent(value) { this.childNodes = [new Text(value)]; }
    get textContent() { return this.childNodes.map((child) => child.textContent).join(""); }
    get children() { return this.childNodes.filter((child) => child.nodeType === 1); }
    get firstChild() { return this.childNodes[0] || null; }
    get options() { return this.querySelectorAll("option"); }
    get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null; }
    set innerHTML(value) { if (value !== "") throw Error("Only clearing is supported"); this.replaceChildren(); }
    get isConnected() { return this === document.documentElement || Boolean(this.parentNode && this.parentNode.isConnected); }
    appendChild(node) { node.remove(); this.childNodes.push(node); node.parentNode = this; return node; }
    insertBefore(node, reference) {
      if (!reference) return this.appendChild(node);
      node.remove();
      this.childNodes.splice(this.childNodes.indexOf(reference), 0, node);
      node.parentNode = this;
      return node;
    }
    before(...nodes) {
      const parent = this.parentNode;
      if (!parent) return;
      nodes.forEach((node) => { node.remove(); parent.childNodes.splice(parent.childNodes.indexOf(this), 0, node); node.parentNode = parent; });
    }
    after(...nodes) {
      const parent = this.parentNode;
      if (!parent) return;
      let previous = this;
      nodes.forEach((node) => {
        node.remove();
        parent.childNodes.splice(parent.childNodes.indexOf(previous) + 1, 0, node);
        node.parentNode = parent;
        previous = node;
      });
    }
    reset() {
      this.querySelectorAll("input").forEach((input) => {
        if (input.type === "checkbox" || input.type === "radio") input.checked = false;
        else input.value = "";
      });
    }
    append(...nodes) { nodes.forEach((node) => this.appendChild(typeof node === "string" ? new Text(node) : node)); }
    replaceChildren(...nodes) { this.childNodes.forEach((node) => { node.parentNode = null; }); this.childNodes = []; this.append(...nodes); }
    setAttribute(name, value) {
      this.attributes[name] = String(value);
      if (name === "class") this.className = String(value);
      if (name === "id") this.id = String(value);
      if (name === "hidden") this.hidden = true;
      if (name === "disabled") this.disabled = true;
      if (name.startsWith("data-")) this.dataset[name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())] = String(value);
    }
    getAttribute(name) { return this.attributes[name] ?? null; }
    hasAttribute(name) { return Object.hasOwn(this.attributes, name); }
    removeAttribute(name) { delete this.attributes[name]; if (name === "hidden") this.hidden = false; }
    addEventListener(type, callback) { this.listeners.set(type, [...(this.listeners.get(type) || []), callback]); }
    removeEventListener(type, callback) { this.listeners.set(type, (this.listeners.get(type) || []).filter((entry) => entry !== callback)); }
    dispatch(type, details = {}) {
      const event = { target: this, currentTarget: this, button: 0, preventDefault() { this.defaultPrevented = true; }, ...details };
      (this.listeners.get(type) || []).forEach((callback) => callback(event));
      return event;
    }
    click() { if (!this.disabled) this.dispatch("click"); }
    focus() { if (!this.disabled && !this.closest("[inert]")) document.activeElement = this; }
    scrollIntoView() {}
    contains(node) { return node === this || this.children.some((child) => child.contains(node)); }
    matches(selector) {
      const tag = selector.match(/^[a-z][a-z0-9-]*/i);
      if (tag && this.tagName !== tag[0].toUpperCase()) return false;
      const id = selector.match(/#([\w-]+)/);
      if (id && this.id !== id[1]) return false;
      for (const [, name] of selector.matchAll(/\.([\w-]+)/g)) if (!this.classList.contains(name)) return false;
      for (const [, name, value] of selector.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)) {
        const actual = name.startsWith("data-")
          ? this.dataset[name.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase())]
          : (this.getAttribute(name) ?? (name === "name" || name === "type" ? this[name] : null));
        if (value === undefined ? actual === null || actual === undefined : actual !== value) return false;
      }
      return true;
    }
    querySelectorAll(selector) {
      const all = this.children.flatMap((child) => [child, ...child.querySelectorAll("*")]);
      return all.filter((node) => selector.split(",").some((part) => {
        const selectors = part.trim().split(/\s+/);
        if (!node.matches(selectors.pop())) return false;
        let parent = node.parentNode;
        while (selectors.length) {
          const wanted = selectors.pop();
          while (parent && (!parent.matches || !parent.matches(wanted))) parent = parent.parentNode;
          if (!parent) return false;
          parent = parent.parentNode;
        }
        return true;
      }));
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    closest(selector) { return this.matches(selector) ? this : this.parentNode && this.parentNode.closest(selector); }
    showModal() { this.open = true; this.setAttribute("open", ""); }
    close(value) { this.open = false; this.removeAttribute("open"); this.returnValue = value || ""; if (this.onclose) this.onclose(); }
  }
  document.createElement = (tag) => new Element(tag);
  document.createElementNS = (_, tag) => new Element(tag);
  document.createTextNode = (text) => new Text(text);
  document.documentElement = new Element("html");
  document.body = new Element("body");
  document.head = new Element("head");
  document.documentElement.append(document.head, document.body);
  document.activeElement = document.body;
  document.querySelectorAll = (selector) => document.documentElement.querySelectorAll(selector);
  document.querySelector = (selector) => document.documentElement.querySelector(selector);
  document.getElementById = (id) => document.querySelector(`#${id}`);
  document.addEventListener = Element.prototype.addEventListener;
  document.removeEventListener = Element.prototype.removeEventListener;
  document.dispatch = Element.prototype.dispatch;
  return document;
}

function environment() {
  const document = dom();
  const intervals = new Map();
  const timeouts = new Map();
  let nextTimer = 1;
  const window = {
    document, console, status: "", Blob, URL,
    listeners: new Map(),
    setTimeout: (fn) => { const id = nextTimer++; timeouts.set(id, fn); return id; },
    clearTimeout: (id) => timeouts.delete(id),
    setInterval: (fn) => { const id = nextTimer++; intervals.set(id, fn); return id; },
    clearInterval: (id) => intervals.delete(id),
    requestAnimationFrame: (fn) => { fn(); return 1; },
    cancelAnimationFrame() {},
    matchMedia: () => ({ matches: false }),
    scrollTo() {}, scrollY: 0, location: { hash: "#practice" },
    addEventListener: document.addEventListener,
    removeEventListener: document.removeEventListener,
    PracticeCore: require("../src/lib/core"),
    LiminalTestEngine: require("../src/lib/test-engine"),
  };
  window.window = window;
  const context = vm.createContext(window);
  const load = (file) => vm.runInContext(fs.readFileSync(path.join(__dirname, "../src/app", file), "utf8"), context);
  return { window, document, load, intervals, timeouts };
}

function shellFixture() {
  const env = environment();
  env.load("render.js");
  env.load("test-shell.js");
  return env;
}

function appFixture(blockStorage = false, practiceCore, practiceOverrides) {
  const env = environment();
  const { window, document } = env;
  env.sessionProblems = [];
  if (practiceCore) window.PracticeCore = practiceCore;
  for (const id of ["storageWarning", "storageWarningText", "storageDownloadBtn"]) {
    const node = document.createElement(id.endsWith("Btn") ? "button" : "div");
    node.id = id;
    node.className = "hidden";
    document.body.append(node);
  }
  const values = new Map();
  const storage = { getItem: (key) => values.get(key) || null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key) };
  Object.defineProperty(window, "localStorage", { get() { if (blockStorage) throw Error("Storage blocked"); return storage; } });
  window.PRACTICE_CATALOG = { sections: [] };
  window.LiminalProgress = require("../src/lib/progress");
  window.LiminalSessionStore = require("../src/lib/session-store");
  window.LiminalPractice = Object.assign({}, require("../src/lib/practice"), practiceOverrides);
  window.LiminalSite = { getTest: () => "SAT", onTestChange() {} };
  window.LiminalViews = {};
  const header = document.createElement("header");
  header.className = "site-header";
  document.body.append(header);
  for (const [factory, name, hash] of [["practice", "setup", "practice"], ["progress", "dashboard", "progress"], ["review", "review", "review"], ["tips", "signs", "tips"]]) {
    const element = document.createElement("section");
    document.body.append(element);
    const anchor = document.createElement("a");
    anchor.dataset.view = name;
    header.append(anchor);
    window.LiminalViews[factory] = (ctx) => {
      env.ctx = ctx;
      return { name, hash, element, open: (options) => ctx.showView(name, options),
        onSessionChange: (problem) => { if (problem) env.sessionProblems.push(problem); },
      };
    };
  }
  window.PRACTICE_CATALOG.sections = require('../content/catalog.json').sections;
  for (const [name,file] of Object.entries({LiminalRuns:'runs',LiminalModules:'modules',LiminalSimulation:'simulation',LiminalAnalytics:'analytics',LiminalReviewQueue:'review-queue'})) window[name] = require('../src/lib/'+file);
  env.load('render.js'); env.load('test-shell.js');
  env.load("app.js");
  return env;
}

const mc = { id: "sat-math-0001", sectionKey: "sat-math", test: "SAT", section: "Math", responseType: "multiple-choice", stem: "Choose two.", choices: ["2", "3", "4", "5"], correctAnswer: 0, hint: "Use the first option.", domain: "Algebra", skill: "Equations", difficulty: "Medium" };

function finishWrong(screen) {
  screen.element.querySelectorAll(".lm-choice")[1].click();
  screen.element.querySelector(".lm-next").click();
  screen.element.querySelector(".lm-next").click();
  assert.equal(screen.element.dataset.view, "report");
}

function actionButton(screen, prefix) {
  return screen.element.querySelectorAll(".lm-next-actions button")
    .find((button) => button.textContent.startsWith(prefix));
}

const settled = () => new Promise(setImmediate);

function saveSet(window, owner, questions = [mc]) {
  const saved = JSON.stringify({
    config: { sessionId: owner, title: `Saved ${owner}`, sectionKey: questions[0].sectionKey, feedback: "end" },
    savedAt: Date.now(), state: window.LiminalTestEngine.create({ questions }).serialize({ paused: true }),
  });
  window.localStorage.setItem("liminal:session:v1", saved);
  return saved;
}

test("a first-render failure releases the shell, page locks, observers and listeners before retry", () => {
  const env = shellFixture();
  const { document, window } = env;
  const page = document.createElement("button");
  const alreadyInert = document.createElement("aside");
  alreadyInert.setAttribute("inert", "");
  document.body.append(page, alreadyInert);
  document.documentElement.style.overflow = "scroll";
  page.focus();
  const observers = [];
  window.ResizeObserver = class {
    constructor() { this.nodes = new Set(); observers.push(this); }
    observe(node) { this.nodes.add(node); }
    disconnect() { this.nodes.clear(); }
  };
  const renderText = window.LiminalRender.renderText;
  window.LiminalRender.renderText = () => { throw Error("Injected first-render failure"); };
  assert.throws(() => window.LiminalShell.start({ questions: [mc] }), /Injected first-render failure/);
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(document.documentElement.style.overflow, "scroll");
  assert.equal(page.hasAttribute("inert"), false);
  assert.equal(alreadyInert.hasAttribute("inert"), true);
  assert.equal(document.activeElement, page);
  for (const type of ["keydown", "pointerdown", "visibilitychange"]) assert.equal(document.listeners.get(type).length, 0, type);
  assert.equal(window.listeners.get("pagehide").length, 0);
  assert.ok(observers.every((observer) => observer.nodes.size === 0));
  assert.equal(env.intervals.size, 0);
  assert.equal(env.timeouts.size, 0);
  window.LiminalRender.renderText = renderText;
  const retry = window.LiminalShell.start({ questions: [mc] });
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  retry.close();
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(document.documentElement.style.overflow, "scroll");
  assert.equal(document.listeners.get("keydown").length, 0);
  assert.equal(env.intervals.size, 0);
});

test("a real shell resume failure keeps the saved answers and restores the page for retry", async () => {
  const env = appFixture();
  const { document, window, ctx } = env;
  const session = window.LiminalTestEngine.create({ questions: [mc] });
  session.select(1);
  const saved = JSON.stringify({
    config: { sessionId: "saved-set", title: "Saved set", sectionKey: "sat-math", feedback: "end" },
    savedAt: Date.now(), state: session.serialize({ paused: true }),
  });
  window.localStorage.setItem("liminal:session:v1", saved);
  const renderText = window.LiminalRender.renderText;
  window.LiminalRender.renderText = () => { throw Error("Injected resume render failure"); };
  assert.match(await ctx.resume("set"), /still saved/);
  assert.equal(window.localStorage.getItem("liminal:session:v1"), saved);
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), false);
  window.LiminalRender.renderText = renderText;
  assert.equal(await ctx.resume("set"), null);
  const selected = document.querySelectorAll(".lm-choice")[1];
  assert.equal(selected.getAttribute("aria-pressed"), "true");
  document.querySelector(".lm-tool-close").click();
  document.querySelector(".lm-dialog .lm-btn-primary").click();
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
});

test("a report action waits, rejects visibly, avoids duplicate requests and can retry", async () => {
  const env = shellFixture();
  let reject;
  let resolve;
  let requests = 0;
  let exits = 0;
  const screen = env.window.LiminalShell.start({ questions: [mc], feedback: "end",
    onExit: () => { exits += 1; },
    reportActions: () => [{ label: "Try next", run: () => {
      requests += 1;
      return new Promise((yes, no) => { resolve = yes; reject = no; });
    } }],
  });
  finishWrong(screen);
  actionButton(screen, "Try next").click();
  assert.equal(screen.element.isConnected, true);
  assert.equal(exits, 0);
  assert.match(screen.element.textContent, /Opening your next practice/);
  assert.equal(actionButton(screen, "Try next").disabled, true);
  actionButton(screen, "Try next").click();
  assert.equal(requests, 1);
  reject(Error("Network unavailable"));
  await settled();
  assert.match(screen.element.querySelector(".lm-next-steps [role=\"alert\"]").textContent, /Network unavailable.*Try again/);
  assert.equal(actionButton(screen, "Try next").disabled, false);
  assert.equal(exits, 0);
  actionButton(screen, "Try next").click();
  assert.equal(requests, 2);
  resolve(true);
  await settled();
  assert.equal(screen.element.isConnected, false);
  assert.equal(exits, 1);
});

test("canceling a report action preserves the report without an error", async () => {
  const env = shellFixture();
  const screen = env.window.LiminalShell.start({ questions: [mc], feedback: "end",
    reportActions: () => [{ label: "Keep saved set", run: async () => false }],
  });
  finishWrong(screen);
  actionButton(screen, "Keep saved").click();
  await settled();
  assert.equal(screen.element.isConnected, true);
  assert.equal(screen.element.querySelector(".lm-next-steps [role=\"alert\"]").hidden, true);
  assert.equal(actionButton(screen, "Keep saved").disabled, false);
  screen.close();
});

test("a replacement render failure keeps the report alive and its next retry replaces it cleanly", async () => {
  const env = shellFixture();
  const { document, window } = env;
  document.documentElement.style.overflow = "auto";
  const page = document.createElement("main");
  document.body.append(page);
  let next;
  const screen = window.LiminalShell.start({ questions: [mc], feedback: "end",
    reportActions: () => [{ label: "Start replacement", run: () => {
      next = window.LiminalShell.start({ questions: [mc] });
    } }],
  });
  finishWrong(screen);
  const renderText = window.LiminalRender.renderText;
  window.LiminalRender.renderText = () => { throw Error("Replacement failed"); };
  actionButton(screen, "Start replacement").click();
  await settled();
  assert.equal(screen.element.isConnected, true);
  assert.equal(screen.element.hasAttribute("inert"), false);
  assert.match(screen.element.textContent, /Replacement failed/);
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  assert.equal(document.listeners.get("keydown").length, 1);
  assert.equal(document.documentElement.style.overflow, "hidden");
  assert.equal(page.hasAttribute("inert"), true);
  window.LiminalRender.renderText = renderText;
  actionButton(screen, "Start replacement").click();
  await settled();
  assert.equal(screen.element.isConnected, false);
  assert.equal(next.element.isConnected, true);
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  assert.equal(page.hasAttribute("inert"), true);
  assert.equal(document.documentElement.style.overflow, "hidden");
  next.close();
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(page.hasAttribute("inert"), false);
  assert.equal(document.documentElement.style.overflow, "auto");
  assert.equal(document.listeners.get("keydown").length, 0);
});

test("a reused page dialog permits cancel and confirm while the report and background locks survive", async () => {
  const { document, window, ctx } = appFixture();
  const alreadyInert = document.createElement("aside");
  alreadyInert.setAttribute("inert", "");
  document.body.append(alreadyInert);
  document.documentElement.style.overflow = "scroll";
  saveSet(window, "first");
  const initial = ctx.confirmReplace("set");
  const dialog = document.querySelector(".page-dialog");
  dialog.querySelector("button").click();
  assert.equal(await initial, false);
  let screen;
  const start = window.LiminalShell.start;
  window.LiminalShell.start = (options) => (screen = start(options));
  await ctx.resume("set");
  finishWrong(screen);
  const report = screen;
  const saved = saveSet(window, "second");
  const action = actionButton(report, "Practice what I missed");
  action.focus();
  action.click();
  await settled();
  assert.equal(document.querySelector(".page-dialog"), dialog, "the previously closed dialog is reused");
  assert.equal(dialog.open, true);
  assert.equal(dialog.hasAttribute("inert"), false);
  const cancel = dialog.querySelector("button");
  assert.equal(document.activeElement, cancel);
  const confirm = dialog.querySelector(".danger");
  confirm.focus();
  assert.equal(document.activeElement, confirm);
  for (const key of ["Tab", "Escape"]) {
    assert.ok(!document.dispatch("keydown", { key, target: confirm }).defaultPrevented);
  }
  assert.equal(report.element.isConnected, true);
  assert.equal(action.disabled, true);
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), true);
  cancel.click();
  await settled();
  assert.equal(report.element.isConnected, true);
  assert.equal(action.disabled, false);
  assert.equal(document.activeElement, action, "focus returns after the action is enabled");
  assert.equal(window.localStorage.getItem("liminal:session:v1"), saved);
  assert.equal(report.element.querySelector(".lm-next-steps [role=\"alert\"]").hidden, true);
  action.click();
  await settled();
  dialog.querySelector(".danger").click();
  await settled();
  assert.equal(report.element.isConnected, false);
  assert.equal(screen.element.dataset.view, "question");
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), true);
  screen.close();
  assert.equal(dialog.hasAttribute("inert"), false);
  assert.equal(alreadyInert.hasAttribute("inert"), true);
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), false);
  assert.equal(document.documentElement.style.overflow, "scroll");
  assert.equal(document.listeners.get("keydown").length, 0);
});

test("an external page modal owns Escape, Tab and answer keys without releasing existing inert state", () => {
  const { document, window } = shellFixture();
  const dialog = document.createElement("dialog");
  const button = document.createElement("button");
  dialog.append(button);
  const alreadyInert = document.createElement("dialog");
  alreadyInert.setAttribute("inert", "");
  document.body.append(dialog, alreadyInert);
  const screen = window.LiminalShell.start({ questions: [mc], openDirections: true });
  const directions = screen.element.querySelector(".lm-directions");
  const answer = screen.element.querySelectorAll(".lm-choice")[1];
  dialog.showModal();
  button.focus();
  for (const key of ["Escape", "Tab", "2"]) {
    assert.ok(!document.dispatch("keydown", { key, target: button }).defaultPrevented, key);
  }
  assert.equal(directions.hidden, false);
  assert.equal(answer.getAttribute("aria-pressed"), "false");
  dialog.close();
  assert.equal(document.dispatch("keydown", { key: "Escape", target: screen.element }).defaultPrevented, true);
  assert.equal(directions.hidden, true);
  assert.equal(document.dispatch("keydown", { key: "2", target: screen.element }).defaultPrevented, true);
  assert.equal(answer.getAttribute("aria-pressed"), "true");
  screen.close();
  assert.equal(dialog.hasAttribute("inert"), false);
  assert.equal(alreadyInert.hasAttribute("inert"), true);
});

test("module submission, break continuation and the next module release each previous shell", () => {
  const env = shellFixture();
  const { document, window } = env;
  const runHandoff = () => {
    const pending = [...env.timeouts.entries()];
    env.timeouts.clear();
    pending.forEach(([, fn]) => fn());
  };
  const first = window.LiminalShell.start({ questions: [mc], feedback: "end" });
  finishWrong(first);
  let breakScreen;
  let next;
  const module = window.LiminalShell.start({ questions: [mc], feedback: "end", module: { next: "the break" },
    onContinue: () => {
      breakScreen = window.LiminalShell.startBreak({ endsAt: Date.now() + 60000,
        onContinue: () => { next = window.LiminalShell.start({ questions: [mc], module: { next: "results" } }); },
      });
    },
  });
  assert.equal(first.element.isConnected, false);
  module.element.querySelector(".lm-choice").click();
  module.element.querySelector(".lm-next").click();
  module.element.querySelector(".lm-next").click();
  module.element.querySelector(".lm-dialog .lm-btn-primary").click();
  assert.equal(module.element.isConnected, false);
  runHandoff();
  assert.equal(breakScreen.element.isConnected, true);
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  breakScreen.element.querySelector(".lm-break-resume").click();
  runHandoff();
  assert.equal(breakScreen.element.isConnected, false);
  assert.equal(next.element.isConnected, true);
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  next.close();
  assert.equal(env.intervals.size, 0);
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(document.documentElement.style.overflow, undefined);
});

test("an expired resumed module hands off once and leaves no shell or page locks", () => {
  const env = shellFixture();
  const { document, window } = env;
  const session = window.LiminalTestEngine.create({ questions: [mc], timeLimitSeconds: 1, now: () => 0 });
  session.useWallClock();
  const saved = session.serialize();
  let delivered = 0;
  let continued = 0;
  window.LiminalShell.start({ resume: saved, now: () => 2000, module: { next: "results" },
    onFinish: () => { delivered += 1; }, onContinue: () => { continued += 1; },
  });
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(document.documentElement.style.overflow, undefined);
  assert.equal(document.listeners.get("keydown").length, 0);
  assert.equal(env.intervals.size, 0);
  assert.equal(delivered, 1);
  assert.equal(continued, 0);
  const pending = [...env.timeouts.values()];
  env.timeouts.clear();
  pending.forEach((fn) => fn());
  assert.equal(continued, 1);
  const next = window.LiminalShell.start({ questions: [mc] });
  next.close();
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
});

for (const prefix of ["Practice what I missed", "Next step:"]) test(`${prefix} keeps a cold SAT report through a bundle load failure and retry`, async () => {
  const env = appFixture();
  const { document, window, ctx } = env;
  const question = { ...mc, id: "sat-math:linear-equations:seed", templateId: "linear-equations", templateVersion: 1,
    skill: "Linear equations in one variable", difficulty: "Easy" };
  window.PRACTICE_TEMPLATES = { "sat-math": { templates: [{ id: question.templateId, bit: 0, version: 1,
    domain: question.domain, skill: question.skill, difficulty: question.difficulty }] } };
  let screen;
  const start = window.LiminalShell.start;
  window.LiminalShell.start = (options) => (screen = start(options));
  ctx.launch({ title: "Cold SAT snapshot", sectionKey: "sat-math", kind: "practice", questions: [question], feedback: "end" });
  finishWrong(screen);
  const report = screen;
  actionButton(report, prefix).click();
  await settled();
  const failed = document.head.querySelector("script");
  assert.equal(failed.src, "lib/families/sat-math.js");
  assert.equal(report.element.isConnected, true);
  failed.onerror();
  await settled();
  assert.equal(report.element.isConnected, true);
  assert.match(report.element.textContent, /Could not load sat-math.js.*Try again/);
  actionButton(report, prefix).click();
  await settled();
  const scripts = document.head.querySelectorAll("script");
  assert.equal(scripts.length, 2, "the failed request is retried");
  window.LiminalFamilies = { "sat-math": [{ id: question.templateId, domain: question.domain,
    skill: question.skill, difficulty: question.difficulty }] };
  window.LiminalFamilyShared = { instantiate: (_, seed) => ({ ...question, id: `sat-math:linear-equations:${seed}` }) };
  scripts[1].onload();
  await settled();
  assert.equal(report.element.isConnected, false);
  assert.equal(screen.element.isConnected, true);
  assert.equal(screen.element.dataset.view, "question");
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  assert.ok(window.localStorage.getItem("liminal:session:v1"));
  screen.close();
});

for (const prefix of ["Practice what I missed", "Next step:"]) for (const outcome of ["cancel", "confirm", "render failure"])
test(`${prefix} awaits a late saved-set conflict through ${outcome}`, async () => {
  const { document, window, ctx } = appFixture();
  const question = { ...mc, id: "sat-math:linear-equations:seed", templateId: "linear-equations", templateVersion: 1,
    skill: "Linear equations in one variable", difficulty: "Easy" };
  window.PRACTICE_TEMPLATES = { "sat-math": { templates: [{ id: question.templateId, bit: 0, version: 1,
    domain: question.domain, skill: question.skill, difficulty: question.difficulty }] } };
  let screen;
  const start = window.LiminalShell.start;
  window.LiminalShell.start = (options) => (screen = start(options));
  ctx.launch({ title: "Cold report", sectionKey: "sat-math", kind: "practice", questions: [question], feedback: "end" });
  finishWrong(screen);
  const report = screen;
  const action = actionButton(report, prefix);
  action.focus();
  action.click();
  await settled();
  const script = document.head.querySelector("script");
  const saved = saveSet(window, "other-tab");
  window.LiminalFamilies = { "sat-math": [{ id: question.templateId, domain: question.domain,
    skill: question.skill, difficulty: question.difficulty }] };
  window.LiminalFamilyShared = { instantiate: (_, seed) => ({ ...question, id: `sat-math:linear-equations:${seed}` }) };
  script.onload();
  await settled();
  const dialog = document.querySelector(".page-dialog");
  assert.equal(dialog.open, true);
  assert.equal(report.element.isConnected, true, "the launch has not succeeded while confirmation is pending");
  assert.equal(action.disabled, true);
  const renderText = window.LiminalRender.renderText;
  if (outcome === "cancel") {
    dialog.querySelector("button").click();
    await settled();
    assert.equal(report.element.isConnected, true);
    assert.equal(action.disabled, false);
    assert.equal(document.activeElement, action);
    assert.equal(window.localStorage.getItem("liminal:session:v1"), saved);
    action.click();
    await settled();
  }
  if (outcome !== "confirm") window.LiminalRender.renderText = () => { throw Error("Late replacement render failed"); };
  dialog.querySelector(".danger").click();
  await settled();
  if (outcome !== "confirm") {
    assert.equal(report.element.isConnected, true);
    assert.equal(action.disabled, false);
    assert.match(report.element.querySelector(".lm-next-steps [role=\"alert\"]").textContent, /Late replacement render failed.*Try again/);
    assert.equal(document.querySelectorAll(".lm-shell").length, 1);
    assert.equal(document.querySelector(".site-header").hasAttribute("inert"), true);
    window.LiminalRender.renderText = renderText;
    action.click();
    await settled();
  }
  assert.equal(report.element.isConnected, false);
  assert.equal(screen.element.dataset.view, "question");
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  assert.equal(screen.element.hasAttribute("inert"), false);
  screen.close();
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), false);
  assert.equal(document.listeners.get("keydown").length, 0);
});

for (const prefix of ["Practice what I missed", "Next step:"])
for (const timing of ["initial", "late"])
for (const failure of ["archived Science", "render failure"])
test(`${prefix} reports ${timing} saved-set Resume failure for ${failure} and permits retry`, async () => {
  const { document, window, ctx, sessionProblems } = appFixture();
  const question = { ...mc, id: "sat-math:linear-equations:seed", templateId: "linear-equations", templateVersion: 1,
    skill: "Linear equations in one variable", difficulty: "Easy" };
  const template = { id: question.templateId, bit: 0, version: 1,
    domain: question.domain, skill: question.skill, difficulty: question.difficulty };
  window.PRACTICE_TEMPLATES = { "sat-math": { templates: [template] } };
  const loadTemplates = () => {
    window.LiminalFamilies = { "sat-math": [template] };
    window.LiminalFamilyShared = { instantiate: (_, seed) => ({ ...question, id: `sat-math:linear-equations:${seed}` }) };
  };
  if (timing === "initial") {
    const loading = ctx.sectionTemplates("sat-math");
    loadTemplates();
    document.head.querySelector("script").onload();
    await loading;
  }
  let screen;
  const start = window.LiminalShell.start;
  window.LiminalShell.start = (options) => (screen = start(options));
  ctx.launch({ title: "Retained report", sectionKey: "sat-math", kind: "practice", questions: [question], feedback: "end" });
  finishWrong(screen);
  const report = screen;
  const action = actionButton(report, prefix);
  action.focus();
  if (timing === "late") {
    action.click();
    await settled();
  }
  const archived = { ...mc, id: "act-science-0001", sectionKey: "act-science", test: "ACT", section: "Science" };
  const saved = saveSet(window, "other-tab", [failure === "archived Science" ? archived : mc]);
  if (timing === "initial") action.click();
  else {
    loadTemplates();
    document.head.querySelector("script").onload();
  }
  await settled();
  const dialog = document.querySelector(".page-dialog");
  assert.equal(dialog.open, true);
  const renderText = window.LiminalRender.renderText;
  if (failure === "render failure") window.LiminalRender.renderText = () => { throw Error("Saved set rendering failed"); };
  dialog.querySelectorAll("button").find((button) => button.textContent === "Resume it").click();
  await settled();
  const error = report.element.querySelector(".lm-next-steps [role=\"alert\"]");
  assert.equal(report.element.isConnected, true);
  assert.equal(error.hidden, false);
  assert.match(error.textContent, failure === "archived Science" ? /archived bank.*saved set is still kept/ : /Saved set rendering failed.*set is still saved/);
  assert.match(error.textContent, /Try again from this report/);
  assert.equal(window.localStorage.getItem("liminal:session:v1"), saved);
  assert.equal(action.disabled, false);
  assert.equal(document.activeElement, action);
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), true);
  assert.deepEqual(sessionProblems, [], "the retained report owns the error feedback");
  window.LiminalRender.renderText = renderText;
  action.click();
  await settled();
  assert.equal(error.hidden, true, "retry clears the previous error");
  dialog.querySelector("button").click();
  await settled();
  assert.equal(report.element.isConnected, true, "Keep it still cancels without an error");
  assert.equal(error.hidden, true);
  assert.equal(window.localStorage.getItem("liminal:session:v1"), saved);
  action.click();
  await settled();
  const retryChoice = failure === "archived Science" ? "End it and start" : "Resume it";
  dialog.querySelectorAll("button").find((button) => button.textContent === retryChoice).click();
  await settled();
  assert.equal(report.element.isConnected, false);
  assert.equal(screen.element.dataset.view, "question");
  assert.equal(document.querySelectorAll(".lm-shell").length, 1);
  const resumed = JSON.parse(window.localStorage.getItem("liminal:session:v1"));
  assert.equal(resumed.config.sessionId === "other-tab", failure === "render failure");
  screen.close();
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), false);
  assert.equal(document.listeners.get("keydown").length, 0);
});

for (const caller of ["confirmReplace", "launch"])
for (const failure of ["archived Science", "render failure"])
test(`page ${caller} keeps its notification contract for saved-set Resume ${failure}`, async () => {
  const { document, window, ctx, sessionProblems } = appFixture();
  const archived = { ...mc, id: "act-science-0001", sectionKey: "act-science", test: "ACT", section: "Science" };
  const saved = saveSet(window, "saved-on-page", [failure === "archived Science" ? archived : mc]);
  const pending = caller === "confirmReplace" ? ctx.confirmReplace("set")
    : ctx.launch({ title: "New set", sectionKey: "sat-math", questions: [mc] });
  if (failure === "render failure") window.LiminalRender.renderText = () => { throw Error("Page resume rendering failed"); };
  document.querySelectorAll(".page-dialog button").find((button) => button.textContent === "Resume it").click();
  assert.equal(await pending, false, "page callers resolve instead of rejecting outside their launch error handlers");
  assert.ok(sessionProblems.length);
  sessionProblems.forEach((problem) => assert.match(problem,
    failure === "archived Science" ? /archived bank.*saved set is still kept/ : /Page resume rendering failed.*set is still saved/));
  assert.equal(window.localStorage.getItem("liminal:session:v1"), saved);
  assert.equal(document.querySelectorAll(".lm-shell").length, 0);
  assert.equal(document.querySelector(".site-header").hasAttribute("inert"), false);
});

// Exercise the existing view adapters with their real functions and a
// controlled launcher; the shell/app integration tests above own launch().
function viewLaunchFunctions(file, names, ctx) {
  const source = fs.readFileSync(path.join(__dirname, "../src/app/views", file), "utf8");
  const functions = names.map((name) => {
    const match = source.match(new RegExp(`    (?:async )?function ${name}\\([\\s\\S]*?\\n    }`));
    assert.ok(match, `${name} exists in ${file}`);
    return match[0];
  });
  return vm.runInNewContext(`${functions.join("\n")}\n({${names.join(",")}})`, {
    ctx, core: require("../src/lib/core"),
  });
}

test("Practice reports both synchronous and deferred launch failures and returns late cancellation", async () => {
  const status = { textContent: "" };
  let reject;
  const ctx = {
    launch: () => new Promise((_, no) => { reject = no; }),
    setStatus: (node, message) => { node.textContent = message; },
  };
  const { tryLaunch } = viewLaunchFunctions("practice.js", ["tryLaunch"], ctx);
  const pending = tryLaunch({ questions: [mc] }, status);
  reject(Error("Deferred opening failed"));
  assert.equal(await pending, false);
  assert.equal(status.textContent, "Deferred opening failed");
  ctx.launch = () => { throw Error("Immediate opening failed"); };
  assert.equal(await tryLaunch({ questions: [mc] }, status), false);
  assert.equal(status.textContent, "Immediate opening failed");
  ctx.launch = async () => false;
  status.textContent = "";
  assert.equal(await tryLaunch({ questions: [mc] }, status), false);
  assert.equal(status.textContent, "");
});

test("Review keeps its start control busy until deferred launch settles and reports its failure", async () => {
  const status = { textContent: "" };
  const button = { disabled: false };
  let reject;
  const ctx = {
    confirmReplace: async () => true,
    launch: () => new Promise((_, no) => { reject = no; }),
    setStatus: (node, message) => { node.textContent = message; },
  };
  const { startSet } = viewLaunchFunctions("review.js", ["launchSet", "startSet"], ctx);
  const build = async () => ({ title: "Review set", questions: [mc] });
  const pending = startSet(button, status, build);
  await settled();
  assert.equal(button.disabled, true);
  reject(Error("Deferred review opening failed"));
  await pending;
  assert.equal(button.disabled, false);
  assert.equal(status.textContent, "The test screen could not open: Deferred review opening failed");
  ctx.launch = () => { throw Error("Immediate review opening failed"); };
  await startSet(button, status, build);
  assert.equal(button.disabled, false);
  assert.equal(status.textContent, "The test screen could not open: Immediate review opening failed");
  ctx.launch = async () => false;
  await startSet(button, status, build);
  assert.equal(button.disabled, false);
  assert.equal(status.textContent, "");
});


test("the transfer launcher keeps its replay code through the shell, saved set, report and progress", async () => {
  const question = { ...mc, id: "sat-math:transfer-equation:1", templateId: "transfer-equation", templateVersion: 1,
    skill: "Linear equations in one variable", difficulty: "Easy" };
  const run = { sectionKey: "sat-math", questions: [question], templateIds: [question.templateId],
    scenes: [], itemIdentities: [], servedMaskCode: "1", code: "1-transfer-0", setCode: "math-1-transfer-0" };
  const { document, window, ctx } = appFixture(false, undefined, { buildTransferRun: () => run });
  window.PRACTICE_TEMPLATES = { "sat-math": { templates: [{ id: question.templateId, bit: 0, version: 1,
    domain: question.domain, skill: question.skill, difficulty: question.difficulty }] } };
  window.LiminalFamilies = { "sat-math": [{ id: question.templateId, domain: question.domain,
    skill: question.skill, difficulty: question.difficulty }] };
  window.LiminalFamilyShared = { instantiate: () => question };
  let screen;
  const start = window.LiminalShell.start;
  window.LiminalShell.start = (options) => (screen = start(options));
  const opening = ctx.startTransfer("sat-math");
  await settled();
  document.head.querySelector("script").onload();
  assert.equal(await opening, 1);
  const unfinished = ctx.activeSession.load("set");
  assert.equal(unfinished.config.runCode, run.code);
  assert.equal(unfinished.config.setCode, run.setCode);
  assert.equal(unfinished.config.kind, "transfer");
  finishWrong(screen);
  assert.ok(screen.element.textContent.includes(`Set code ${run.setCode}`), "report names the replayable set");
  const progress = ctx.store.get();
  assert.equal(progress.sessions[0].kind, "transfer");
  assert.equal(progress.sessions[0].runCode, run.code);
  assert.equal(progress.attempts.length, 1);
  assert.equal(progress.attempts[0].setKind, "transfer");
  assert.equal(progress.attempts[0].runCode, run.code);
  assert.equal(ctx.activeSession.load("set"), null);
  screen.close();
});

function mountPracticeHtml(env) {
  const source = fs.readFileSync(path.join(__dirname, "../src/practice.html"), "utf8");
  const stack = [env.document.body];
  const voids = new Set(["meta", "link", "input", "br", "hr", "img"]);
  for (const match of source.matchAll(/<!--[\s\S]*?-->|<![^>]*>|<\/?([a-z][a-z0-9-]*)\b([^>]*)>|([^<]+)/gi)) {
    if (!match[1]) continue;
    const tag = match[1].toLowerCase();
    if (match[0].startsWith("</")) { if (!voids.has(tag) && stack.length > 1) stack.pop(); continue; }
    const element = env.document.createElement(tag);
    for (const [, key, value] of match[2].matchAll(/([a-z][\w-]*)(?:="([^"]*)")?/gi)) {
      element.setAttribute(key, value || "");
      if (["value", "type", "name", "href"].includes(key)) element[key] = value || "";
      if (key === "checked") element.checked = true;
    }
    stack.at(-1).appendChild(element);
    if (!voids.has(tag)) stack.push(element);
  }
}

test("ACT Writing self-review displays all four 1-6 rubric domains without scoring or saving ratings", () => {
  const env = shellFixture();
  const essay = {
    id: "act-writing-0001",
    sectionKey: "act-writing",
    test: "ACT",
    section: "Writing",
    responseType: "essay",
    stem: "Evaluate three perspectives on public transit expansion.",
    stimulus: { type: "writing-prompt", content: "Perspective 1... Perspective 2... Perspective 3..." },
    domain: "Ideas and Analysis",
    skill: "Engage perspectives",
    correctAnswer: {
      reviewCriteria: ["State a clear thesis.", "Engage all three perspectives."],
      sampleThesis: "Targeted transit expansion works best alongside local zoning reform.",
      outline: ["Introduce the tradeoff.", "Evaluate all three perspectives."],
    },
  };
  let finished = null;
  const screen = env.window.LiminalShell.start({
    questions: [essay],
    feedback: "instant",
    sectionKey: "act-writing",
    onFinish: (result) => { finished = result; },
  });
  const textarea = screen.element.querySelector("#lm-essay-input");
  textarea.value = "Transit investments create durable value when paired with housing density.";
  textarea.dispatch("input");
  screen.element.querySelector(".lm-next").click();
  screen.element.querySelector(".lm-next").click();
  assert.equal(screen.element.dataset.view, "report");
  assert.ok(finished, "essay session finishes");
  assert.equal(finished.items[0].correct, null, "essay remains unscored");
  assert.equal(finished.items[0].rubricScore, undefined, "no rubric rating stored");
  screen.element.querySelector(".lm-back").click();
  const rubric = screen.element.querySelector(".lm-rubric");
  assert.ok(rubric, "ACT Writing self-review rubric section renders");
  const text = rubric.textContent;
  for (const domain of ["Ideas and Analysis", "Development and Support", "Organization", "Language Use and Conventions"]) {
    assert.ok(text.includes(domain), `rubric includes ${domain}`);
  }
  for (const band of ["5–6:", "3–4:", "1–2:"]) {
    assert.ok(text.includes(band), `rubric includes ${band} descriptor band`);
  }
  assert.match(text, /self-review only.*does not score or record essay ratings/i);
  screen.close();
});

test("app.js startDrill draws a coherent whole passage set for ACT English and Reading", async () => {
  const { window, ctx } = appFixture();
  const makePassage = (passageId, skills) => skills.map((skill, idx) => ({
    id: `act-english-${passageId}-${String(idx + 1).padStart(2, "0")}`, passageId, sectionKey: "act-english", test: "ACT", section: "English",
    responseType: "multiple-choice", stem: `${passageId} Q${idx + 1}`, choices: ["A", "B", "C", "D"], correctAnswer: 0,
    domain: "Conventions of Standard English", skill, stimulus: { type: "passage", content: `Passage ${passageId}.` },
  }));
  const passageBank = [
    ...makePassage("p1", ["Punctuation", "Usage", "Style", "Usage", "Style", "Usage", "Style", "Usage", "Style", "Usage"]),
    ...makePassage("p2", ["Punctuation", "Punctuation", "Usage", "Punctuation", "Style", "Punctuation", "Usage", "Style", "Usage", "Style"]),
  ];
  window.PRACTICE_BANKS = { "act-english": passageBank };
  let launchedOptions = null;
  const origStart = window.LiminalShell.start;
  window.LiminalShell.start = (options) => {
    launchedOptions = options;
    return origStart(options);
  };
  const opened = await ctx.startDrill({ sectionKey: "act-english", skill: "Punctuation", count: 10 });
  assert.equal(opened, 10, "opens the complete 10-question passage richest in Punctuation");
  assert.deepEqual([...new Set(launchedOptions.questions.map((q) => q.passageId))], ["p2"]);
  assert.deepEqual(launchedOptions.questions.map((q) => q.id), passageBank.filter((q) => q.passageId === "p2").map((q) => q.id));
  assert.match(launchedOptions.title, /passage set/i);
  assert.match(launchedOptions.notice, /Passage-grouped drill: 1 complete passage \(10 questions\)/);
  const words = ctx.stepWords({
    kind: "skill", sectionKey: "act-english", domain: "Conventions of Standard English", skill: "Punctuation",
    level: null, levelWhy: "accuracy-only", reason: "lowest-accuracy",
    row: { sectionKey: "act-english", skill: "Punctuation", correct: 2, attempted: 5, tiered: false },
  });
  assert.equal(words.button, "Start passage drill");
  window.LiminalShell.closeAll && window.LiminalShell.closeAll();
});

test("ACT Progress skill map shows Accuracy without Hard/Gate and records official 1-36 scores beside 28-day accuracy", async () => {
  const env = environment();
  mountPracticeHtml(env);
  const { window, document } = env;
  const catalog = require("../content/catalog.json");
  const Progress = require("../src/lib/progress");
  const Analytics = require("../src/lib/analytics");
  const practice = require("../src/lib/practice");
  window.LiminalAnalytics = Analytics;
  window.LiminalProgressIO = require("../src/lib/progress-io");
  const now = new Date(2026, 9, 15, 12).getTime();
  const makeAct = (id, sectionKey, domain, skill, correct, daysAgo) => ({
    id, questionId: `${sectionKey}-${id}`, sectionKey, test: "ACT", domain, skill,
    difficulty: "Hard", source: "bank", correct, answered: true, hinted: false,
    timestamp: now - daysAgo * 86400000,
  });
  let record = Progress.recordAttempts(Progress.empty(), [
    // 4 of 6 right in Punctuation -> 67%
    ...Array.from({ length: 6 }, (_, i) => makeAct(`p${i}`, "act-english", "Conventions of Standard English", "Punctuation", i < 4, 2)),
    // 2 of 3 right in Usage -> "Not enough data"
    ...Array.from({ length: 3 }, (_, i) => makeAct(`u${i}`, "act-english", "Conventions of Standard English", "Usage", i < 2, 2)),
    // 3 of 4 right in ACT Math
    ...Array.from({ length: 4 }, (_, i) => makeAct(`m${i}`, "act-mathematics", "Preparing for Higher Math", "Algebra", i < 3, 2)),
  ]);
  const section = (key) => catalog.sections.find((s) => s.key === key);
  const ctx = {
    core: window.PracticeCore, practice, Progress, catalog, runs: require("../src/lib/runs"), DRILL_COUNT: 10,
    store: { get: () => record },
    update: (change) => {
      record = change(record);
      view.onProgressChange(true);
      return { ok: true, progress: record };
    },
    currentTest: () => "ACT",
    sectionByKey: section,
    testSections: () => catalog.sections.filter((s) => s.test === "ACT"),
    registry: () => null, templatesNow: () => [], bankIfLoaded: () => [], desmosRoutes: () => null, templateInfo: () => ({}),
    activeSession: { load: () => null }, showView() {},
    guide: () => {
      const sections = catalog.sections.filter((s) => s.test === "ACT" && s.key !== "act-writing");
      const rows = Analytics.skillMap(record.attempts, sections, { tiered: () => false });
      return { test: "ACT", sections, rows, recentSection: "act-english", placements: {}, dueCount: 0, plans: {},
        step: () => Analytics.nextStep(rows, { attempts: record.attempts, now }), lessonStep: () => null,
        row: (k, sk) => rows.find((r) => r.sectionKey === k && r.skill === sk) };
    },
    levelWords: () => "", stepWords: () => ({ title: "Punctuation", reason: "Lowest accuracy.", button: "Start passage drill" }),
    formatNumber: String, formatDuration: String, sectionLabel: (key) => section(key).shortLabel,
    setStatus: (node, message, type) => { node.textContent = message; node.className = `status-line ${type || ""}`; },
  };
  env.load("views/progress.js");
  const view = window.LiminalViews.progress(ctx);
  await view.open({});

  // P0.1: ACT Skill Map headers and cells.
  const skillTable = document.querySelector("#skillTableWrap table.skill-map");
  assert.ok(skillTable);
  const headers = skillTable.querySelectorAll("thead th").map((th) => th.textContent);
  assert.deepEqual(headers, ["Skill", "Answered", "Accuracy", "State", "Study"]);
  const mapText = skillTable.textContent;
  assert.ok(mapText.includes("67%"), "shows overall accuracy percentage for >=5 attempts");
  assert.ok(mapText.includes("4 of 6"), "shows correct of attempted");
  assert.ok(mapText.includes("Not enough data"), "shows Not enough data below 5 attempts");
  assert.ok(mapText.includes("2 of 3"), "shows correct of attempted below 5 attempts");
  assert.ok(skillTable.querySelectorAll("a").some((a) => a.textContent === "Practice"), "includes Practice action link");
  assert.doesNotMatch(mapText, /\bNo gate\b|\bHard\b|\bMastered\b/, "never displays SAT Hard/Gate/Mastered for ACT");

  // P2.3: ACT Official Scores card is visible, records 1-36 scores, and compares against 28-day raw accuracy.
  const officialCard = document.querySelector(".official-card");
  assert.equal(officialCard.classList.contains("hidden"), false, "Official scores card visible for ACT");
  const form = officialCard.querySelector("form.official-form");
  form.querySelector('input[name="date"]').value = "2026-10-15";
  form.querySelector('select[name="kind"]').value = "act-practice";
  form.querySelector('input[name="label"]').value = "Official ACT Practice 1";
  form.querySelector('input[name="composite"]').value = "29";
  form.querySelector('input[name="english"]').value = "31";
  form.querySelector('input[name="actMath"]').value = "28";
  form.querySelector('input[name="reading"]').value = "29";
  form.querySelector('input[name="science"]').value = "27";
  form.querySelector('input[name="writing"]').value = "10";
  form.dispatch("submit");
  await settled();

  assert.equal(Progress.officialScoresFor(record, "ACT").length, 1);
  assert.equal(Progress.officialScoresFor(record, "ACT")[0].composite, 29);
  const scoreTable = officialCard.querySelector("table.official-table");
  assert.ok(scoreTable, "ACT official score comparison table renders");
  assert.deepEqual(scoreTable.querySelectorAll("thead th").map((th) => th.textContent),
    ["Test date", "Test", "Composite", "English", "Math", "Reading", "Science", "Writing", ""]);
  const scoreText = scoreTable.textContent;
  assert.ok(scoreText.includes("Official ACT Practice 1"));
  assert.ok(scoreText.includes("Liminal core 69% of 13"), "shows 28-day Liminal core accuracy beside Composite");
  assert.ok(scoreText.includes("Liminal 67% of 9"), "shows 28-day Liminal English accuracy");
  assert.ok(scoreText.includes("Liminal 75% of 4"), "shows 28-day Liminal Math accuracy");
  assert.doesNotMatch(scoreText, /Hard|predicted|estimated/i, "no Hard tiers or score predictions");
});

test("Practice offers the 40:00 ACT Writing timer with untimed optional, and avoids duplicate confirmReplace calls", async () => {
  const env = environment();
  mountPracticeHtml(env);
  const { window, document } = env;
  const catalog = require("../content/catalog.json");
  const Progress = require("../src/lib/progress");
  const Analytics = require("../src/lib/analytics");
  const practice = require("../src/lib/practice");
  window.LiminalAnalytics = Analytics;
  const record = Progress.empty();
  const writingPrompt = {
    id: "act-writing-0001", sectionKey: "act-writing", test: "ACT", section: "Writing",
    responseType: "essay", stem: "Write an essay.", domain: "Ideas and Analysis", skill: "Engage perspectives",
  };
  const launched = [];
  let confirmCalls = 0;
  let testCalls = 0;
  let drillCalls = 0;
  const section = (key) => catalog.sections.find((s) => s.key === key);
  const ctx = {
    core: window.PracticeCore, practice, Progress, catalog, runs: require("../src/lib/runs"), DRILL_COUNT: 10,
    store: { get: () => record },
    update: () => ({ ok: true, progress: record }),
    currentTest: () => "ACT",
    sectionByKey: section,
    testSections: () => catalog.sections.filter((s) => s.test === "ACT"),
    registry: () => null, templatesNow: () => [],
    bankIfLoaded: (key) => (key === "act-writing" ? [writingPrompt] : []),
    loadBank: async (key) => (key === "act-writing" ? [writingPrompt] : []),
    desmosRoutes: () => null, templateInfo: () => ({}),
    activeSession: { load: () => null }, showView() {},
    confirmReplace: async () => { confirmCalls += 1; return true; },
    launch: async (config) => { launched.push(config); return true; },
    startTest: async () => { testCalls += 1; return true; },
    startDrill: async () => { drillCalls += 1; return 1; },
    guide: () => ({ test: "ACT", sections: catalog.sections.filter((s) => s.test === "ACT" && s.key !== "act-writing"),
      rows: [], recentSection: "act-writing", placements: {}, dueCount: 0, plans: {}, step: () => null, lessonStep: () => null, row: () => null }),
    levelWords: () => "", stepWords: () => null,
    formatNumber: String,
    formatDuration: (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; },
    sectionLabel: (key) => section(key).shortLabel,
    setStatus: (node, message, type) => { node.textContent = message; node.className = `status-line ${type || ""}`; },
  };
  env.load("views/practice.js");
  const view = window.LiminalViews.practice(ctx);
  view.open({});
  await settled();
  const sectionSelect = document.getElementById("sectionSelect");
  sectionSelect.value = "act-writing";
  sectionSelect.dispatch("change");
  await settled();
  const countInput = document.getElementById("countInput");
  const timedCheck = document.getElementById("timedCheck");
  const timedNote = document.getElementById("timedNote");
  assert.equal(countInput.value, "1", "ACT Writing defaults to 1 prompt");
  assert.equal(timedCheck.disabled, false, "ACT Writing enables timed mode");
  assert.match(timedNote.textContent, /1 prompt in 40:00, the real test's time limit\./);

  // Timed launch uses 2400s (40:00).
  timedCheck.checked = true;
  document.getElementById("practiceForm").dispatch("submit");
  await settled();
  assert.equal(launched.length, 1);
  assert.equal(launched[0].timeLimitSeconds, 2400);

  // Untimed launch stays available (null time limit).
  timedCheck.checked = false;
  document.getElementById("practiceForm").dispatch("submit");
  await settled();
  assert.equal(launched.length, 2);
  assert.equal(launched[1].timeLimitSeconds, null);

  // P3.3: startTest and startDrill delegate replacement confirmation to app.js without double-calling ctx.confirmReplace.
  confirmCalls = 0;
  document.querySelector('[data-test-kind="full"]').click();
  await settled();
  assert.equal(testCalls, 1);
  assert.equal(confirmCalls, 0, "startTest does not double-call confirmReplace");
  document.getElementById("drillForm").dispatch("submit");
  await settled();
  assert.equal(drillCalls, 1);
  assert.equal(confirmCalls, 0, "startDrill does not double-call confirmReplace");
});
