// A first trip through the letter chapters must ask for earlier letters again,
// and must sometimes ask by ear, not only by matching shapes (2026-12-31).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const source = f => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const mini = source("MiniGames.js"), game = source("LettersGame.js");
const lookBack = new Function("shuffle", `${mini.match(/  function lookBack\([\s\S]*?\n  }\n/)[0]}; return lookBack;`)(l => l.slice());
const item = id => ({ id, display: id });
const rounds = ids => ids.map(id => ({ target: item(id), options: [item(id), item("x")], promptMode: "match" }));
const show = list => list.map(r => r.target.id + (r.promptMode === "listen" ? "!" : "")).join(" ");

test("one earlier letter opens the game, and matched letters are asked by ear after the first", () => {
  const list = lookBack({ rounds: 4, chapterLook: { review: item("o"), reviewByEar: true, byEar: ["a", "b"] } }, rounds(["a", "b", "c", "d"]));
  assert.equal(show(list), "o! a b! c d");
  assert.deepEqual(list[0].options.map(o => o.id), ["o", "a"], "two choices");
});

test("a shortened game stays short, and other games are untouched", () => {
  assert.equal(show(lookBack({ rounds: 3, chapterLook: { review: item("o"), byEar: [] } }, rounds(["a", "b", "c"]))), "o b c");
  const plain = rounds(["a", "b"]); assert.equal(lookBack({ rounds: 4 }, plain), plain); assert.equal(show(plain), "a b");
});

const from = game.indexOf("    chapterLook(s, gameName, easing = false) {");
const look = (profiles, over = {}, easing = false, name = "feed") => {
  const ns = { LettersStrength: { skillProfile: id => profiles[id] || {} } };
  const { chapterLook } = new Function("ns", `return ({ ${game.slice(from, game.indexOf("\n    }\n", from) + 6)} });`)(ns);
  const s = { world: { id: "w2", kind: "letters", games: ["pop", "trace", "feed"] }, gameIndex: 2, extraItems: ["p", "q"].map(item), matchedIds: new Set(["a", "b"]), supportedItemIds: ["b"], ...over };
  return chapterLook.call({ progress: { done: over.done || [] }, canSpeak: () => true, sprout: !!over.sprout }, s, name, easing);
};
const matched = last => ({ matching: { last } });

test("the letter left alone longest returns, and only unaided letters are asked by ear", () => {
  const plan = look({ p: matched(200), q: matched(100) });
  assert.equal(plan.review.id, "q"); assert.equal(plan.reviewByEar, true); assert.deepEqual(plan.byEar, ["a"], "b needed help");
  assert.equal(look({ p: matched(200), q: { matching: { last: 50 }, assisted: { last: 100 } } }).reviewByEar, false);
  assert.equal(look({}, { reviewedIds: ["p"] }).review.id, "q", "not the same one twice in a chapter");
  assert.deepEqual(look({}, { gameIndex: 0 }, false, "pop").byEar, [], "only the last game");
});

test("little sprouts and hard patches keep the letter in view; finished chapters and check-ups choose for themselves", () => {
  for (const plan of [look({ p: matched(1), q: matched(1) }, {}, true), look({ p: matched(1), q: matched(1) }, { sprout: true })]) {
    assert.ok(plan.review); assert.equal(plan.reviewByEar, false); assert.deepEqual(plan.byEar, []);
  }
  for (const over of [{ done: ["w2"] }, { daily: true }, { checkup: true }, { plan: [] }]) assert.equal(look({}, over), null);
  assert.equal(look({}, {}, false, "trace"), null);
});
