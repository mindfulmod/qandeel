// The village street: the pet walks, and the lesson gate is always in reach.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..", "..");
let chromium = null; try { ({ chromium } = require("playwright")); } catch {}

test("the pet walks the street to every place, and the lessons are one tap away", { skip: !chromium && "no browser here" }, async () => {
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
    page.on("pageerror", (e) => errors.push(e.message));
    await page.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    await page.addInitScript(() => {
      localStorage.setItem("quran-trainer:letters:pet", JSON.stringify({ hue: 200, species: "blob", worn: [], bodies: ["blob"] }));
      localStorage.setItem("quran-trainer:letters:story-seen", "true");
      const wait = setInterval(() => { const L = window.MiftahGame?.LettersGame; if (!L || L.seen) return; L.seen = true; clearInterval(wait); const real = L.prototype.screen; L.prototype.screen = function (...a) { window.game = this; return real.apply(this, a); }; }, 1);
    });
    await page.goto(base);
    await page.waitForFunction(() => window.game?.worlds?.examplePool?.length > 5 && window.MiftahGame.VillageStreet);
    await page.evaluate(() => window.game.ready); await page.waitForTimeout(600);
    const open = () => page.evaluate(() => { window.game.renderVillage(); });
    const S = (f, a) => page.evaluate(`(${f})(document.querySelector(".lg-village")?.street, ${JSON.stringify(a ?? null)})`);
    const name = () => page.evaluate(() => document.querySelector(".lg-screen").className);
    const at = (go) => page.evaluate((go) => { const r = document.querySelector(go).getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height * 0.6, in: r.right > 20 && r.left < innerWidth - 20 && r.top >= 0 && r.bottom < innerHeight, w: r.width }; }, go);
    const gateQ = '.vg-spot[data-go="journey"]', until = (q) => page.waitForFunction((q) => document.querySelector(".lg-screen").classList.contains(q), q, { timeout: 9000 });
    const x = () => S((s) => s.pet.x);

    // A new day starts beside the pet's house, with the day's practice in sight next door.
    await page.evaluate(() => { localStorage.setItem("quran-trainer:letters:street", '{"by":"walk","off":0,"day":"yesterday"}'); window.game.progress.done = ["pack-boat"]; window.game.renderVillage(); });
    for (const near of ["pet", "daily"]) assert.ok((await at(`.vg-spot[data-go="${near}"]`)).in, `${near} is in sight`);
    await page.evaluate(() => { window.game.progress.done = []; });

    // The gate is on screen, big enough, and works from both ends of the street.
    for (const end of [0, 1]) {
      await open();
      await S((s, e) => s.street.walkTo(e ? s.width : 0), end);
      await page.waitForFunction((e) => { const s = document.querySelector(".lg-village").street; return Math.abs(s.pet.x - (e ? s.width - 36 : 36)) < 1; }, end, { timeout: 12000 });
      const g = await at(gateQ); assert.ok(g.in && g.w > 120, "the gate is in sight");
      await page.touchscreen.tap(g.x, g.y); await until("lg-home");
      await open(); assert.ok(Math.abs(await x() - (await S((s, e) => (e ? s.width - 36 : 36), end))) < 2, "the pet waits where it was left");
    }

    // A tap on a place far down the street walks there and goes in; coming back, the pet stands beside it.
    await S((s) => s.street.goTo(s.spots.find((p) => p.id === "pet").g, true)); await until("lg-pet");
    await open(); await S((s) => s.street.walkTo(s.spots.find((p) => p.id === "pet").x + 130)); await page.waitForTimeout(900);
    const shop = await at('.vg-spot[data-go="album"]'), before = await x();
    await page.touchscreen.tap(Math.min(shop.x, 380), shop.y); await page.waitForTimeout(250);
    assert.match(await name(), /lg-village/, "it walks first"); assert.ok(await x() > before);
    await until("lg-album"); await open();
    const gap = await S((s) => Math.abs(s.pet.x - s.spots.find((p) => p.id === "album").x)); assert.ok(gap > 40 && gap < 100, `beside the shop (${gap})`);

    // A place that only peeps in at the edge is walked up to first, then entered.
    await S((s) => s.street.walkTo(s.spots.find((p) => p.id === "pet").x + 70)); await page.waitForTimeout(1500);
    const chest = await page.evaluate(() => { const s = document.querySelector(".lg-village").street, p = s.spots.find((q) => q.id === "decorate"); s.street.goTo(p.g); return p.x; });
    await page.waitForFunction((to) => Math.abs(document.querySelector(".lg-village").street.pet.x - to) < 80, chest, { timeout: 12000 });
    await page.waitForTimeout(900); assert.match(await name(), /lg-village/, "only a look");
    const bed = await at('.vg-spot[data-go="decorate"]'); await page.touchscreen.tap(bed.x, bed.y); await until("lg-my-garden"); await open();

    // The closed toy chest answers, and nothing gets stuck.
    await S((s) => s.street.goTo(s.spots.find((p) => p.id === "practice").g, true));
    await page.waitForFunction(() => { const s = document.querySelector(".lg-village")?.street; return s && !s.busy && Math.abs(s.pet.x - s.spots.find((p) => p.id === "practice").x) < 90; }, null, { timeout: 12000 });
    await page.waitForTimeout(900); assert.match(await name(), /lg-village/); assert.equal(await S((s) => s.busy), false);

    // A hand resting on the grass does not keep a finger from the gate.
    const cdp = await context.newCDPSession(page), touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    await open(); const rest = { x: 330, y: 640, id: 1 }; await touch("touchStart", [rest]); await page.waitForTimeout(700);
    const g = await at(gateQ); await touch("touchStart", [rest, { x: g.x, y: g.y, id: 2 }]); await touch("touchEnd", [rest]);
    await until("lg-home"); await touch("touchEnd", []);
    // The side of a hand is no finger.
    await open(); const was = await x(); await touch("touchStart", [{ x: 40, y: 620, id: 1, radiusX: 60, radiusY: 60 }]); await page.waitForTimeout(500); await touch("touchEnd", []);
    assert.equal(await x(), was);

    // Holding leads the pet, lifting stops it.
    await open(); await S((s) => s.street.walkTo(s.width / 2)); await page.waitForTimeout(1200);
    await touch("touchStart", [{ x: 370, y: 600, id: 1 }]); await page.waitForTimeout(900); const led = await x(); await page.waitForTimeout(400); assert.ok(await x() > led, "still coming");
    await touch("touchEnd", []); await page.waitForTimeout(150); const stop = await x(); await page.waitForTimeout(400); assert.ok(Math.abs(await x() - stop) < 2, "stands still");

    // Less motion: the pet is simply there.
    await page.emulateMedia({ reducedMotion: "reduce" }); await open();
    await S((s) => s.street.walkTo(s.width - 400)); assert.ok(Math.abs(await S((s) => s.pet.x - (s.width - 400))) < 1);
    const g2 = await at(gateQ); await page.touchscreen.tap(g2.x, g2.y); await until("lg-home");
    // A keyboard or a switch gets in as well.
    await open(); await page.focus('.vg-spot[data-go="friends"]'); await page.keyboard.press("Enter"); await until("lg-friends-garden");
    assert.deepEqual(errors, []);
  } finally { await browser.close(); server.close(); }
});
