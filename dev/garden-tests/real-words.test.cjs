// Twin Crown's wrong answers are real, unaltered words (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "../../..");
const N = (t) => t.normalize("NFC"), CROWN = "ّ";

test("every other card is a recited word from the surahs, and one of the two wears a crown", async () => {
  const window = { MiftahGame: {} };
  const context = { window, console, Date, AbortController, setTimeout, clearTimeout, document: {}, localStorage: { getItem: () => null, setItem() {} },
    fetch: async (url) => ({ ok: true, json: async () => JSON.parse(fs.readFileSync(path.join(root, url), "utf8")) }) };
  for (const f of ["data/letters", "letters/LettersBoot", "letters/LettersWorlds", "letters/GardenPractice", "letters/WordGames"]) vm.runInNewContext(fs.readFileSync(path.join(root, `src/${f}.js`), "utf8"), context);
  const ns = window.MiftahGame, worlds = new ns.LettersWorlds();
  await worlds.loadWords();
  const real = new Set();
  for (const s of worlds.surahs.values()) for (const a of s.ayahs) for (const w of a.words) real.add(N(w.arabic));
  const all = worlds.worlds.map((w) => w.id), game = Object.create(ns.GardenPractice.TwinCrown.prototype);
  game.real = worlds.readableWords(2, 5, all);
  const targets = [...game.real, ...worlds.worlds.filter((w) => /^shaddah/.test(w.id)).flatMap((w) => w.catalogue)];
  let shared = 0, crowned = 0;
  for (const t of targets) {
    const rivals = game.rivals(t.display);
    if (!rivals.length) continue;
    for (const r of rivals) {
      assert.ok(real.has(N(r.display)), r.display);
      assert.ok(r.audioPath);
      assert.notEqual(N(r.display).includes(CROWN), N(t.display).includes(CROWN));
      assert.doesNotMatch(r.display.replace(/[ً-ٰٟ]/gu, ""), /لله$/u, "Allah's name is never the wrong card");
    }
    if (N(t.display).includes(CROWN)) { crowned += 1; if (game.sameLetter(t.display, rivals[0].display)) shared += 1; }
  }
  assert.ok(shared / crowned > .8, `${shared} of ${crowned} crowned words meet the same letter without its crown`);
});
