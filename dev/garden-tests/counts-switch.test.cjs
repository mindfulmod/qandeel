const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..", "..", "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

function page(saved = {}) {
  const store = new Map(Object.entries(saved)), scripts = [], sent = [];
  const localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
  const window = { MiftahGame: {}, localStorage, fetch: (url) => { sent.push(url); return Promise.resolve("real"); },
    document: { createElement: () => ({ dataset: {} }), head: { appendChild: (s) => scripts.push(s) } } };
  vm.runInContext(read("src/letters/LettersAnalytics.js"), vm.createContext({ window, JSON, Array, Promise, String, Response }), { filename: "LettersAnalytics.js" });
  return { A: window.MiftahGame.LettersAnalytics, window, scripts, sent };
}

const ON = { "quran-trainer:analytics-on": "1" };

test("the counts start off, and only a grown-up's yes turns them on", () => {
  const { A, window, scripts } = page();
  const named = [];
  window.plausible = (name) => named.push(name);
  A.visit(); A.activity("feed"); A.letterStrength("\u0628", 0.9);
  assert.equal(A.enabled(), false);
  assert.equal(scripts.length, 0);
  assert.deepEqual(named, []);
  A.setEnabled(true);
  A.activity("feed");
  assert.deepEqual(named, ["Activity"]);
});

test("the answer is kept for the next visit, and an older no is still a no", () => {
  const first = page();
  first.A.setEnabled(true);
  const kept = () => Object.fromEntries(["quran-trainer:analytics-on", "quran-trainer:analytics-off", "plausible_ignore"].map((k) => [k, first.window.localStorage.getItem(k)]).filter(([, v]) => v !== null));
  assert.equal(page(kept()).A.enabled(), true);
  first.A.setEnabled(false);
  assert.deepEqual(kept(), { "quran-trainer:analytics-off": "1", plausible_ignore: "true" });
  assert.equal(page(kept()).A.enabled(), false);
});

test("the grown-ups' page says the counts start off", () => {
  assert.match(read("src/letters/LettersGame.js"), /anonymous counts\. They start off\./);
});

test("with the counts off, the page never contacts the statistics service", () => {
  assert.equal(page({ "quran-trainer:analytics-off": "1" }).scripts.length, 0);
  assert.doesNotMatch(read("letters.html"), /<script[^>]+plausible\.io/);
});

test("the script loads once while the counts are on, or when they are turned on", () => {
  const on = page(ON);
  on.A.setEnabled(true);
  assert.equal(on.scripts.length, 1);
  assert.equal(on.scripts[0].dataset.domain, "qandeel.app");
  const off = page({ "quran-trainer:analytics-off": "1" });
  off.A.setEnabled(true);
  assert.equal(off.scripts.length, 1);
});

test("turning the counts off also stops a script that is already running", async () => {
  const { A, window, sent } = page(ON);
  await window.fetch("https://plausible.io/api/event");
  A.setEnabled(false);
  await window.fetch("https://plausible.io/api/event");
  await window.fetch("data/surah-1.json");
  assert.deepEqual(sent, ["https://plausible.io/api/event", "data/surah-1.json"]);
});

test("the counts stay off, and a letter is counted once, when nothing can be saved", () => {
  const { A, window } = page(ON);
  window.localStorage.setItem = () => { throw new Error("full"); };
  const named = [];
  window.plausible = (name) => named.push(name);
  for (let i = 0; i < 3; i += 1) A.letterStrength("\u0628", 0.9);
  assert.deepEqual(named, ["Item Strong"]);
  A.setEnabled(false);
  assert.equal(A.enabled(), false);
  A.activity("feed");
  assert.equal(named.length, 1);
  A.setEnabled(true);
  assert.equal(A.enabled(), true);
});
