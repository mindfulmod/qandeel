// Match the things (v466): real things carried to the letter they start with.
const { test } = require("node:test"), assert = require("node:assert/strict"), fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const root = path.join(__dirname, "../../.."), read = (f) => fs.readFileSync(path.join(root, f), "utf8");
function load() {
  const window = { MiftahGame: {} };
  const ctx = vm.createContext({ window, document: {}, performance, setTimeout: () => 0, clearTimeout() {} });
  for (const f of ["data/letters", "letters/LettersStrokes", "letters/GardenAnimals", "letters/LetterFriends", "letters/LetterVoiceClips", "letters/LettersLearning", "letters/PictureWords", "letters/ThingToLetter", "letters/PictureQuestion", "letters/ThingMatch"]) vm.runInContext(read(`src/${f}.js`), ctx);
  const ns = window.MiftahGame, art = read("src/letters/LettersArt.js");
  ns.LettersArt = { stickerMotif: (id) => new RegExp(`\\n    ${id}: \``).test(art) ? "<svg ><path d=''/></svg>" : "<svg ></svg>" };
  return ns;
}
const ns = load(), M = ns.ThingMatch, packs = ns.LETTERS_DATA.packs.map((p) => p.letters.map((l) => l.char)), all = packs.flat();
const again = (f) => Array.from({ length: 150 }, f);

test("boards: letters that neither look nor sound alike, and no thing twice", () => {
  for (let i = 2; i <= packs.length; i += 1) again(() => M.plan({ wanted: packs[i - 1], known: packs.slice(0, i).flat(), sizes: [2, 3, 3], variety: i > 4 })).forEach((boards) => {
    assert.equal(boards.length, 3, `after chapter ${i}`);
    boards.forEach((b) => { assert.ok(b.length >= 2); b.forEach((t, x) => b.slice(x + 1).forEach((u) => assert.ok(M.apart(t.char, u.char), `${t.char} ${u.char}`))); });
    const ids = boards.flat().map((t) => t.id); if (i > 2) assert.equal(new Set(ids).size, ids.length);
  });
});

test("after one chapter the letters look alike, so the game waits for the second", () => {
  assert.equal(M.ready(packs[0]), false); assert.equal(M.ready(packs.slice(0, 2).flat()), true);
});

test("every word starts with its letter and has a right recording; no rabbit, no frog, butterfly or drop", () => {
  for (const c of all) for (const t of M.thingsFor(c)) {
    assert.equal([...t.word][0], c); assert.ok(ns.LETTER_VOICE_CLIPS[t.word.normalize("NFC")], t.word);
    assert.ok(!["rabbit", "frog", "butterfly", "drop"].includes(t.id)); assert.match(t.art(60), /<svg/);
  }
  assert.equal(all.filter((c) => !M.thingsFor(c).length).join(), "ا,ض");
});

// A board without a browser: only what place() reads.
function board(chars) {
  const el = () => ({ classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, setAttribute() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 0, height: 0 }), querySelector: el });
  const g = Object.create(ns.GardenPractice.ThingMatch.prototype), out = [], things = chars.map((c) => M.thingsFor(c)[0]);
  Object.assign(g, { ctx: { reportOutcome: (o) => out.push(o), say: () => true }, alive: true, timers: [], resets: [], busy: false, picked: null, left: chars.length, things, homes: things.slice(), thingEls: things.map(el), homeEls: things.map(el), state: new Map(things.map((t) => [t, { missed: false, heard: false, home: false }])) });
  return { g, out, things };
}
test("answers are the friend skill only; a miss makes the next one helped; the last thing is no answer", () => {
  const { g, out, things } = board(["ب", "م", "س"]);
  g.pick(0); g.state.get(things[0]).heard = true;
  assert.equal(g.place(0, 1, null), false); assert.equal(g.place(0, 0, null), true); g.busy = false;
  g.pick(1); g.state.get(things[1]).heard = true; assert.equal(g.place(1, 1, null), true); g.busy = false;
  assert.equal(g.place(2, 2, null), true);
  assert.deepEqual(out.map((o) => [o.itemId, o.correct, o.evidence, o.assisted, o.choiceIds.length]), [["ب", false, "independent_listening", false, 3], ["ب", true, "supported_visible_matching", true, 3], ["م", true, "independent_listening", false, 2]]);
  assert.ok(out.every((o) => o.skill === "friend" && o.activity === "ThingMatch"));
});

test("it can be opened, walked to and saved in the walk", () => {
  const game = read("src/letters/LettersGame.js");
  assert.match(game, /ThingMatch\?\.ready\([^\n]*\)choices\.push\('ThingMatch'\)/);
  assert.match(read("src/letters/GamePlaces.js"), /\["ThingMatch", "SoundSort"\]/); // twins in the birdhouse: neither is dropped
  assert.match(read("src/letters/GardenBrain.js"), /ThingMatch\?\.ready\(known\)/);
  assert.match(read("src/letters/LettersState.js"), /\|ThingMatch\|/);
  assert.match(read("src/letters/LettersGardenArt.js"), /kind==='ThingMatch'/);
});

test("chapter 6 opens with it: its letters first, never marked known, helped or asked by picture again", () => {
  for (const [i, n] of [[3, 3], [5, 4]]) again(() => M.plan({ wanted: packs[i], known: packs.slice(0, i + 1).flat(), sizes: [2, 2, 2] })).forEach((boards) => {
    const asked = new Set(boards.flat().map((t) => t.char)); assert.ok(packs[i].filter((c) => asked.has(c)).length >= Math.min(3, n), `${packs[i]} met in ${[...asked]}`);
  });
  const game = read("src/letters/LettersGame.js");
  assert.match(read("src/letters/LettersWorlds.js"), /pack\.id === "strong" \? "match" : "pairs"/);
  assert.match(game, /gameName!=='trace' && gameName!=='match'\)\(s\.matchedIds/);
  assert.match(game, /recorded && gameName!=='match' && \(recorded\.correct===false/);
  assert.match(game, /games\.includes\("match"\)/);
});
