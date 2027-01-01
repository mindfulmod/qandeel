const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

// bringBack is a pure function inside the MiniGames module; lift it out.
const text = source("MiniGames.js");
const from = text.indexOf("function bringBack(");
const bringBack = new Function("shuffle", `${text.slice(from, text.indexOf("\n  }\n", from) + 4)}; return bringBack;`)(list => list.slice());
const item = id => ({ id, display: id });
const rounds = ids => ids.map(id => ({ target: item(id), options: [item(id), item("x")], promptMode: "listen", movement: "gentle" }));
const order = list => list.map(r => r.target.id).join("");

test("a missed letter returns once, later, as an easy pair with the letter it was mixed up with", () => {
  const list = rounds(["a", "b", "c", "d"]);
  assert.equal(bringBack({ rounds: 4 }, list, 0, item("c")), true);
  assert.equal(order(list), "abcda");
  assert.deepEqual(list[4].options.map(o => o.id), ["a", "c"]);
  assert.equal(list[4].promptMode, "match");
  assert.equal(list[4].movement, "still");
  assert.equal(list[4].comeback, true);
  assert.equal(list[0].comeback, undefined, "the round being played is untouched");
  assert.equal(bringBack({ rounds: 4 }, list, 1, item("a")), false, "one comeback a game");
  assert.equal(bringBack({ rounds: 4 }, list, 4, item("c")), false, "a comeback does not return again");
});

test("it takes a repeat's place where there is one, and never comes straight back", () => {
  const list = rounds(["a", "b", "c", "a"]);
  assert.equal(bringBack({ rounds: 4 }, list, 1, item("c")), true);
  assert.equal(order(list), "abcb", "the repeated letter gives up its place");
  const coming = rounds(["a", "b", "c", "a"]);
  assert.equal(bringBack({ rounds: 4 }, coming, 0, item("b")), false, "already on its way");
  const last = rounds(["a", "b", "c", "d"]);
  assert.equal(bringBack({ rounds: 4 }, last, 3, item("a")), false, "no other letter would come between");
  const short = rounds(["a", "b", "c"]);
  assert.equal(bringBack({ rounds: 3 }, short, 0, item("b")), false, "Little Sprout games stay short");
  assert.equal(short.length, 3);
});

test("a comeback answer never costs a star", () => {
  assert.equal((text.match(/if ?\(!round\.comeback\) ?this\.slips/g) || []).length, 4, "pond, both catch paths and feed");
});

test("quick find follows every two new letters, only by ear and only the first time", () => {
  const game = source("LettersGame.js");
  const start = game.indexOf("quickFindPair(s) {");
  const quickFindPair = new Function(`return ({ ${game.slice(start, game.indexOf("\n    }\n", start) + 6)} }).quickFindPair;`)();
  const self = { progress: { done: [] }, canSpeak: () => true };
  const at = (n, len, extra = {}) => quickFindPair.call({ ...self, ...extra }, { meetIndex: n, world: { id: "pack-boat", kind: "letters", meet: [..."abcde"].slice(0, len).map(display => ({ display })) } })?.map(c => c.display).join("") ?? null;
  assert.deepEqual([1, 2, 3, 4].map(n => at(n, 4)), [null, "ab", null, "cd"]);
  assert.deepEqual([1, 2, 3].map(n => at(n, 3)), [null, "ab", "bc"], "a chapter of three still ends on one");
  assert.equal(at(2, 4, { canSpeak: () => false }), null, "muted: there is no question to hear");
  assert.equal(at(2, 4, { progress: { done: ["pack-boat"] } }), null, "a replayed chapter goes straight to play");
  const screen = game.slice(game.indexOf("renderQuickFind(pair, then, more = null) {"), game.indexOf("\n    renderMeet() {"));
  assert.doesNotMatch(screen, /report|earnStars|starTotal|record/, "an introduction, never a graded test");
});

test("finishing pays the same stars whatever the slips, while the check-up keeps its measure", () => {
  const game = source("LettersGame.js");
  assert.match(game, /const stars = s\.checkup \? measured : 3;/);
});

test("between letters equally due, the one children hear least is asked first", () => {
  const window = {};
  require("node:vm").runInNewContext(source("GardenLearning.js"), { window, Date, Math, Map, Set });
  const plan = window.MiftahGame.GardenLearning.plan;
  const strength = { skillProfile: () => ({ attempts: 0 }) };
  assert.equal(Array.from(plan(strength, ["ا", "ب", "ت", "ث"].map(item))).map(i => i.id).join(""), "اثب", "a familiar opener, then the rare letter");
});

test("the pet yawns only after a long sitting, and a real break starts a new one", () => {
  const game = source("LettersGame.js");
  const from = game.indexOf("noteSitting(now"), to = game.indexOf("\n    screen(className, inner) {");
  const { noteSitting, isSleepy, yawnWhenSleepy } = new Function(`return ({ ${game.slice(from, to).replace(/\n    \}\n    (\w+\()/g, "\n    },\n    $1").replace(/; \}\n    (yawn)/, "; },\n    $1")} });`)();
  assert.equal(typeof yawnWhenSleepy, "function");
  const self = { noteSitting, isSleepy }, minute = 60000;
  for (let m = 1; m <= 25; m += 4) self.noteSitting(m * minute);
  assert.equal(self.isSleepy(20 * minute), false);
  assert.equal(self.isSleepy(21 * minute), true);
  self.noteSitting(40 * minute);
  assert.equal(self.isSleepy(41 * minute), false, "back after a break");
});
