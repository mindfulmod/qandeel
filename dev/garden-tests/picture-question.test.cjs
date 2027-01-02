// Picture question (v465): one thing, two letters, before a letter chapter's last game.
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, "../../.."), read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const window = { MiftahGame: {} }, ctx = vm.createContext({ window, document: {}, performance, setTimeout, clearTimeout });
for (const f of ["data/letters", "letters/LettersStrokes", "letters/GardenAnimals", "letters/LetterFriends", "letters/LetterVoiceClips", "letters/LettersLearning", "letters/ThingToLetter"]) vm.runInContext(read(`src/${f}.js`), ctx);
const ns = window.MiftahGame, art = read("src/letters/LettersArt.js");
ns.LettersArt = { stickerMotif: (id) => new RegExp(`\\n    ${id}: \``).test(art) ? "<svg ><path d=''/></svg>" : "<svg ></svg>", letterSign: () => "" };
vm.runInContext(read("src/letters/PictureQuestion.js"), ctx);
const Q = ns.PictureQuestion, packs = ns.LETTERS_DATA.packs.map((p) => p.letters.map((l) => ({ id: l.char, display: l.char })));
const recorded = (w) => !!ns.LETTER_VOICE_CLIPS[w.normalize("NFC")];
const all = (i, o = {}) => Array.from({ length: 200 }, () => Q.pick({ letters: packs[i], extras: packs.slice(0, i).flat(), recorded, ...o }));

test("every letter chapter has a question, and its two letters neither look nor sound alike", () => {
  packs.forEach((_, i) => all(i).forEach((q) => {
    assert.ok(q, `chapter ${i + 1}`);
    assert.equal(q.options.length, 2); assert.ok(q.options.includes(q.item));
    const other = q.options.find((o) => o !== q.item);
    assert.ok(ns.LettersLearning.looksDifferent(q.item, other) && !Q.soundsAlike(q.item.display, other.display), `${q.item.display} beside ${other.display}`);
    assert.equal([...q.word.speak][0], q.item.display, "the word starts with the letter");
    assert.ok(recorded(q.word.speak) && q.word.recordedOnly);
  }));
});

test("the frog (wrong recording), the rabbit (starts with a hamza) and words without a recording are never asked", () => {
  packs.forEach((_, i) => all(i).forEach((q) => assert.ok(!["ض", "ا"].includes(q.item.display))));
  assert.equal(Q.pick({ letters: packs[1], extras: packs[0], recorded: () => false }), null);
});

test("a letter found alone is asked before one that needed help", () => {
  all(4, { matched: ["ع"], helped: ["ط", "ظ"] }).forEach((q) => assert.equal(q.item.display, "ع"));
  all(4, { helped: ["ط", "ظ", "ع"] }).forEach((q) => assert.equal(q.item.display, "غ"));
});

test("asked once, on the first trip, before the last game only; nothing is recorded", () => {
  const game = read("src/letters/LettersGame.js"), src = read("src/letters/PictureQuestion.js");
  const body = game.match(/pictureQuestion\(s\) \{[\s\S]*?\n    \}/)[0];
  const ask = new Function("ns", `return function ${body}`)({ PictureQuestion: { pick: () => "q" } });
  const g = (o = {}) => ({ progress: { done: o.done || [] }, sound: { enabled: o.sound !== false } });
  const s = (o = {}) => ({ world: { id: "pack-boat", kind: "letters", games: [1, 2, 3] }, gameIndex: 2, items: [], ...o });
  const once = s(); assert.equal(ask.call(g(), once), "q"); assert.equal(ask.call(g(), once), null);
  for (const [a, b] of [[{}, { gameIndex: 1 }], [{}, { daily: true }], [{}, { checkup: true }], [{}, { plan: [] }], [{ done: ["pack-boat"] }, {}], [{ sound: false }, {}], [{}, { world: { id: "x", kind: "syllables", games: [1, 2, 3] } }]]) assert.equal(ask.call(g(a), s(b)), null);
  assert.doesNotMatch(src, /recordOutcome|learning\.report|earnStars|saveJSON|localStorage|supportedItemIds/);
});

test("the phone's own voice never says the word", () => {
  const game = read("src/letters/LettersGame.js");
  assert.match(game, /const fallback = \(\) => !recordedOnly && turn === this\.speechTurn/);
  assert.match(game, /return this\.speak\(text, onEnd, item\.recordedOnly\)/);
});
