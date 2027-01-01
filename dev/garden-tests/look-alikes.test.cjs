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
