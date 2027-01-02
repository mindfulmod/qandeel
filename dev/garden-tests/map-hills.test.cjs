// The world map as hills (2027-01-02).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = (f) => fs.readFileSync(path.resolve(__dirname, "../../../src/letters/", f), "utf8");

function load(innerWidth = 390, innerHeight = 664) {
  class LettersGame { renderHome() { return "home"; } openWorldOverview() {} }
  const ns = { LettersGame, LettersMapArt: { landscape: () => "old" }, VillageArt: { shadow: () => "" }, LettersArt: { mapStop: () => "", inkShift: () => ({ dx: 0, dy: 0 }) },
    GardenAnimals: { has: (id) => ["rabbit", "duck", "gazelle", "sheep", "bird"].includes(id), art: (id) => `<svg data-a="${id}"></svg>` }, LetterFriends: { FRIENDS: { "ا": { id: "rabbit" }, "ل": { id: "lemon" }, "ب": { id: "duck" } } }, ThingToLetter: { has: () => true, art: (c) => `<svg data-c="${c}"></svg>` } };
  const window = { MiftahGame: ns, innerWidth, innerHeight };
  vm.runInNewContext(read("StoryKit.js"), { window }); vm.runInNewContext(read("MapHills.js"), { window });
  return ns;
}

test("finished, next and later chapters differ by more than colour", () => {
  const { LettersArt: A } = load(), stop = (status, more) => A.mapStop({ hue: 200, label: "ب", status, ...more });
  const done = stop("done", { stars: 2 }), now = stop("current"), later = stop("locked");
  assert.equal((done.match(/map-star-on/g) || []).length, 2, "only the stars it earned");
  assert.equal((stop("done").match(/map-star-on/g) || []).length, 1);
  assert.match(now, /mh-glow/); assert.doesNotMatch(done + later, /mh-glow/);
  for (const s of [done, now, later]) assert.match(s, />ب<\/text>/, "every gate shows its letter");
  assert.match(stop("current", { partway: 0.5 }), /map-stop-partway/);
  assert.doesNotMatch(done + now + later, /undefined|NaN/);
});

test("five chapters fit on a phone, and bridges stand only where there is water", () => {
  const ns = load(), gap = ns.MapHills.gap();
  assert.ok(gap * 4 + 100 <= 664, "five stops in one screen");
  const biomes = ["meadow", "meadow", "orchard", "lagoon", "night", "peaks", "river"], stops = biomes.map((biome, i) => ({ y: 1200 - i * gap, biome, left: i % 2 === 0 }));
  assert.deepEqual(Array.from(ns.LettersMapArt.brooks({ stops }), (b) => b.after), [2, 5]);
  const art = ns.LettersMapArt.landscape({ width: 390, height: 1400, pathWidth: 390, stops });
  assert.equal((art.match(/class="mh-hill"/g) || []).length, 7); assert.doesNotMatch(art, /undefined|NaN/);
});

test("the friends by a gate are the chapter's own, animals first", () => {
  const { MapHills: H } = load();
  const ids = (w) => Array.from(H.guests(w), (g) => g.id);
  assert.deepEqual(ids({ kind: "letters", meet: [{ display: "ل" }, { display: "ا" }, { display: "ب" }] }), ["rabbit", "duck"]);
  assert.deepEqual(ids({ id: "shaddah" }), ["gazelle", "sheep"]);
});
