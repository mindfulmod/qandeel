#!/usr/bin/env node
// Weeks of play in minutes. A made-up child opens the real garden once a day,
// taps what a child would tap, and closes it again; only the clock is moved.
// Nothing here ships. Needs Playwright and a server on garden/:
//   python3 -m http.server 8123 &   node dev/autoplay.cjs strong --days 28
// Children: strong; struggling, who stops when time is up, even mid-game; and
// skipper, who is away on days 8 to 14.
//
// For every day it reports what was opened, which letters were asked, and
// maxDry: the longest run of taps without a success, the first sign of a wall.
const DAY = 86400000;
const CHILDREN = {
  // first try at something new, what each try adds, the most it reaches, what a day away takes
  strong: { first: 0.75, step: 0.04, most: 0.95, fade: 0.01 },
  struggling: { first: 0.4, step: 0.02, most: 0.7, fade: 0.03, leaves: true },
  skipper: { first: 0.6, step: 0.03, most: 0.9, fade: 0.02, away: [8, 14] },
};

// How likely this child is to answer right about something tried `tries` times
// and last seen `days` ago.
function chance(child, tries, days) {
  return Math.max(0.25, Math.min(child.most, child.first + child.step * tries) - Math.min(0.3, child.fade * days));
}

// The longest run of taps without a success. A tap that only turns a page or
// moves on is neither; `taps` holds "hit", "miss" or "dead" in order.
function maxDry(taps) {
  let run = 0, most = 0;
  for (const tap of taps) { if (tap === "hit") run = 0; else if (tap === "miss" || tap === "dead") most = Math.max(most, (run += 1)); }
  return most;
}

// Runs in the page: record what the game does, and hold the voice to the clock.
function watchGame() {
  window.__log = [];
  const timer = setInterval(() => {
    const ns = window.MiftahGame, Game = ns?.LettersGame;
    if (!Game || Game.__watched || !ns.LettersVoice || !ns.LettersStrength) return;
    Game.__watched = true; clearInterval(timer);
    // Eight pictures a second are plenty for a player who does not look.
    window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), 120);
    window.cancelAnimationFrame = (id) => clearTimeout(id);
    const log = (kind, data = {}) => window.__log.push({ kind, at: Date.now(), ...data });
    const screen = Game.prototype.screen;
    Game.prototype.screen = function (name, ...rest) {
      window.__g = this;
      if (!this.__feel && this.feel) { this.__feel = true; for (const k of ["hit", "miss"]) { const real = this.feel[k]; this.feel[k] = (...a) => { log(k); return real(...a); }; } }
      const el = screen.call(this, name, ...rest); log("screen", { name }); return el;
    };
    const wrap = (name, note) => { const real = Game.prototype[name]; if (real) Game.prototype[name] = function (...a) { const out = real.apply(this, a); log(name, note.call(this, a)); return out; }; };
    wrap("startWorld", ([w]) => ({ id: w?.id }));
    wrap("startDaily", function () { return { items: this.session?.items?.map((i) => i.id), games: this.session?.world?.games }; });
    wrap("startPractice", function ([toy]) { return { toy, items: (this.session?.items || []).map((i) => i.id) }; });
    wrap("finishWorld", function () { return { id: this.session?.world?.id }; });
    const strength = ns.LettersStrength, record = strength.recordOutcome;
    strength.recordOutcome = function (o) { const out = record.call(this, o); log("answer", { id: o?.itemId, ok: o?.correct, how: o?.evidence, toy: o?.activity }); return out; };
    // Clips and the built-in voice would run on real time: speak on the page's clock.
    ns.LettersVoice.prototype.play = function (text, job = {}) {
      if (!this.hasClip(this.key(text)) && !this.sequence(this.key(text))) return false;
      const mine = ++this.generation; log("voice"); job.onstart?.();
      setTimeout(() => { if (mine === this.generation) { this.active = null; job.onend?.(); } }, 700);
      return true;
    };
    if (window.speechSynthesis) speechSynthesis.speak = (u) => { setTimeout(() => u.onstart?.({}), 10); setTimeout(() => u.onend?.({}), 700); };
  }, 1);
}

// Runs in the page: what would this child touch now?
function look({ task, bored }) {
  const g = window.__g, root = g?.root, scr = root?.querySelector(".lg-screen"), name = scr?.className || "";
  document.getAnimations().forEach((a) => { try { if (a.effect?.getTiming().iterations !== Infinity) a.finish(); } catch {} });
  const seen = (e) => {
    if (!e || e.hidden || e.disabled || e.closest('[inert],[hidden]') || e.getAttribute("aria-disabled") === "true") return false;
    const r = e.getBoundingClientRect(), c = getComputedStyle(e);
    if (r.width < 6 || c.visibility === "hidden" || c.pointerEvents === "none" || +c.opacity < 0.2) return false;
    const x = r.x + r.width / 2, y = r.y + r.height / 2;
    if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return false;
    const top = document.elementFromPoint(x, y); return !!top && (e.contains(top) || top.contains(e));
  };
  const all = (s, from = root) => [...from.querySelectorAll(s)].filter(seen), one = (s, from) => all(s, from)[0];
  const at = (e, why, more = {}) => { const r = e.getBoundingClientRect(); return { why, x: r.x + r.width / 2, y: r.y + r.height / 2, name, toy: (name.includes("lg-play") && scr.dataset.activity) || "", label: e.getAttribute("aria-label") || "", cls: String(e.className?.baseVal ?? e.className).slice(0, 60), ...more }; };
  const page = root?.querySelector(".play-stage,.practice-stage"), face = page ? page.innerHTML : "";
  const log = window.__log.splice(0), out = (tap) => { const same = face === window.__face; window.__face = face; return { log, name, tap, same: !!page && same }; };
  if (!scr) return out(null);
  const dialog = all("dialog[open] button"); if (dialog.length) return out(at(dialog[Math.floor(Math.random() * dialog.length)], "dialog"));
  if (/lg-village/.test(name)) { const find = one(".map-find,.vg-find:not([data-taken])"); if (find) return out(at(find, "find")); const e = one(`.vg-spot[data-go="${task}"]`);
    // Further down the street: tap the ground that way, and the pet walks there.
    const far = root.querySelector(`.is-street .vg-spot[data-go="${task}"]:not([aria-disabled="true"])`), r = far?.getBoundingClientRect(), mid = r && r.x + r.width / 2;
    if (r && (mid < 24 || mid > innerWidth - 24)) return out({ why: "street", name, x: mid < 24 ? 24 : innerWidth - 24, y: innerHeight - 24 });
    return out(e ? at(e, "go") : { why: "closed", name }); }
  const back = one(".lg-home-btn,.map-village");
  if (/lg-home\b/.test(name)) { const stop = task === "journey" && one(".map-stop.is-current,.map-stop[aria-current]"); return out(stop ? at(stop, "go") : back ? at(back, "leave") : null); }
  if (bored && back) return out(at(back, "home"));
  const next = g.idleControls?.()?.next;
  if (next && seen(next)) return out(at(next, "next"));
  const stage = one(".play-stage,.practice-stage");
  if (stage) {
    const path = [...stage.querySelectorAll(".trace-guided:not(.is-demo):not(.is-done) .tg-ink-path, .trace-guided:not(.is-demo):not(.is-done) .tg-ink-dot")];
    if (stage.querySelector(".trace-guided:not(.is-done)")) {
      const cue = stage.querySelector(".tg-start"); if (!cue) return out(null);
      if (cue.classList.contains("is-dot")) return out(at(cue, "right"));
      const c = [+cue.getAttribute("cx"), +cue.getAttribute("cy")];
      const p = path.filter((e) => e.getTotalLength && e.tagName === "path").map((e) => { const l = e.getTotalLength(), s = e.getPointAtLength(0), off = parseFloat(e.style.strokeDashoffset) || 0; return { e, l, off, d: Math.min(Math.hypot(s.x - c[0], s.y - c[1]), off < l ? 0 : 99) }; }).filter((r) => r.off > 1).sort((a, b) => a.d - b.d)[0];
      if (!p) return out(null);
      const m = p.e.getScreenCTM(), from = p.l - p.off;
      return out(at(cue, "draw", { points: Array.from({ length: 14 }, (_, k) => { const q = p.e.getPointAtLength(from + (p.l - from) * k / 13); return [m.a * q.x + m.e, m.d * q.y + m.f]; }) }));
    }
    const paper = one("canvas", stage);
    const enabled = all("button,[role=button]", stage).filter((e) => !e.closest(".drawing-palette"));
    if (paper && !enabled.some((e) => /path-next/.test(e.className))) { const r = paper.getBoundingClientRect(); return out(at(paper, "draw", { points: Array.from({ length: 10 }, (_, k) => [r.x + r.width * (0.3 + 0.04 * k), r.y + r.height * (0.4 + 0.03 * (k % 4))]) })); }
    const pn = enabled.find((e) => /path-next|path-continue/.test(e.className)); if (pn) return out(at(pn, "next"));
    const G = g.game, target = G?.rounds?.[G.roundIndex]?.target || G?.target, says = (e) => (e.getAttribute("aria-label") || "").split(/[\s,،]+/);
    const answers = enabled.filter((e) => !/is-matched|balloon-mode|replay|(?<!is)-help\b|undo|clear|tool|-ear\b/.test(e.className));
    // Picked up: now to the place it belongs.
    const place = all(".is-ready,.is-drop-target,.delivery-destination", stage).find((e) => e.matches("button,[role=button]"));
    if (place && answers.some((e) => e !== place && e.getAttribute("aria-pressed") === "true")) return out(at(place, "right"));
    const hint = answers.find((e) => e.classList.contains("is-hint"));
    const right = target && (G.bubbles?.find?.((b) => b.item?.id === target.id)?.el || answers.find((e) => says(e).includes(target.display)));
    const wrong = answers.filter((e) => e !== right), pick = wrong[Math.floor(Math.random() * wrong.length)];
    if (!answers.length) return out(null);
    if (right && seen(right)) return out(at(right, "ask", { id: target.id, other: pick ? at(pick, "ask") : null, hint: hint === right }));
    return out(at(hint || pick || answers[0], hint ? "hint" : "try"));
  }
  const step = one(".hatch-egg,.hatch-go,.wind-next,.story-next,.stars-next,.party-next,.meet-next,.bloom-next,.ga-go,.ga-project");
  if (step) return out(at(step, "next"));
  const find = one(".find-piece.is-asked:not(.is-found),.meet-bud,.meet-piece:not(.is-set)"); if (find) return out(at(find, "right"));
  const others = all("button,[role=button]", scr).filter((e) => !e.closest(".lg-topbar"));
  return out(others.length ? at(others[Math.floor(Math.random() * others.length)], "try") : back ? at(back, "home") : null);
}

async function live(browser, who, { days = 28, minutes = 8, url = "http://localhost:8123/garden/", start = Date.UTC(2027, 0, 4, 9), pictures = "" } = {}) {
  const child = CHILDREN[who], memory = new Map(), report = [];
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  await context.addInitScript(watchGame);
  let kept = null;
  for (let day = 1; day <= days; day += 1) {
    if (child.away && day >= child.away[0] && day <= child.away[1]) { report.push({ who, day, away: true }); tell(report.at(-1)); continue; }
    const page = await context.newPage(), errors = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 120)));
    const opens = start + (day - 1) * DAY;
    await page.clock.install({ time: opens });
    await page.goto(url);
    await page.waitForFunction(() => window.__g?.worlds?.examplePool?.length > 5 && window.MiftahGame.GardenPractice && !document.querySelector(".lg-loading"), null, { timeout: 30000 });
    const saved = () => page.evaluate(() => Object.fromEntries(Object.keys(localStorage).sort().map((k) => [k, localStorage.getItem(k)])));
    const lost = [], changed = [];
    const morning = await saved();
    if (kept) for (const k of Object.keys(kept)) if (!(k in morning)) lost.push(k); else if (morning[k] !== kept[k]) changed.push(k);
    await page.clock.pauseAt(opens + 60000);
    const taps = [], did = [], asked = [], tasks = ["journey", "daily", "garden", "pet", "friends", "listen", "draw", "puzzle", "books", "words"];
    const dead = {};
    let touched = "", over = false, waited = 0, since = 0, clock = 0, task = tasks.shift(), where = "", stuck = 0, worst = 0, busy = false, worstAt = "";
    const pass = async (ms) => { clock += ms; await page.clock.runFor(ms); };
    while (clock < minutes * 60000 * (child.leaves ? 1 : 1.6)) {
      const { log, name, tap, same } = await page.evaluate(look, { task, bored: !["journey", "daily", "pet"].includes(task) && clock - since > 120000 || task === "pet" && clock - since > 30000 });
      if (process.env.TRACE) console.log(Math.round(clock / 1000), Date.now() % 1e6, task, name, tap?.why, tap?.cls, log.map((e) => e.kind + (e.id || e.toy || '')).join());
      // A touch on an activity that changed nothing and said nothing is a dead tap.
      if (touched && same && !log.length) { taps.push("dead"); const at = `${where || name}: ${touched}`; dead[at] = (dead[at] || 0) + 1; }
      touched = "";
      for (const e of log) {
        if (e.kind === "hit" || e.kind === "miss") taps.push(e.kind);
        else if (e.kind === "answer") { asked.push(e); const m = memory.get(e.id) || { tries: 0 }; m.tries += 1; m.last = e.at; memory.set(e.id, m); }
        else if (/^start|finishWorld/.test(e.kind)) did.push(e);
      }
      if (log.some((e) => e.kind === "hit" || e.kind === "screen" || e.kind === "answer")) stuck = 0;
      // Home again after an activity: on to the next one, or close the garden.
      if (/lg-village|lg-home\b/.test(name)) { if (busy) { busy = false; since = clock; if (clock >= minutes * 60000 || !tasks.length) break; task = tasks.shift(); continue; } }
      else if (/lg-play|lg-stars|lg-party|lg-album/.test(name) || /lg-meet/.test(name) && !/lg-story/.test(name)) busy = true;
      if (tap?.why === "leave" && task === "journey") { over = true; task = tasks.shift(); await page.mouse.click(tap.x, tap.y); await pass(1500); continue; }
      if (tap?.why === "closed") { if (!tasks.length) break; task = tasks.shift(); continue; }
      // Files still on their way: that takes real time, not the moved clock.
      if (/lg-loading/.test(name) && (waited += 1) < 100) { await page.waitForTimeout(200); await pass(50); continue; }
      if (!tap) { await pass(700); stuck += 1; if (stuck > worst) { worst = stuck; worstAt = name; } if (stuck > 60) { if (process.env.TRACE) console.log(await page.evaluate(() => document.querySelector('.play-stage,.practice-stage,.lg-screen').outerHTML.replace(/<svg[^]*?<\/svg>/g, '<svg/>').slice(0, 1800))); if (pictures) await page.screenshot({ path: `${pictures}/${who}-${day}-stuck.png` }); break; } continue; }
      let spot = tap; touched = /ask|try|hint|right/.test(tap.why) ? (spot.cls || "?") : ""; where = tap.toy || "";
      if (tap.why === "ask") {
        const m = memory.get(tap.id), gone = m?.last ? (opens + clock - m.last) / DAY : 0;
        if (tap.other && !tap.hint && Math.random() > chance(child, m?.tries || 0, gone)) spot = tap.other;
      }
      if (tap.why === "draw") { await page.mouse.move(...tap.points[0]); await page.mouse.down(); for (const q of tap.points) { await page.mouse.move(...q); await page.clock.runFor(16); } await page.mouse.up(); }
      else await page.mouse.click(spot.x, spot.y);
      stuck += 1; if (stuck > worst) { worst = stuck; worstAt = `${name} ${tap.cls} ${tap.label}`.slice(0, 140); }
      if (stuck > 60) { if (pictures) await page.screenshot({ path: `${pictures}/${who}-${day}-stuck.png` }); break; }
      await pass(tap.why === "next" || tap.why === "go" ? 2000 : 3000);
    }
    if (pictures && [1, 8, 15, 28].includes(day)) await page.screenshot({ path: `${pictures}/${who}-${day}.png` });
    const state = await page.evaluate(() => { const g = window.__g, w = g.worlds; return { chapters: g.progress.done.length, of: w.worlds.length, stars: g.wallet?.earned || 0, finds: g.findsState().owned.length, now: Date.now(), strength: Object.keys(window.MiftahGame.LettersStrength.map).length }; });
    kept = await saved();
    await page.close();
    report.push({ who, day, minutes: +(clock / 60000).toFixed(1), ...state, did: did.map((d) => d.kind === "startWorld" ? `chapter ${d.id}` : d.kind === "finishWorld" ? `done ${d.id}` : d.kind === "startDaily" ? `daily ${d.games} [${d.items}]` : `toy ${d.toy} [${d.items.length > 9 ? d.items.length : d.items}]`), asked: asked.map((a) => ({ id: a.id, ok: a.ok, how: a.how, at: a.at, toy: a.toy })), hits: taps.filter((t) => t === "hit").length, misses: taps.filter((t) => t === "miss").length, maxDry: maxDry(taps), dead, chaptersOver: over, quiet: worst, quietAt: worst > 12 ? worstAt : "", lost, changed, bytes: JSON.stringify(kept).length, errors });
    tell(report.at(-1));
  }
  await context.close();
  return report;
}

const tell = (r) => console.log(r.away ? `${r.who} day ${r.day}: away` : `${r.who} day ${r.day}: ${r.minutes} min, chapters ${r.chapters}/${r.of}, stars ${r.stars}, right ${r.hits}, missed ${r.misses}, maxDry ${r.maxDry}, longest wait ${r.quiet} taps ${r.quietAt}${r.lost.length ? `, LOST ${r.lost}` : ""}${r.errors.length ? `, ERRORS ${r.errors}` : ""}\n   ${r.did.join(" | ")}`);

module.exports = { CHILDREN, chance, maxDry, live };

if (require.main === module) (async () => {
  const args = process.argv.slice(2), option = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
  const who = args.filter((a) => CHILDREN[a]), { chromium } = require("playwright");
  const browser = await chromium.launch();
  const all = (await Promise.all((who.length ? who : Object.keys(CHILDREN)).map((w) => live(browser, w, { days: +option("days", 28), minutes: +option("minutes", 8), url: option("url"), pictures: option("pictures", "") })))).flat();
  if (option("out")) require("fs").writeFileSync(option("out"), JSON.stringify(all));
  await browser.close();
})();
