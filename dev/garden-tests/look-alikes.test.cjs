// Look-alike letters: apart when they are new, together once they are known.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const source = (file) => fs.readFileSync(path.join(__dirname, "..", file), "utf8");
const load = () => { const window = { MiftahGame: {} }; vm.runInNewContext(source("LettersLearning.js"), { window, Date, Math, performance }); return window.MiftahGame; };
const item = (c) => ({ id: c, display: c });
const ns = load(), L = ns.LettersLearning;

const game = source("LettersGame.js");
const from = game.indexOf("    quickFindSets(s, pair) {");
const { quickFindSets } = new Function("ns", `return ({ ${game.slice(from, game.indexOf("\n    }\n", from) + 6)} });`)(ns);
const packs = ["ابتث", "جحخ", "دذرز", "سشصض", "طظعغ", "فقكل", "منهوي"];

test("which one did you hear never shows two look-alikes", () => {
  for (let round = 0; round < 40; round += 1) packs.forEach((letters, i) => {
    const meet = [...letters].map(item), asked = new Set(), extraItems = [...packs.slice(0, i).join("")].map(item);
    for (let n = 2; n <= meet.length; n += 1) {
      if (n % 2 && n < meet.length) continue;
      const pair = meet.slice(n - 2, n), sets = quickFindSets.call({ canSpeak: () => true }, { meetIndex: n, world: { meet }, extraItems }, pair);
      assert.ok(sets.length, letters);
      for (const set of sets) assert.ok(!L.lookAlike(set[0], set[1]), set.map((x) => x.id).join());
      if (sets[0] === pair) pair.forEach((c) => asked.add(c.id)); else sets.forEach((set) => asked.add(set[0].id));
    }
    assert.equal(asked.size, meet.length, `${letters}: every new letter is still asked`);
  });
  assert.deepEqual(quickFindSets.call({ canSpeak: () => true }, { meetIndex: 2, world: { meet: [..."جح"].map(item) }, extraItems: [] }, [..."جح"].map(item)), [], "nothing different to show: no question");
});

// What the child has done so far with each letter: wins by sight, by ear, and newest help.
const strength = (map) => ({ skillProfile: (id, skill) => skill !== "letter-name" || !map[id] ? {} : {
  matching: { r: map[id].wins || 0, streak: map[id].wins || 0, last: 10 }, assisted: { last: map[id].helped ? 20 : 0 } } });
const plan = (map, over = {}) => L.planRounds({ items: [..."ابتث"].map(item), rounds: 4, activity: "pop", beginner: true, strength: strength(map), ...over });
const near = (round) => round.options.some((o) => L.lookAlike(round.target, o));
const twice = { ب: { wins: 2 }, ت: { wins: 2 }, ث: { wins: 2 } };

test("a chapter question moves from a different letter to a look-alike after two right answers", () => {
  for (let i = 0; i < 20; i += 1) {
    assert.ok(plan({}).every((r) => !near(r)), "new letters stand beside alif");
    assert.ok(plan({ ب: { wins: 1 } }).every((r) => !near(r)));
    for (const r of plan(twice).filter((x) => x.target.id !== "ا")) { assert.ok(near(r)); assert.equal(r.promptMode, "match"); assert.equal(r.calm.id, "ا"); }
  }
});

test("help, a hard patch, a short game and questions by ear keep the easy choice", () => {
  assert.ok(plan({ ب: { wins: 5, helped: true } }).every((r) => !near(r)), "newest answer needed help");
  assert.ok(plan(twice, { easing: () => true }).every((r) => !near(r)));
  assert.ok(plan(twice, { rounds: 3 }).every((r) => !near(r)), "Little Sprout");
  assert.ok(plan(twice, { supportedItemIds: ["ب", "ت", "ث"] }).every((r) => !near(r)));
  assert.ok(plan({ ب: { wins: 3 }, ت: { wins: 3 }, ث: { wins: 3 } }, { beginner: false }).filter((r) => r.promptMode === "listen").every((r) => !near(r)));
});

const mini = source("MiniGames.js"), cut = (name) => mini.match(new RegExp(`  function ${name}\\([\\s\\S]*?\\n  }\\n`))[0];
const { lookClosely, presentRound, bringBack } = new Function("ns", "shuffle", `${cut("lookClosely")}${cut("presentRound")}${cut("bringBack")} return { lookClosely, presentRound, bringBack };`)(ns, (l) => l.slice());
const asked = (letters) => [...letters].map((c) => ({ target: item(c), options: [item(c), item("ا")] }));
const last = (over = {}) => ({ items: [..."بتث"].map(item), extraItems: [item("ا")], rounds: 4, chapterLook: { close: true }, strength: strength({ ب: { wins: 1 }, ت: { wins: 2 } }), ...over });
const order = (rounds) => rounds.map((r) => r.target.id).join("");

const show = (ctx, list) => { const r = { ...list[list.length - 1] }; list.shown = r; presentRound({ ...ctx, setPrompt() {}, say() {} }, r, "pop"); return [r.target.id, r.options.map((o) => o.id).sort().join("")]; };

test("a chapter ends on one closer look at the letter the child matched best", () => {
  const ctx = last(), list = lookClosely(ctx, asked("بتث"));
  assert.equal(list.length, 4); assert.equal(list[3].promptMode, "match");
  assert.deepEqual(show(ctx, list)[0], "ت"); assert.ok(near(list.shown));
  assert.equal(order(lookClosely(last(), asked("تثبث"))), "تثبت", "a letter asked twice gives up its second place");
  for (const over of [{ chapterLook: { close: false } }, { chapterLook: null }, { rounds: 3 }, { items: [..."منهوي"].map(item) }])
    assert.equal(lookClosely(last(over), asked("بتث")).length, 3);
});

test("what went well in this very game counts; without it, and in a hard patch, the pair is easy", () => {
  const map = {}, ctx = last({ strength: strength(map) }), list = lookClosely(ctx, asked("بتث"));
  assert.match(show(ctx, list)[1], /^ا/, "nothing matched yet");
  map["ت"] = { wins: 1 };
  assert.ok(show(ctx, list)[0] === "ت" && near(list.shown), "a letter missed earlier and then matched is ready");
  map["ت"].helped = true; assert.match(show(ctx, list)[1], /^ا/);
  delete map["ت"].helped; assert.match(show({ ...ctx, easing: () => true }, (ctx.easing = () => true, list))[1], /^ا/);
});

test("a comeback leaves the closer look in place", () => {
  const list = lookClosely(last(), asked("بتث"));
  bringBack({ rounds: 4 }, list, 0, item("ا"));
  assert.ok(list.some((r) => r.close));
});
