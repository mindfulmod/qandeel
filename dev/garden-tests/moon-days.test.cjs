// Lanterns, Eid visitors and the garland appear on their own days and no other
// (v457). Runs with every release, over every day of nearly five years.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const read = (f) => fs.readFileSync(path.join(path.resolve(__dirname, "../../.."), f), "utf8");

function garden(shift = 0, intl = Intl) {
  const ns = { VillageKit: { ink: () => "", line: () => "", tuft: () => "" }, LettersState: { read: (k, f) => (k.endsWith(":moon-days") ? shift : f) } };
  const window = { MiftahGame: ns }, context = vm.createContext({ window, document: { createElement: () => ({ getContext: () => ({}) }) }, Intl: intl, Date, console, Math });
  for (const f of ["LettersArt", "StreetLanterns", "StreetEid"]) vm.runInContext(read(`src/letters/${f}.js`), context);
  return ns;
}
const day = (y, m, d) => new Date(y, m - 1, d, 12);
const show = (d) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
// Every run of days on which the season is the same: "2027-2-8 29".
function runs(ns, from, to) {
  const out = []; let last = null;
  for (let d = from; d <= to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12)) {
    const kind = ns.LettersArt.season(d), real = ns.LettersArt.season;
    ns.LettersArt.season = () => kind;
    assert.equal(ns.StreetLanterns.on(), kind === "ramadan", show(d)); assert.equal(ns.StreetEid.on(), kind === "eid-fitr" || kind === "eid-adha", show(d));
    ns.LettersArt.season = real;
    if (kind && last?.kind === kind) last.n += 1; else if (kind) out.push((last = { kind, from: show(d), n: 1 }));
    if (!kind) last = null;
  }
  return out.map((r) => `${r.kind} ${r.from} ${r.n}`);
}

test("2027: Ramadan, both Eids, and nothing on any other day", () => {
  assert.deepEqual(runs(garden(), day(2027, 1, 1), day(2027, 12, 31)), ["ramadan 2027-2-8 29", "eid-fitr 2027-3-9 3", "eid-adha 2027-5-16 4"]);
});
test("2027 to November 2031: each comes once a lunar year, for its own length", () => {
  const all = runs(garden(), day(2027, 1, 1), day(2031, 11, 30));
  assert.equal(all.filter((r) => /^eid-fitr .* 3$/.test(r)).length, all.filter((r) => /^eid-fitr/.test(r)).length);
  assert.equal(all.filter((r) => /^eid-adha .* 4$/.test(r)).length, all.filter((r) => /^eid-adha/.test(r)).length);
  for (const r of all.filter((x) => /^ramadan/.test(x))) assert.match(r, / (29|30)$/);
  assert.ok(all.length >= 15 && all.length <= 17, all.join("; "));
});
test("a family that starts a day later or earlier sees everything move by that day", () => {
  assert.deepEqual(runs(garden(1), day(2027, 1, 1), day(2027, 12, 31)), ["ramadan 2027-2-9 29", "eid-fitr 2027-3-10 3", "eid-adha 2027-5-17 4"]);
  assert.deepEqual(runs(garden(-1), day(2027, 1, 1), day(2027, 12, 31)), ["ramadan 2027-2-7 29", "eid-fitr 2027-3-8 3", "eid-adha 2027-5-15 4"]);
  assert.equal(garden(1).LettersArt.giftSeason(day(2027, 3, 9)), null);
  assert.deepEqual(runs(garden(40), day(2027, 2, 1), day(2027, 2, 28)), ["ramadan 2027-2-8 21"], "a broken saved value changes nothing");
});
test("a grown-up sees the coming dates, and the present month's own start", () => {
  const starts = (from, n) => Object.entries(garden(n).LettersArt.seasonStarts(from)).map(([k, d]) => `${k} ${show(d)}`);
  assert.deepEqual(starts(day(2027, 1, 2)), ["ramadan 2027-2-8", "eid-fitr 2027-3-9", "eid-adha 2027-5-16"]);
  assert.equal(starts(day(2027, 3, 8))[0], "ramadan 2027-2-8");
  assert.equal(starts(day(2027, 1, 2), 1)[1], "eid-fitr 2027-3-10");
});
test("a browser without the Islamic calendar shows no season, not Ramadan in September", () => {
  const plain = { DateTimeFormat: function (_, o) { return new Intl.DateTimeFormat("en-u-ca-gregory", o); } };
  assert.deepEqual(runs(garden(0, plain), day(2027, 1, 1), day(2027, 12, 31)), []);
});
test("the choice belongs to the household and is cleaned when read", () => {
  const state = read("src/letters/LettersState.js");
  assert.match(state, /SHARED = new Set\(\[[^\]]*"moon-days"/);
  assert.match(state, /name === "moon-days"\) return value === 1 \|\| value === -1 \? value : 0/);
  assert.doesNotMatch(read("src/letters/StreetEid.js"), /saveJSON|localStorage|addStars/, "nothing is counted or lost");
});
