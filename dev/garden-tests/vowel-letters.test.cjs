// Practice brings in the letters never heard with their vowel (2027-01-01).
// The vowel chapters voice about four letters each; the rest came by chance.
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

test("nothing is brought in before the fatha chapter is finished", () => {
  const g = garden(), done = g.upTo("fatha").slice(0, -1);
  assert.ok(visits(g, done, 5).every((day) => day.meet.length === 0 && day.plan.every((step) => step.rounds === 2)));
});

test("every letter is heard with its fatha, one a visit, names that open with the sound first", () => {
  const g = garden(), days = visits(g, g.upTo("fatha"), 30), met = days.flatMap((day) => Array.from(day.meet, (i) => i.id));
  assert.equal(new Set(met).size, 27);
  assert.equal(met.length, 27);
  assert.ok(days.every((day) => day.meet.length <= 1));
  assert.ok(met.every((id) => id.endsWith(FATHA)));
  assert.deepEqual(met.slice(-5).map((id) => id[0]).sort(), ["ج", "س", "ش", "م", "ن"].sort());
});

test("kasra and damma follow in the same way, for a child already past those chapters too", () => {
  const g = garden(), met = visits(g, g.upTo("long-sounds"), 85).flatMap((day) => Array.from(day.meet, (i) => i.id));
  assert.equal(new Set(met).size, 81);
  assert.deepEqual([...new Set(met.map((id) => id[1]))], [FATHA, KASRA, DAMMA]);
  assert.equal(visits(g, g.upTo("long-sounds"), 1)[0].meet.length, 0);
});

test("the new letter is found right after it is heard, and the visit has no more rounds than before", () => {
  const g = garden();
  for (const day of visits(g, g.upTo("long-sounds"), 40)) {
    const [fresh] = day.meet;
    assert.deepEqual(Array.from(fresh.parts, (p) => p.display[0] === fresh.id[0] || p.display.includes(fresh.id[1])), [true, true]);
    assert.ok(day.plan[0].items.length === 2 && day.plan[0].items.includes(fresh));
    assert.notEqual(day.plan[0].items[0], fresh);
    assert.ok(day.plan.reduce((sum, step) => sum + step.rounds, 0) <= 5);
  }
});

test("no letter is asked with a vowel it was never heard with", () => {
  const g = garden(), seen = new Set();
  for (const day of visits(g, g.upTo("fatha"), 20)) {
    day.meet.forEach((i) => seen.add(i.id));
    for (const step of day.plan) for (const i of step.items) if (i.objective === "syllable") assert.ok(seen.has(i.id), i.id);
  }
});

test("a hard patch and the quick game bring nothing new, and looking changes nothing saved", () => {
  const g = garden(), done = g.upTo("fatha");
  assert.equal(g.worlds.dailySession(done, { easy: true }).meet.length, 0);
  assert.equal(g.worlds.dailySession(done, { challenge: true }).meet.length, 0);
  const first = g.worlds.dailySession(done).meet[0].id;
  assert.equal(g.worlds.dailySession(done).meet[0].id, first);
  assert.deepEqual(Object.keys(g.ns.LettersStrength.map), []);
});

test("the new letter is matched by eye, never asked by ear alone", () => {
  const g = garden(), day = g.worlds.dailySession(g.upTo("fatha")), fresh = day.meet[0];
  const rounds = g.ns.LettersLearning.planRounds({ items: day.plan[0].items, extraItems: day.extraItems(), rounds: 2, worldId: "daily", activity: "pop", allowRecall: true });
  const round = rounds.find((r) => r.target === fresh);
  assert.equal(round.promptMode, "match");
  assert.equal(round.options.length, 2);
});

test("the game shows the new letter first: its name, the mark's name, then the sound", () => {
  const game = read("src/letters/LettersGame.js");
  assert.match(game, /if \(world\.meet\?\.length\) this\.renderMeet\(\);/);
  assert.match(game, /if \(s\.daily\) this\.say\(parts\[0\]\); else speakCard\(\);/);
});

test("a letter joined with its mark speaks once the mark is drawn, and a tap in between is not repeated", () => {
  const game = read("src/letters/LettersGame.js"), meet = game.slice(game.indexOf("renderMeet() {"));
  assert.match(meet, /const ink = parts && !this\.prefersReducedMotion\(\) \? parseFloat\(cardEl\.querySelector\("\.sign-strokes"\)/);
  assert.match(meet, /turn === this\.speechTurn\) sayWithMe\(\); \}, ink \* 1000 \+ 250\)/);
  // The drawing time is read from the sign itself, so it must still be there.
  assert.match(read("src/letters/LettersArt.js"), /class="sign-strokes" style="--t:\$\{t\.toFixed\(2\)\}s"/);
});
