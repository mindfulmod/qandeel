// The dot puzzle (2027-01-02), the Dot garden's new way to play. The old one
// opened with a finished letter, so there was nothing to solve. Now a letter on a
// wooden board has lost its dots: round holes wait for round pieces. Carry a
// piece to a hole, or just touch it and it flies there. Every piece on show is
// needed, so nobody can get it wrong. The last one turns the dots to ink, the
// letter says its name, and after three boards one of them is called for.
//
// It takes DotGarden's place under the same name. Filling holes is recorded as
// taking part, never as knowing; only the last question can show that.
(function (ns) {
  const K = ns.VillageKit;
  if (!K || !ns.GardenPractice?.draggable) return;
  const { ink, line, light } = K, INK = K.INK;
  const key = item => item?.id || item?.display;
  const esc = text => String(text || "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const COLOURS = [["#ee806f", "#c25a49", "#8a3a2d"], ["#62cdf4", "#3a8fc4", "#2d6288"], ["#b49fcf", "#8a72ab", "#5f4a80"]];

  // The body without its dots, how many, above (1), inside (0) or below (-1),
  // the letter's size on the board, and how far the dots sit off its middle, as
  // measured on the real letter in Amiri Quran.
  const LETTERS = {
    "ب": ["ٮ", 1, -1, 330, 0.03, 0], "ت": ["ٮ", 2, 1, 330, -0.01, 0.04], "ث": ["ٮ", 3, 1, 330, -0.01, 0.07], "ن": ["ں", 1, 1, 300, -0.02, 0.12], "ي": ["ى", 2, -1, 270, -0.03, 0],
    "ج": ["ح", 1, 0, 250, -0.02, 0], "خ": ["ح", 1, 1, 230, -0.07, 0], "ذ": ["د", 1, 1, 300, -0.03, 0], "ز": ["ر", 1, 1, 300, 0.03, 0], "ش": ["س", 3, 1, 235, 0.18, 0],
    "ض": ["ص", 1, 1, 250, 0.21, 0.02], "ظ": ["ط", 1, 1, 270, 0.17, 0.34], "غ": ["ع", 1, 1, 225, -0.21, 0], "ف": ["ڡ", 1, 1, 290, 0.14, 0], "ق": ["ٯ", 2, 1, 270, 0.13, 0],
  };
  const R = 29, W = 342, H = 392;
  // Where the body and the holes go on a board, sized by the letter's real ink.
  function places(char) {
    const [body, n, side, most, dx, dy] = LETTERS[char], q = ns.LettersArt.inkBox(body), wide = q.left + q.right || 1;
    const size = Math.min(most, 250 / wide), h = (q.up + q.down) * size, gap = 2 * R + 12, stack = n === 3 ? gap * 1.85 : gap;
    const top = 192 - (h + (side ? stack * 0.8 : 0)) / 2 + (side > 0 ? stack * 0.8 : 0), x = 171 + dx * size;
    const y = side > 0 ? top - R - 11 + dy * size : side < 0 ? top + h + R + 16 : top + h * 0.64;
    const dots = n === 1 ? [[x, y]] : n === 2 ? [[x - gap / 2, y], [x + gap / 2, y]] : [[x, y - gap * 0.84], [x - gap / 2, y], [x + gap / 2, y]];
    return { body, size, x: 171 + (q.left - q.right) / 2 * size, y: top + q.up * size, dots };
  }
  const disc = c => `<circle r="${R}" fill="${c[0]}" ${ink(3)}/><circle r="${R - 8}" fill="none" stroke="${c[1]}" stroke-width="2.4"/><circle cy="-2" r="10" fill="#f3c955" ${ink(3)}/>${light("M-19-9Q-16-18-7-21", 4)}`;
  const piece = c => `<svg viewBox="-33 -33 66 70" aria-hidden="true"><circle cy="5" r="${R}" fill="${c[2]}" ${ink(3)}/>${disc(c)}</svg>`;
  const hole = (at, i, c) => `<g class="dp-hole" data-i="${i}" transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})"><circle class="dp-glow" r="${R + 11}" fill="#f3c955"/><circle r="${R + 3}" fill="#a89478" ${ink(3)}/><path d="M${4 - R} 4A${R - 4} ${R - 4} 0 0 1 4 ${4 - R}" fill="none" stroke="#70501b" stroke-width="7" stroke-linecap="round" opacity=".55"/><g class="dp-in">${disc(c)}</g></g>`;
  const inked = at => `<g class="dp-inked" transform="translate(${at[0].toFixed(1)} ${at[1].toFixed(1)})"><circle r="${R + 2}" fill="${INK}"/>${light("M-17-8Q-14-16-6-19", 4)}</g>`;
  const board = (char, c, done) => {
    const p = places(char);
    return `<svg class="dp-board-art" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect class="dp-halo" x="-13" y="-11" width="368" height="416" rx="46" fill="#f3c955"/><rect y="8" width="${W}" height="384" rx="34" fill="${INK}"/><rect x="4" y="2" width="334" height="380" rx="32" fill="#c69434" ${ink()}/><path d="M20 42V342M36 16H276" ${line("#ffe49a", 4)}/><path d="M320 42V352M66 370H296" ${line("#a06a34", 3)}/>
      <rect class="dp-paper" x="24" y="22" width="294" height="340" rx="20" fill="#fffaf0" ${ink(3)}/><path d="M28 332V44Q28 26 46 26H296" ${line("#e5dcc8", 6)}/>
      <text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="middle" direction="rtl" font-family="'Amiri Quran',serif" font-size="${p.size.toFixed(1)}" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">${p.body}</text>
      ${done ? "" : p.dots.map((at, i) => hole(at, i, c)).join("")}<g class="dp-ink-dots">${p.dots.map(inked).join("")}</g></svg>`;
  };
  const spark = '<svg viewBox="-18 -18 36 36" aria-hidden="true"><path d="M0-16Q2-2 16 0Q2 2 0 16Q-2 2-16 0Q-2-2 0-16Z" fill="#ffe49a" stroke="#c69434" stroke-width="1.6"/></svg>';
  const sky = '<svg class="dp-land" viewBox="0 0 360 500" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H360V500H0Z" fill="#ccfbef"/><path d="M0 250Q120 215 220 240T360 232V500H0Z" fill="#c4ee90"/><path d="M0 330Q130 305 240 324T360 318V500H0Z" fill="#a6e07a"/><path d="M0 400Q130 382 250 396T360 390V500H0Z" fill="#7fce54"/></svg>';

  // Letters that wear the same body come together, so the dots are what tells them apart.
  function chooseLetters(ctx, count = 3) {
    const learn = ns.PracticeLearning, good = list => [...new Map((list || []).filter(i => i && LETTERS[i.display]).map(i => [i.display, i])).values()];
    const mine = good(learn?.plan?.(ctx, good(ctx.items), "letter-name", 99) || ctx.items);
    // A day of letters without dots borrows some that the child has met before.
    const known = mine.length < count ? ctx.knownLetters?.() || [] : [], all = good([...mine, ...(learn?.plan?.(ctx, good(known), "letter-name", 99) || known)]);
    if (!all.length) return [];
    const body = i => LETTERS[i.display][0], first = all[0], rest = all.slice(1);
    return [first, ...rest.filter(i => body(i) === body(first)), ...rest.filter(i => body(i) !== body(first))].slice(0, count);
  }

  class DotPuzzle {
    constructor(ctx) {
      this.ctx = ctx; this.alive = true; this.timers = new Set(); this.token = 0; this.round = 0; this.resets = [];
      this.targets = chooseLetters(ctx, ctx.beginner ? 2 : 3);
      const n = this.targets.length, profiles = this.targets.map(t => ns.PracticeLearning?.profile?.(ctx, t, "letter-name") || {});
      this.allowRecall = ctx.allowRecall !== false && !ctx.beginner && n > 0 && profiles.every(p => p.promptMode === "listen");
      this.asks = n < 2 ? [] : shuffle(this.targets).slice(0, ctx.beginner ? 1 : 2);
      this.rounds = n + this.asks.length;
      if (!n) { this.alive = false; Promise.resolve().then(() => ctx.cancel?.()); return; }
      ctx.stage.innerHTML = `<div class="dp"><div class="dp-scene">${sky}<div class="dp-play"></div></div><div class="wg-progress dp-progress" role="progressbar" aria-label="Boards finished" aria-valuemin="0" aria-valuemax="${this.rounds}" aria-valuenow="0"></div></div>`;
      this.root = ctx.stage.querySelector(".dp"); this.play = ctx.stage.querySelector(".dp-play");
      this.startBoard();
    }
    later(fn, ms) { const t = setTimeout(() => { this.timers.delete(t); if (this.alive) fn(); }, ms); this.timers.add(t); return t; }
    still() { return !!this.ctx.reducedMotion?.(); }
    release() { this.resets.forEach(reset => reset?.()); this.resets = []; }
    say(item) { try { return Promise.resolve(this.ctx.say?.(item)).catch(() => false); } catch { return Promise.resolve(false); } }
    stars() {
      const bar = this.root.querySelector(".wg-progress"); if (!bar) return;
      bar.innerHTML = Array.from({ length: this.rounds }, (_, i) => `<i class="${i < this.round ? "is-done" : i === this.round ? "is-on" : ""}"></i>`).join("");
      bar.setAttribute("aria-valuenow", String(this.round));
    }
    // Goes on once the voice has finished, and never hangs on it.
    after(said, fn, least) {
      const token = this.token; let gone = false;
      const on = () => { if (gone || !this.alive || token !== this.token) return; gone = true; fn(); };
      this.later(() => { said.then(on, on); this.later(on, 2600); }, least);
    }

    // ---------- a board with holes ----------
    startBoard() {
      this.token += 1; this.release(); this.phase = "board";
      const target = this.target = this.targets[this.round], colour = this.colour = COLOURS[this.round % 3], n = LETTERS[target.display][1];
      this.play.className = "dp-play is-board";
      this.play.innerHTML = `<div class="dp-board">${board(target.display, colour)}</div><div class="dp-tray">${Array.from({ length: n }, (_, i) => `<button type="button" class="dp-piece" data-i="${i}" aria-label="Dot ${i + 1} of ${n}">${piece(colour)}</button>`).join("")}</div>`;
      this.board = this.play.querySelector(".dp-board"); this.pieces = [...this.play.querySelectorAll(".dp-piece")]; this.holes = [...this.play.querySelectorAll(".dp-hole")];
      this.filled = this.holes.map(() => false); this.flying = 0;
      this.pieces.forEach((p, i) => {
        p.onclick = () => this.put(i, this.nextHole());
        this.resets.push(ns.GardenPractice.draggable(p, { enabled: () => this.alive && !p.disabled,
          onDragStart: () => this.ctx.sfx?.("pop"), drop: (x, y, at) => { const h = this.holeAt(x, y); if (h < 0) return false; this.put(i, h, at); return true; } }));
      });
      this.glow(); this.stars(); this.ctx.prompt?.(target); this.say(target);
    }
    nextHole() { return this.filled.indexOf(false); }
    glow() { const next = this.nextHole(); this.holes.forEach((h, i) => h.classList.toggle("is-next", i === next)); }
    // Anywhere on the board counts, and goes to the nearest hole still empty.
    holeAt(x, y) {
      const b = this.board.getBoundingClientRect(); if (x < b.left - 20 || x > b.right + 20 || y < b.top - 20 || y > b.bottom + 12) return -1;
      const far = this.holes.map((h, i) => { if (this.filled[i]) return Infinity; const r = h.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y); });
      const near = Math.min(...far); return near < Infinity ? far.indexOf(near) : -1;
    }
    put(i, h, from) {
      const p = this.pieces[i]; if (!this.alive || this.phase !== "board" || !p || p.disabled || h < 0 || this.filled[h]) return;
      this.filled[h] = true; p.disabled = true; this.glow();
      const token = this.token, a = p.getBoundingClientRect?.() || {}, b = this.holes[h].querySelector(".dp-in")?.getBoundingClientRect?.() || {}, start = from || a;
      const land = () => {
        if (!this.alive || token !== this.token || p.classList.contains("is-home")) return;
        p.classList.add("is-home"); this.holes[h].classList.add("is-in"); this.ctx.sfx?.("seed");
        if (this.holes.every(one => one.classList.contains("is-in"))) this.complete();
      };
      p.classList.add("is-flying");
      if (this.still() || !a.width || !p.animate) return land();
      const k = a.width / (p.offsetWidth || a.width) || 1, move = (r, s) => `translate(${((r.left + r.width / 2 - a.left - a.width / 2) / k).toFixed(1)}px,${((r.top + r.height / 2 - a.top - a.height / 2) / k).toFixed(1)}px) scale(${s.toFixed(3)})`;
      const flight = p.animate([{ transform: move(start, 1) }, { transform: move(b, b.width / a.width) }], { duration: from ? 180 : 420, easing: "ease-in-out", fill: "forwards" });
      flight.onfinish = land; this.later(land, 700);
    }
    complete() {
      const target = this.target; this.phase = "done"; this.release();
      this.ctx.reportOutcome?.({ item: target, itemId: key(target), activity: "DotGarden", correct: undefined, evidence: "motor_assembly_participation", skill: "construction", selectedId: key(target), choiceIds: [key(target)], assisted: true, affectsStrength: false });
      this.later(() => {
        this.play.classList.add("is-whole"); this.board.insertAdjacentHTML("beforeend", [0, 1, 2, 3].map(n => `<i class="dp-spark s${n}">${spark}</i>`).join(""));
        this.ctx.correct?.(); this.ctx.pet?.cheer?.(); this.round += 1; this.stars();
        this.after(this.say(target), () => this.later(() => this.round < this.targets.length ? this.startBoard() : this.asks.length ? this.startAsk() : this.celebrate(), 500), 900);
      }, this.still() ? 60 : 260);
    }

    // ---------- which one did you hear? ----------
    startAsk() {
      this.token += 1; this.release(); this.phase = "ask"; this.busy = false; this.heard = false; this.queued = -1; this.attempt = 0;
      const target = this.target = this.asks[this.round - this.targets.length];
      if (this.play.className !== "dp-play is-shelf") {
        this.offered = shuffle(this.targets); this.play.className = "dp-play is-shelf"; this.play.style.setProperty("--dp-n", this.offered.length);
        this.play.innerHTML = this.offered.map((item, i) => `<button type="button" class="dp-card" data-i="${i}" aria-label="${esc(item.display)}">${board(item.display, this.colour, true)}</button>`).join("");
        this.cards = [...this.play.querySelectorAll(".dp-card")]; this.cards.forEach((c, i) => { c.onclick = () => this.choose(i); });
      } else this.cards.forEach(c => c.classList.remove("is-help", "is-missed", "is-right"));
      this.listening = this.ctx.canListen?.() !== false; this.assisted = !!this.ctx.supportedItemIds?.includes(key(target));
      this.visible = this.assisted || !this.listening || !this.allowRecall;
      this.stars(); this.ctx.prompt?.(this.visible ? target : null); this.ctx.beginRound?.(target, "letter-name");
      this.speak();
    }
    speak() {
      if (!this.alive || this.busy || this.phase !== "ask") return;
      const token = this.token, attempt = ++this.attempt; this.waiting = !this.heard && !this.visible;
      const settle = heard => {
        if (!this.alive || this.busy || token !== this.token || attempt !== this.attempt) return;
        this.heard = this.heard || heard === true; this.waiting = false; if (!this.heard && !this.visible) this.reveal();
        // A board touched while the voice was speaking gets its answer now.
        if (this.queued >= 0) { const i = this.queued; this.queued = -1; this.choose(i); }
      };
      this.say(this.target).then(settle); if (this.waiting) this.later(() => settle(false), 6000);
    }
    reveal() {
      if (!this.alive || this.busy || this.phase !== "ask") return;
      this.attempt += 1; this.waiting = false; this.assisted = true;
      if (!this.visible) { this.visible = true; this.ctx.prompt?.(this.target); }
      this.cards[this.offered.indexOf(this.target)]?.classList.add("is-help");
    }
    choose(i) {
      const card = this.cards?.[i]; if (!this.alive || this.busy || this.phase !== "ask" || !card) return;
      if (this.waiting) { this.queued = i; return; }
      if (card.classList.contains("is-missed")) return this.shake(card);
      const chosen = this.offered[i], correct = key(chosen) === key(this.target), independent = this.listening && this.heard && !this.assisted && !this.visible;
      this.ctx.reportOutcome?.({ item: this.target, itemId: key(this.target), activity: "DotGarden", correct, evidence: independent ? "independent_listening" : "supported_visible_matching",
        skill: "letter-name", selectedId: key(chosen), choiceIds: this.offered.map(key), assisted: this.assisted, independent, affectsStrength: true });
      if (!correct) { card.classList.add("is-missed"); this.shake(card); this.ctx.sfx?.("softwrong"); this.reveal(); this.speak(); return; }
      this.busy = true; this.attempt += 1; card.classList.remove("is-help"); card.classList.add("is-right"); this.round += 1; this.stars(); this.ctx.correct?.();
      this.after(this.say(this.target), () => this.later(() => this.round < this.rounds ? this.startAsk() : this.celebrate(), 350), 700);
    }
    shake(card) { if (!this.still()) card.firstElementChild?.animate?.([0, -7, 7, 0].map(d => ({ transform: `translateX(${d}px)` })), { duration: 420, easing: "ease-in-out" }); }
    replayPrompt() {
      if (!this.alive || this.busy) return;
      if (this.phase === "ask") { this.reveal(); this.speak(); } else this.say(this.target);
    }
    onSoundChange() { if (this.alive && this.phase === "ask" && this.ctx.canListen?.() === false) this.reveal(); }

    celebrate() { this.token += 1; this.phase = "over"; this.ctx.pet?.cheer?.(); this.later(() => this.finish(), this.still() ? 300 : 700); }
    finish() { if (!this.alive) return; this.destroy(); this.ctx.done?.(); }
    destroy() { if (!this.alive) return; this.alive = false; this.token += 1; this.release(); this.timers.forEach(clearTimeout); this.timers.clear(); }
  }
  DotPuzzle.LETTERS = LETTERS; DotPuzzle.places = places; DotPuzzle.chooseLetters = chooseLetters; DotPuzzle.board = board;
  ns.GardenPractice.DotGarden = DotPuzzle; ns.DotPuzzle = DotPuzzle;
})(window.MiftahGame || (window.MiftahGame = {}));
