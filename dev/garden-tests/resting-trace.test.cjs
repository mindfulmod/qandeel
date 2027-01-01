// Tracing a joined word: a hand that rests on the page leaves no ink and
// counts for nothing, while a finger's own dots stay (2026-12-31).
const { test } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "..", "..");
let chromium = null; try { ({ chromium } = require("playwright")); } catch {}

test("a resting hand leaves no blot on a joined word", { skip: !chromium && "no browser here" }, async () => {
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
      const wait = setInterval(() => { const L = window.MiftahGame?.LettersGame; if (!L || L.seen) return; L.seen = true; clearInterval(wait); const real = L.prototype.screen; L.prototype.screen = function (...a) { window.game = this; return real.apply(this, a); }; }, 1);
    });
    await page.goto(base);
    await page.waitForFunction(() => window.game?.worlds?.examplePool?.length > 5 && window.MiftahGame.LettersMiniGames?.trace && window.MiftahGame.LettersStrokes);
    const guided = await page.evaluate(() => {
      const word = { id: "بحر", display: "بحر", speak: "بحر" };
      const el = window.game.screen("lg-play", '<div class="play-stage" style="height:600px"></div>');
      window.trace = new window.MiftahGame.LettersMiniGames.trace({ stage: el.querySelector(".play-stage"), items: [word], rounds: 1, petHue: 95, setPrompt() {}, say() {}, sfx() {}, confettiAt() {}, onDone() {} });
      return !!window.MiftahGame.LettersStrokes.forItem(word);
    });
    assert.equal(guided, false, "a joined word uses the free canvas");
    await page.waitForFunction(() => window.trace.paint);
    const cdp = await context.newCDPSession(page), touch = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const ink = () => page.evaluate(() => { const c = window.trace.canvas, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum = (sum * 31 + d[i] * 7 + d[i + 1] * 3 + d[i + 3]) % 1e9; return { sum, cells: window.trace.paint.size, clean: document.querySelector(".trace-clear").disabled }; });
    const box = await page.evaluate(() => { const r = window.trace.canvas.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const at = (x, y, id) => ({ x: box.x + box.w * x, y: box.y + box.h * y, id });
    const empty = await ink(); assert.equal(empty.cells, 0);
    // The hand lands, trembles a little, then the finger comes down above it.
    await touch("touchStart", [at(0.3, 0.9, 1)]); await touch("touchMove", [{ ...at(0.3, 0.9, 1), x: at(0.3, 0.9, 1).x + 5 }]);
    assert.ok((await ink()).cells > 0);
    await page.waitForTimeout(400);
    await page.evaluate(() => { window.after = null; window.trace.canvas.addEventListener("pointercancel", () => { window.after = window.trace.paint.size; }, { once: true }); });
    await touch("touchStart", [at(0.3, 0.9, 1), at(0.7, 0.3, 2)]);
    assert.equal(await page.evaluate(() => window.after), 0, "the hand's cells are taken back");
    const dot = await ink(); assert.ok(dot.cells > 0, "the finger writes"); assert.equal(dot.clean, false);
    await touch("touchMove", [at(0.3, 0.9, 1), at(0.5, 0.35, 2)]); await touch("touchEnd", [at(0.3, 0.9, 1)]); await touch("touchEnd", []);
    const line = await ink(); assert.ok(line.cells > dot.cells);
    const blot = await page.evaluate(({ x, y }) => [...window.trace.paint].some((k) => { const [a, b] = k.split("|").map(Number), c = window.trace.canvas; return Math.hypot(a - c.width * x, b - c.height * y) < 30; }), { x: 0.3, y: 0.9 });
    assert.equal(blot, false);
    // A finger's own dot stays, and a touch the phone takes back leaves the rest alone.
    await touch("touchStart", [at(0.2, 0.2, 3)]); await touch("touchEnd", []);
    const dotted = await ink(); assert.ok(dotted.cells > line.cells);
    await touch("touchStart", [at(0.8, 0.8, 4)]); await touch("touchCancel", []);
    assert.deepEqual(await ink(), dotted);
  } finally { await browser.close(); server.close(); }
});
