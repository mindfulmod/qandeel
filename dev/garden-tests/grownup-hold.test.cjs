// A hand laid on the top corner for three seconds must not open the grown-ups' page.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..", "..");
let chromium = null; try { ({ chromium } = require("playwright")); } catch {}

test("one finger opens the grown-ups' page, a hand does not", { skip: !chromium && "no browser here" }, async () => {
  const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".json": "application/json" };
  const server = http.createServer((q, a) => {
    const name = decodeURIComponent(new URL(q.url, "http://x").pathname), file = path.join(root, name === "/" ? "letters.html" : name);
    if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) { a.writeHead(404); return a.end(); }
    a.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" }); a.end(fs.readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, ok));
  const browser = await chromium.launch();
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block" });
    const page = await context.newPage(), base = `http://localhost:${server.address().port}/`;
    await page.route("**/*", (r) => (r.request().url().startsWith(base) ? r.continue() : r.abort()));
    await page.addInitScript(() => {
      localStorage.setItem("quran-trainer:letters:pet", JSON.stringify({ hue: 200, species: "blob", worn: [], bodies: ["blob"] }));
      const wait = setInterval(() => { const L = window.MiftahGame?.LettersGame; if (!L || L.seen) return; L.seen = true; clearInterval(wait); const real = L.prototype.screen; L.prototype.screen = function (...a) { window.game = this; return real.apply(this, a); }; }, 1);
    });
    await page.goto(base);
    await page.waitForFunction(() => window.game?.worlds?.examplePool?.length > 5 && window.game.renderVillage);
    const cdp = await context.newCDPSession(page), touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const hold = async (...hand) => {
      await page.evaluate(() => window.game.renderVillage()); await page.waitForTimeout(400);
      const dot = await page.evaluate(() => { const r = document.querySelector(".lg-grownup-dot").getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; });
      const down = [];
      for (const [x, y] of hand) { down.push({ x: dot.x + x, y: dot.y + y, id: down.length + 1 }); await touch("touchStart", down); }
      await page.waitForTimeout(3200); await touch("touchEnd", []); await page.waitForTimeout(100);
      return page.evaluate(() => document.querySelector(".lg-screen").classList.contains("lg-grownup"));
    };
    assert.equal(await hold([0, 0]), true, "a finger on the dot");
    assert.equal(await hold([-40, 30], [0, 0], [15, 45]), false, "a hand around the dot");
    assert.equal(await hold([-40, 30], [0, 0]), false, "a hand with the dot touched last");
    assert.equal(await hold([0, 0], [-40, 30]), false, "a hand with the dot touched first");
  } finally { await browser.close(); server.close(); }
});
