// After its chapter, practice brings in the long sounds the garden's own words
// need (2027-01-01). The chapter teaches them on Ba only.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (file) => fs.readFileSync(path.join(__dirname, "../../..", file), "utf8");

function garden() {
  const store = new Map(), window = {};
  const context = { window, AbortController, setTimeout, clearTimeout, fetch: async () => ({ ok: false }),
    localStorage: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) } };
  for (const f of ["src/data/letters.js", ...["LettersBoot", "LettersStrength", "LettersLearning", "LettersWorlds"].map((n) => `src/letters/${n}.js`)])
    vm.runInNewContext(read(f), context);
  const ns = window.MiftahGame, worlds = new ns.LettersWorlds(), ids = worlds.worlds.map((w) => w.id);
  const heard = (id) => ns.LettersStrength.recordOutcome({ itemId: id, correct: true, evidence: "supported_visible_matching", skill: "syllable" });
  return { ns, worlds, heard, upTo: (id) => ids.slice(0, ids.indexOf(id) + 1) };
}
const FATHA = "\u064e", KASRA = "\u0650", DAMMA = "\u064f";
// Plays n visits, answering for the letter each one brings.
const visits = (g, done, n) => Array.from({ length: n }, () => {
  const day = g.worlds.dailySession(done);
  if (day.meet[0]) g.heard(day.meet[0].id);
  g.ns.LettersStrength.beginReview(day.items());
  return day;
});

const LONG = /^.(\u064eا|\u0650ي|\u064fو)$/;
const LETTERS = "بتثجحخدذرزسشصضطظعغفقكلمنهوي";

// Counts the long sounds again from the surah files, most used first.
function inWords() {
  const dir = path.join(__dirname, "../../../data"), count = new Map();
  for (const surah of [1, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114]) // the garden's own
    for (const ayah of JSON.parse(fs.readFileSync(path.join(dir, `surah-${surah}.json`), "utf8")).ayahs) for (const word of ayah.words) {
      const plain = word.arabic.normalize("NFD").replace(/[\u0640\u0651\u0653]/g, "").normalize("NFC");
      for (const [sound] of plain.matchAll(/[\u0621-\u064a](?:\u064eا|\u0650ي|\u064fو)(?![\u064b-\u0652\u0670])/g))
        if (LETTERS.includes(sound[0])) count.set(sound, (count.get(sound) || 0) + 1);
    }
  return count;
}

test("the long sounds in the garden's words come first, the most used first", () => {
  const g = garden(), count = inWords(), met = visits(g, g.upTo("long-sounds"), 40).map((day) => day.meet[0].id);
  assert.deepEqual([...met].sort(), [...count.keys()].sort());
  const uses = met.map((id) => count.get(id));
  assert.deepEqual(uses, [...uses].sort((a, b) => b - a));
});

test("every other sound follows, and no short sound already heard inside a long card comes again", () => {
  const g = garden(), met = visits(g, g.upTo("long-sounds"), 200).flatMap((day) => Array.from(day.meet, (i) => i.id));
  assert.equal(new Set(met).size, met.length);
  const long = met.filter((id) => LONG.test(id)), short = met.filter((id) => !LONG.test(id));
  assert.equal(long.length, 81);
  assert.equal(short.length, 81 - 40);
  assert.ok(short.every((id) => !met.slice(0, 40).some((l) => l.startsWith(id))));
});

test("a card says the short sound, the stretching letter, then the long sound, and all three have a recording", () => {
  const g = garden(), clips = { window: { MiftahGame: {} } };
  vm.runInNewContext(read("src/letters/LetterVoiceClips.js"), clips);
  const has = (text) => !!clips.window.MiftahGame.LETTER_VOICE_CLIPS[text.normalize("NFC")];
  for (const day of visits(g, g.upTo("long-sounds"), 40)) {
    const [fresh] = day.meet;
    assert.equal(fresh.parts[0].speak, fresh.id.slice(0, 2));
    assert.equal(fresh.parts[1].display, fresh.id[2]);
    for (const said of [fresh.speak, ...fresh.parts.map((p) => p.speak)]) assert.ok(has(said), said);
  }
});

test("still one new thing a visit, no more rounds, and never asked before it is heard", () => {
  const g = garden(), seen = new Set(["بَ", "بِ", "بُ", "بَا", "بِي", "بُو"]);
  seen.forEach(g.heard);
  for (const day of visits(g, g.upTo("leen"), 60)) {
    assert.equal(day.meet.length, 1);
    seen.add(day.meet[0].id); seen.add(day.meet[0].id.slice(0, 2));
    assert.ok(day.plan.reduce((sum, step) => sum + step.rounds, 0) <= 5);
    for (const step of day.plan) for (const i of step.items)
      if (LONG.test(i.id) || /^.[\u064e\u064f\u0650]$/.test(i.id)) assert.ok(seen.has(i.id), i.id);
  }
});

test("before its chapter no long sound is brought in, and a new one is matched by eye", () => {
  const g = garden();
  assert.ok(visits(g, g.upTo("standing"), 90).every((day) => day.meet.every((i) => !LONG.test(i.id))));
  const h = garden(), day = h.worlds.dailySession(h.upTo("long-sounds")), [fresh] = day.meet;
  const rounds = h.ns.LettersLearning.planRounds({ items: day.plan[0].items, extraItems: day.extraItems(), rounds: 2, worldId: "daily", activity: "pop", allowRecall: true });
  assert.equal(rounds.find((r) => r.target === fresh).promptMode, "match");
});
