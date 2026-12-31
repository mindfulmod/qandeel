// The garden's font shows Quran.com's small meem after a doubled end-vowel as a
// real one. Those words must be shown as Tanzil's text has them (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../../..");
const N = (t) => t.normalize("NFC");
const window = { MiftahGame: {} };
for (const f of ["data/letters", "letters/LettersWorlds", "letters/WordTree"]) vm.runInNewContext(fs.readFileSync(path.join(root, `src/${f}.js`), "utf8"), { window, console });
const ns = window.MiftahGame;
const words = [1, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114].flatMap((n) => JSON.parse(fs.readFileSync(path.join(root, `data/surah-${n}.json`), "utf8")).ayahs.flatMap((a) => a.words.map((w) => ({ at: `${n}:${a.number}`, ...w }))));

test("only the twelve words that slide into the next one change, and only by the small meem", () => {
  const changed = words.filter((w) => ns.shownWord(w.arabic) !== N(w.arabic));
  assert.deepEqual(changed.map((w) => w.at), ["105:2", "105:4", "105:4", "105:5", "106:4", "107:4", "109:4", "110:2", "111:1", "111:3", "111:3", "111:5"]);
  for (const w of changed) assert.equal(ns.shownWord(w.arabic), N(w.arabic).replace(/[ۭۢ]/u, ""));
});

test("a true small meem stays", () => {
  const kept = words.filter((w) => /[ۭۢ]/u.test(ns.shownWord(w.arabic)));
  assert.deepEqual(kept.map((w) => w.at), ["105:5", "106:4", "110:3", "111:5", "112:4"]);
});

test("the word tree shows the same words", () => {
  assert.doesNotMatch(ns.WordTree.wordHTML({ arabic: "عَابِدٌۭ" }, "عبد"), /ۭ/u);
  assert.match(ns.WordTree.wordHTML({ arabic: "أَحَدٌۢ" }, "أحد"), /ۢ/u);
});

test("a treasure sticker's recitation is numbered by its own word", () => {
  const game = fs.readFileSync(path.join(root, "src/letters/LettersGame.js"), "utf8");
  const table = game.slice(game.indexOf("const TREASURY = {"), game.indexOf("const pad3 = (n)"));
  assert.match(table, /lantern: \[24, 35, 9, "[^"]+", ""/u);
  assert.match(table, /key: \[6, 59, 2, "[^"]+", ""/u);
});
