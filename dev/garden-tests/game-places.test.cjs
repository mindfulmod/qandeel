// Every game lives in one building of the village (GamePlaces.js, 2027-01-02).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..", "..");
let chromium = null; try { ({ chromium } = require("playwright")); } catch {}

test("each building holds its games, and a child from before keeps everything", { skip: !chromium && "no browser here", timeout: 120000 }, async () => {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
  const server = http.createServer((q, a) => {
    const name = decodeURIComponent(new URL(q.url, "http://x").pathname), file = path.join(root, name === "/" ? "letters.html" : name);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { a.writeHead(404); return a.end(); }
    a.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }); a.end(fs.readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, ok));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 664 }, hasTouch: true, serviceWorkers: "block" });
    const page = await context.newPage(), base = `http://localhost:${server.address().port}/`, errors = [];
    page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error" && /Letter Garden/.test(m.text())) errors.push(m.text()); });
    await page.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    await page.addInitScript(() => {
      const K = "quran-trainer:letters:", set = (k, v) => { if (!localStorage.getItem(K + k)) localStorage.setItem(K + k, JSON.stringify(v)); };
      set("pet", { hue: 200, species: "blob", worn: [], bodies: ["blob"] }); set("story-seen", true); set("progress", { done: ["pack-boat", "pack-smile"], skipped: false });
      set("wallet", { earned: 80, spent: 20 }); set("stickers", { owned: ["bee", "moon"] }); set("tried", ["Feed", "LivingBook"]); set("toy-shelf", { family: "think", top: 40 });
      set("street", { by: "practice", off: 0, day: new Date().toDateString() });
      const wait = setInterval(() => { const L = window.MiftahGame?.LettersGame; if (!L || L.seen) return; L.seen = true; clearInterval(wait); const real = L.prototype.screen; L.prototype.screen = function (...a) { window.game = this; return real.apply(this, a); }; }, 1);
    });
    await page.goto(base);
    await page.waitForFunction(() => window.game?.worlds?.examplePool?.length > 5 && window.MiftahGame.GamePlaces && document.querySelector(".lg-village")?.street);

    // The old toy chest gives each building its toys once; a touch ends it, and is a touch.
    await page.waitForSelector(".gp-chest");
    assert.equal(await page.evaluate(() => { const s = document.querySelector(".lg-village").street, p = s.spots.find((q) => q.id === "friends"); return Math.abs(s.pet.x - p.x) < 200; }), true, "a pet left by the chest stands by the bench");
    const gate = await page.evaluate(() => { const r = document.querySelector('.vg-spot[data-go="journey"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    await page.touchscreen.tap(...gate); await page.waitForSelector(".lg-home");
    await page.evaluate(() => window.game.renderVillage()); await page.waitForTimeout(1200);
    assert.equal(await page.$(".gp-chest"), null, "only once");

    const facts = await page.evaluate(() => {
      const g = window.game, P = window.MiftahGame.GamePlaces, all = g.worlds.worlds.map((w) => w.id), kept = ["progress", "wallet", "stickers"].map((k) => localStorage["quran-trainer:letters:" + k]);
      const street = (done, sprout = false) => { g.progress.done = done; g.sprout = sprout; return P.open(g).map((p) => p.id); };
      const names = P.PLACES.flatMap((p) => p.toys.flat()), lost = [];
      for (let n = 1; n <= all.length; n += 1) { g.progress.done = all.slice(0, n); for (const k of g.toyKinds()) if (!names.includes(k)) lost.push(k); }
      const small = street(all.slice(0, 4), true), toys = [...g.toyKinds()].length;
      const out = { kept, twice: names.filter((k, i) => names.indexOf(k) !== i), nameless: names.filter((k) => !P.LABELS[k]), lost, small, toys, fresh: street([]), one: street(["pack-boat"]), eight: street(all.slice(0, 8)), all: street(all), sizes: [1, 6, 7, 8, 10, 13].map((n) => P.pagesOf(Array.from({ length: n })).map((x) => x.length)) };
      g.sprout = false; return out;
    });
    assert.deepEqual([facts.twice, facts.nameless, facts.lost], [[], [], []], "each game is in one place, named, and none is lost");
    assert.deepEqual(facts.fresh, ["friends", "pet", "garden"]);
    assert.deepEqual(facts.one.filter((id) => facts.fresh.includes(id)), facts.fresh); assert.ok(!facts.one.includes("words"));
    assert.ok(facts.eight.includes("words"), "the letter blocks come when letters start to join");
    assert.equal(facts.all.length, 9); assert.ok(!facts.small.includes("words") && !facts.small.includes("puzzle")); assert.equal(facts.toys, 16);
    assert.deepEqual(facts.sizes, [[1], [6], [4, 3], [4, 4], [6, 4], [6, 6, 1]]);
    assert.equal(facts.all[facts.all.indexOf("pet") + 1], "daily", "practice is next door to the pet");

    // Every picture opens something, and Home comes back to the same building.
    const walked = await page.evaluate(async () => {
      const g = window.game, P = window.MiftahGame.GamePlaces, all = g.worlds.worlds.map((w) => w.id), bad = [], seen = [], rest = (ms) => new Promise((ok) => setTimeout(ok, ms));
      g.progress.done = all; const places = P.open(g).map((p) => p.id).filter((id) => id !== "pet");
      for (const id of places) for (let page = 0; page < 2; page += 1) {
        g.placePages = { [id]: page }; g.renderPlace(id); if (page && !document.querySelector(".gp-turns")) continue;
        const room = document.querySelector(".gp-room"); if (room.scrollHeight > room.clientHeight + 2) bad.push(`${id} scrolls`);
        for (const kind of [...document.querySelectorAll(".gp-room [data-kind]")].map((b) => b.dataset.kind)) {
          g.placePages = { [id]: page }; g.renderPlace(id); document.querySelector(`.gp-room [data-kind="${kind}"]`).click(); await rest(30); seen.push(kind);
          if (document.querySelector(".gp-room") || document.querySelector(".lg-village")) { bad.push(`${kind} opens nothing`); continue; }
          if (["today", "checkup", "Burst"].includes(kind)) continue;
          for (let i = 0; i < 3 && !document.querySelector(".gp-room"); i += 1) { document.querySelector(".lg-home-btn, [data-home]")?.click(); await rest(30); }
          if (document.querySelector(".gp-room")?.dataset.place !== id) bad.push(`${kind} does not come back to ${id}: ${document.querySelector(".lg-screen").className}`);
        }
      }
      return { bad, seen: new Set(seen).size };
    });
    assert.deepEqual(walked.bad, []); assert.ok(walked.seen > 35, `${walked.seen} pictures`);

    // Twins take turns; stickers and treasures are in the pet's house, and come back there.
    const turns = await page.evaluate(() => { const g = window.game, out = [], real = g.startPractice; localStorage.removeItem("quran-trainer:letters:twin-turns"); g.startPractice = (k) => out.push(k); for (let i = 0; i < 4; i += 1) { g.renderPlace("draw"); document.querySelector('[data-kind="DotGarden"]').click(); } g.startPractice = real; return out; });
    assert.deepEqual(turns, ["DotGarden", "DotsLast", "BuildLetter", "DotGarden"]);
    const pet = await page.evaluate(() => { const g = window.game, now = () => document.querySelector(".lg-screen").className; g.renderPlace("pet"); document.querySelector('[data-door="stickers"]').click(); const a = now(); document.querySelector(".lg-home-btn").click(); const b = now(); document.querySelector(".lg-home-btn").click(); return [a, b, now(), document.querySelectorAll(".album-tab").length]; });
    assert.match(pet[0], /lg-album/); assert.match(pet[1], /lg-pet/); assert.match(pet[2], /lg-village/);
    assert.deepEqual(await page.evaluate(() => ["progress", "wallet", "stickers"].map((k) => localStorage["quran-trainer:letters:" + k])), facts.kept, "nothing saved was touched");
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
