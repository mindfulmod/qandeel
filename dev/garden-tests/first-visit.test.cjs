// The egg needs only part of the garden; the rest arrives while it hatches (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../../..");
const html = fs.readFileSync(path.join(root, "letters.html"), "utf8");
const boot = html.slice(html.lastIndexOf("<script>") + 8, html.lastIndexOf("</script>"));

async function open(saved, { fail = false, retried = false } = {}) {
  const log = [], late = [1, 2].map((i) => ({ getAttribute: () => `late${i}.js` })), sheet = { set rel(v) { this.now = v; setTimeout(this.onload, 1); } };
  const Game = class { constructor() { log.push("start"); this.ready = Promise.resolve(); } name() { return "StoryStars"; } };
  const ns = { LettersArt: { storybook() {} }, LettersGame: Game }, window = { MiftahGame: ns, addEventListener() {} };
  const context = { window, String, Promise, Object, setTimeout: (f) => setTimeout(f, 0), localStorage: saved, sessionStorage: { getItem: () => (retried ? "1" : null), setItem() {} }, navigator: {},
    location: { protocol: "https:", reload: () => log.push("reload") },
    document: { getElementById: () => ({}), createElement: () => ({}), body: { appendChild: (s) => { log.push(s.src); setTimeout(fail ? s.onerror : s.onload, 1); } }, querySelectorAll: (q) => (q.startsWith("link") ? [sheet] : late) } };
  vm.runInNewContext(boot, context);
  await new Promise((r) => setTimeout(r, 40));
  return { log, sheet, ns };
}
test("a new child gets the egg first, then the rest", async () => {
  const { log, sheet, ns } = await open({});
  assert.deepEqual(log, ["start", "late1.js", "late2.js"]);
  assert.equal(sheet.now, "stylesheet");
  assert.equal(ns.gardenLoading, null);
});
test("a child with a pet, on any profile, waits for the whole garden", async () => {
  for (const key of ["pet", "@p2:pet", "profiles"]) assert.deepEqual((await open({ [`quran-trainer:letters:${key}`]: "1" })).log, ["late1.js", "late2.js", "start"], key);
});
test("a dropped network is retried once, never in a loop", async () => {
  assert.deepEqual((await open({}, { fail: true })).log, ["start", "late1.js", "late2.js", "reload"]);
  assert.deepEqual((await open({}, { fail: true, retried: true })).log, ["start", "late1.js", "late2.js"]);
});
test("the flower paints before the styles, and both ways out of the egg wait for the rest", () => {
  assert.ok(html.indexOf('id="letters-app"') < html.indexOf('rel="stylesheet"'));
  const game = fs.readFileSync(path.join(root, "src/letters/LettersGame.js"), "utf8");
  assert.match(game, /withWholeGarden\(go\) \{\s+const rest = ns\.gardenLoading;\s+if \(!rest\) return go\(\);\s+this\.showLoading\(\);/);
  assert.match(game, /this\.withWholeGarden\(\(\) => this\.renderVillage\(\)\)/);
  assert.match(game, /this\.withWholeGarden\(\(\) => this\.renderGrownup\(\)\)/);
  for (const f of ["LettersGame", "LettersArt", "LettersWorlds", "LettersPetRig", "StoryStars"]) assert.match(html, new RegExp(`<script src="src/letters/${f}\\.js`), f);
});
