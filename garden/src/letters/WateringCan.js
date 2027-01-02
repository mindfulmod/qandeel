// The thirsty flowers (2027-01-02), the water game's new way to play. A child
// of three could not tell what the pipes, gates and spouts were for. Now two or
// three drooping flowers stand in pots with a letter each, and a big watering
// can hangs above them. Carry the can to the letter you hear (or just touch the
// pot): it pours, the flower lifts its head and smiles, and it joins the hill.
//
// It takes the place of WaterGarden's gates under the same name, and keeps its
// contract: same plan of letters, same learning evidence, same saved state
// (`bloomed`; `open` and `away` are left as they were).
(function (ns) {
  const K = ns.VillageKit;
  if (!K || !ns.WaterGarden?.taughtItems) return;
  const { ink, line, shade, light, many, leaf } = K, INK = K.INK;
  const key = item => item?.id || item?.display;
  const esc = text => String(text || "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
  const within = (value, fallback, min, max) => Number.isFinite(+value) && value != null ? Math.max(min, Math.min(max, Math.floor(+value))) : fallback;
  const COLOURS = [["#ffa798", "#ee806f"], ["#e6d6f0", "#b49fcf"], ["#ffe49a", "#c69434"]];

  // ---------- drawings ----------
  const face = (x, y, happy, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><circle cx="-7" cy="-2" r="3.2" fill="${INK}"/><circle cx="7" cy="-2" r="3.2" fill="${INK}"/><circle cx="-8" cy="-3.2" r="1.1" fill="#fffdf7"/><circle cx="6" cy="-3.2" r="1.1" fill="#fffdf7"/><path d="${happy ? "M-6 5Q0 12 6 5" : "M-5 9Q0 4 5 9"}" ${line(INK, 2.4)}/><ellipse cx="-13" cy="4" rx="3.4" ry="2.2" fill="#ffa798"/><ellipse cx="13" cy="4" rx="3.4" ry="2.2" fill="#ffa798"/></g>`;
  const head = (x, y, c, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${many([0, 45, 90, 135, 180, 225, 270, 315], a => `<ellipse cy="-29" rx="13" ry="20" transform="rotate(${a})" fill="${c}" ${ink(3)}/>`)}<circle r="23" fill="#ffe49a" ${ink(3)}/><path d="M-20 8Q0 30 20 8Q14 22 0 22Q-14 22-20 8Z" fill="#f3c955"/>${face(0, -1, true)}</g>`;
  // One pot, three flowers in it: thirsty, lifting, in bloom. CSS shows one.
  const pot = (item, c) => `<svg class="wc-pot-art" viewBox="-6 0 176 262" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <ellipse cx="80" cy="253" rx="62" ry="8" fill="#2f5c46" opacity=".22"/>
    <g class="wc-up"><path d="M80 172Q76 122 80 84" ${line("#4e9677", 8)}/>${leaf(78, 146, -62, 2)}${leaf(81, 132, 62, 2, "#b7e779")}<g class="wc-head">${head(80, 60, c)}</g></g>
    <g class="wc-rise"><path d="M80 172Q70 112 94 98" ${line("#4e9677", 8)}/>${leaf(77, 148, -80, 1.8)}${leaf(80, 136, 76, 1.8)}<g transform="rotate(18 102 86)">${head(102, 86, c, 0.8)}</g></g>
    <path d="M28 176H132L123 246Q80 256 37 246Z" fill="#ee806f" ${ink(4)}/>${shade("M112 178H130L121 245Q114 248 106 249Z", 0.35, "#c25a49")}
    <rect x="20" y="162" width="120" height="20" rx="8" fill="#ffa798" ${ink(4)}/>
    <rect x="37" y="185" width="86" height="62" rx="12" fill="#fffdf7" ${ink(3)}/>
    ${item ? `<text text-anchor="middle" direction="rtl" x="80" y="216" font-family="'Amiri Quran',serif" font-size="58" fill="${INK}" data-fit-box="80,216,74,52,58">${esc(item.display)}</text>` : ""}
    <g class="wc-dry"><path d="M80 172Q74 104 110 100Q132 104 130 128" ${line("#93ab6c", 8)}/>${leaf(77, 158, -120, 1.7, "#c4d39b")}<g class="wc-droop"><g transform="translate(130 146) rotate(160)">${many([-50, -25, 0, 25, 50], a => `<ellipse cy="-25" rx="10" ry="17" transform="rotate(${a})" fill="#e5b8a8" ${ink(3)}/>`)}<circle r="20" fill="#e5dcc8" ${ink(3)}/></g>${face(130, 147, false, 0.85)}</g></g></svg>`;
  const can = `<svg viewBox="-80 -62 190 116" aria-hidden="true"><path d="M-36-10Q-76-16-70 20Q-64 44-34 34" ${line(INK, 15)}/><path d="M-36-10Q-76-16-70 20Q-64 44-34 34" ${line("#3a8fc4", 8)}/><path d="M32 22L78-18L88-8L36 42Z" fill="#62cdf4" ${ink(4)}/><path d="M70-32L102-2Q94 8 86-2L68-18Q62-26 70-32Z" fill="#f3c955" ${ink(4)}/><path d="M-38-22H38L44 46Q0 58-44 46Z" fill="#62cdf4" ${ink(4)}/>${shade("M20-20H37L43 45Q32 50 22 51Z", 0.5, "#3a8fc4")}<ellipse cy="-22" rx="38" ry="10" fill="#3a8fc4" ${ink(4)}/><path d="M-26-26Q0-58 26-26" ${line(INK, 14)}/><path d="M-26-26Q0-58 26-26" ${line("#3a8fc4", 7)}/>${light("M-28-6L-31 34", 5)}</svg>`;
  const drop = `<svg viewBox="-11 -13 22 28" aria-hidden="true"><path d="M0-10C-2-5-8-1-8 5A8 8 0 0 0 8 5C8-1 2-5 0-10Z" fill="#62cdf4" stroke="#3a8fc4" stroke-width="2"/><path d="M-4 4Q-3-1-1-2" ${line("#fffdf7", 2)}/></svg>`;
  const mini = c => `<svg viewBox="-50 -52 100 146" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><path d="M0 20Q-4 60 0 92" ${line("#4e9677", 9)}/>${leaf(-1, 78, -60, 2.6)}${leaf(1, 70, 60, 2.6)}${head(0, 0, c)}</svg>`;
  const ground = `<svg class="wc-land" viewBox="0 0 360 500" preserveAspectRatio="none" aria-hidden="true"><path d="M-400 0H760V500H-400Z" fill="#ccfbef"/><path d="M-400 232Q-160 190 0 238Q90 196 190 224Q280 250 360 212Q520 180 760 240V500H-400Z" fill="#b7e779"/><path d="M-400 330Q-100 300 0 326Q120 290 230 314Q300 330 360 308Q560 290 760 326V500H-400Z" fill="#c4d39b"/><path class="wc-green" d="M-400 330Q-100 300 0 326Q120 290 230 314Q300 330 360 308Q560 290 760 326V500H-400Z" fill="#7fce54"/></svg>`;

  class WateringCan {
    constructor(ctx) {
      this.ctx = ctx; this.alive = true; this.timers = new Set();
      this.items = ns.WaterGarden.taughtItems(ctx.items, ctx);
      this.saved = ns.WaterGardenState.normalize(ctx.waterState);
      this.bloomed = this.saved.bloomed.slice();
      const learn = ns.PracticeLearning, rounds = within(ctx.rounds, ctx.beginner && !ctx.adventure ? 3 : 4, 2, 6);
      const planned = ctx.targets?.length ? ctx.targets.map(id => this.items.find(item => String(item.id) === String(id)))
        : learn?.plan?.(ctx, this.items, "letter-name", rounds) || this.items;
      this.targets = planned.map(item => this.items.find(known => known.id === item?.id)).filter(Boolean);
      const profiles = this.targets.map(item => learn?.profile?.(ctx, item, "letter-name") || { choiceCount: 2, promptMode: "match" });
      this.choiceCount = Math.min(this.items.length, ctx.choiceCount === 2 ? 2 : 3, ...profiles.map(p => p.choiceCount === 3 ? 3 : 2));
      this.allowRecall = ctx.allowRecall !== false && !ctx.beginner && profiles.length > 0 && profiles.every(p => p.promptMode === "listen");
      this.free = ctx.freePlay === true || this.items.length < 2;
      this.rounds = this.free ? 0 : rounds; this.round = 0; this.token = 0; this.attempt = 0; this.helped = new Set();
      ctx.stage.innerHTML = `<div class="wc${this.free ? " is-free" : ""}"><div class="wc-scene">${ground}<div class="wc-hill" aria-hidden="true"></div>
        <div class="wc-pots"></div><button type="button" class="wc-can" aria-label="Watering can">${can}</button></div>
        <div class="wg-progress" role="progressbar" aria-label="Flowers watered" aria-valuemin="0" aria-valuemax="${this.rounds}" aria-valuenow="0" hidden></div>
        <button type="button" class="wc-done" aria-label="${esc(ctx.returnLabel || "Back to the practice garden")}" hidden>${ns.LettersArt?.icon?.("check", 36) || ""}</button></div>`;
      const $ = s => ctx.stage.querySelector(s);
      this.root = $(".wc"); this.scene = $(".wc-scene"); this.hill = $(".wc-hill"); this.row = $(".wc-pots"); this.can = $(".wc-can");
      $(".wc-done").onclick = () => this.finish();
      this.wireCan(); this.onResize = () => this.rest(true); window.addEventListener?.("resize", this.onResize);
      if (!this.free && !this.targets.length) { this.destroy(); Promise.resolve().then(() => ctx.cancel?.()); return; }
      if (this.free) this.startFree(); else this.startRound();
    }
    static state(value) { return ns.WaterGardenState.normalize(value); }
    later(fn, ms) { const t = setTimeout(() => { this.timers.delete(t); if (this.alive) fn(); }, ms); this.timers.add(t); return t; }
    still() { return !!this.ctx.reducedMotion?.(); }

    // ---------- the can ----------
    box() { return this.scene.getBoundingClientRect(); }
    place(x, y, turn = 0, flip = 1, quick = false) {
      this.can.classList.toggle("is-quick", quick || this.still());
      this.can.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scaleX(${flip}) rotate(${turn}deg)`;
    }
    rest(quick = false) { if (!this.alive || this.carry || this.pouring) return; const b = this.box(); this.place(b.width / 2, b.height * 0.19, 0, 1, quick); }
    // The spout stands over the flower, and the can itself on the inner side.
    over(i, turn) {
      const b = this.box(), r = this.pots[i].getBoundingClientRect(), w = this.can.offsetWidth;
      const k = b.width / (this.scene.offsetWidth || b.width) || 1, x = (r.left + r.width / 2 - b.left) / k, top = (r.bottom - this.tall(r) - b.top) / k;
      const flip = x < b.width / k / 2 - 2 ? -1 : 1;
      this.place(x - flip * w * 0.42, Math.max(w * 0.3, top - w * 0.2), turn, flip);
    }
    // The drawing stands on the ground of its button; this is how high it reaches.
    tall(r) { return Math.min(r.height, r.width * 262 / 176); }
    wireCan() {
      const c = this.can;
      c.addEventListener?.("pointerdown", e => {
        if (!this.alive || this.carry || this.pouring || e.isPrimary === false || e.button > 0) return;
        const b = this.box(); this.carry = { id: e.pointerId, x: e.clientX, y: e.clientY, k: b.width / (this.scene.offsetWidth || b.width) || 1, moved: false };
        c.setPointerCapture?.(e.pointerId);
      });
      c.addEventListener?.("pointermove", e => {
        const p = this.carry; if (!p || p.id !== e.pointerId) return;
        if (!p.moved && Math.hypot(e.clientX - p.x, e.clientY - p.y) < 8) return;
        if (!p.moved) { p.moved = true; c.classList.add("is-carried"); this.cue?.stop?.(); }
        const b = this.box(), x = (e.clientX - b.left) / p.k, y = (e.clientY - b.top) / p.k;
        this.place(Math.max(0, Math.min(b.width / p.k, x)), Math.max(20, Math.min(b.height / p.k, y)), 0, 1, true);
        this.near(this.under(e));
      });
      const drop = (e, cancelled) => {
        const p = this.carry; if (!p || p.id !== e.pointerId) return;
        this.carry = null; c.classList.remove("is-carried"); this.near(-1);
        if (!p.moved) return; // a plain touch: the click answers it
        this.skipClick = true; this.later(() => { this.skipClick = false; }, 60);
        const i = cancelled ? -1 : this.under(e);
        if (i >= 0) this.choose(i); else this.rest();
      };
      c.addEventListener?.("pointerup", e => drop(e, false));
      for (const kind of ["pointercancel", "lostpointercapture"]) c.addEventListener?.(kind, e => drop(e, true));
      c.onclick = () => {
        if (!this.alive || this.skipClick || this.pouring) return;
        this.ctx.sfx?.("drip");
        if (!this.still()) c.firstElementChild?.animate?.([0, 14, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 420, easing: "ease-in-out" });
        if (!this.free) this.speak();
      };
    }
    // Any spot in a pot's column counts, as long as the can has left its place.
    under(e) {
      const b = this.box(); if (e.clientY < b.top + b.height * 0.28 || e.clientY > b.bottom + 30) return -1;
      const gaps = this.pots.map(p => { const r = p.getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - e.clientX) - r.width / 2; });
      const i = gaps.indexOf(Math.min(...gaps)); return gaps[i] < 24 ? i : -1;
    }
    near(i) { this.pots.forEach((p, n) => p.classList.toggle("is-near", n === i)); }

    // ---------- the pots ----------
    plant(items, colours) {
      this.offered = items;
      this.row.innerHTML = items.map((item, i) => `<button type="button" class="wc-pot" data-id="${esc(key(item))}" aria-label="${esc(item.display)}">${pot(item, colours[i][0])}</button>`).join("");
      this.pots = [...this.row.querySelectorAll(".wc-pot")];
      this.pots.forEach((p, i) => { p.onclick = () => this.choose(i); });
      ns.LettersArt?.fitGlyphs?.(this.row);
      this.rest(true);
    }
    shake(i) {
      if (!this.still()) this.pots[i].querySelector(".wc-droop")?.animate?.([0, -7, 7, 0].map(d => ({ transform: `translateX(${d}px)` })), { duration: 420, easing: "ease-in-out" });
    }
    stars() {
      const bar = this.root.querySelector(".wg-progress"); if (!bar) return;
      bar.innerHTML = Array.from({ length: this.rounds }, (_, i) => `<i class="${i < this.round ? "is-done" : i === this.round ? "is-on" : ""}"></i>`).join("");
      bar.setAttribute("aria-valuenow", String(this.round));
      this.root.style.setProperty("--wc-green", String(this.rounds ? this.round / this.rounds : 0));
    }

    // ---------- a round ----------
    startRound() {
      const token = ++this.token; this.busy = this.pouring = false; this.queued = -1; this.heard = false;
      const target = this.target = this.targets[this.round % this.targets.length];
      const supported = this.helped.has(key(target)) || !!this.ctx.supportedItemIds?.includes(key(target));
      const others = shuffle(this.items.filter(item => key(item) !== key(target)));
      const row = shuffle([target, ...others.slice(0, (supported ? 2 : this.choiceCount) - 1)]);
      this.colour = COLOURS[this.round % 3];
      this.plant(row, row.map((_, i) => COLOURS[(this.round + i - row.indexOf(target) + 3) % 3]));
      this.stars();
      this.listening = this.ctx.canListen?.() !== false;
      this.visible = supported || !this.listening || !this.allowRecall; this.assisted = supported;
      this.ctx.prompt?.(this.visible ? target : null);
      this.ctx.beginRound?.(target, "letter-name");
      this.speak(token);
    }
    speak(token = this.token) {
      if (!this.alive || this.busy || this.free || token !== this.token) return;
      const attempt = ++this.attempt, known = this.heard; clearTimeout(this.deadline);
      this.waiting = !known && !this.visible;
      let said; try { said = this.ctx.say?.(this.target); } catch { said = false; }
      const settle = heard => {
        if (!this.alive || this.busy || token !== this.token || attempt !== this.attempt) return;
        clearTimeout(this.deadline); this.heard = known || heard === true; this.waiting = false;
        if (!this.heard && !this.visible) this.reveal();
        this.teach();
        // A flower touched while the voice was speaking gets its answer now.
        if (this.queued >= 0) { const i = this.queued; this.queued = -1; this.choose(i); }
      };
      if (this.waiting) this.deadline = this.later(() => settle(false), 6000);
      if (said?.then) said.then(settle, () => settle(false)); else settle(said === true);
    }
    teach() {
      if (!this.alive || this.taught === this.token) return; this.taught = this.token;
      this.cue?.destroy?.();
      const i = this.free ? 0 : this.offered.indexOf(this.target);
      this.cue = this.actionCue = this.ctx.setupActionCue?.({ source: this.can, destination: this.pots[i]?.querySelector(".wc-dry") || this.pots[i], destinationY: 0.3, type: "drag",
        automatic: this.ctx.firstActionDemo === true && !this.shown, onShow: () => { if (this.alive && !this.free && !this.busy) this.reveal(); } });
      this.shown = true;
    }
    reveal() {
      if (!this.alive || this.free || this.busy) return;
      this.attempt += 1; clearTimeout(this.deadline); this.waiting = false; this.assisted = true; this.helped.add(key(this.target));
      if (!this.visible) { this.visible = true; this.ctx.prompt?.(this.target); }
      this.pots[this.offered.indexOf(this.target)]?.classList.add("is-help");
    }
    replayPrompt() { if (this.alive && !this.busy && !this.free) { this.reveal(); this.speak(); } }
    onSoundChange() { if (this.alive && !this.free && this.ctx.canListen?.() === false) this.reveal(); }

    choose(i) {
      if (!this.alive || this.pouring || !this.pots[i]) return;
      if (this.free) return this.freePour(i);
      if (this.busy) return;
      if (this.waiting) { this.queued = i; this.over(i, 0); return; }
      const chosen = this.offered[i], correct = key(chosen) === key(this.target);
      if (this.pots[i].classList.contains("is-missed")) { this.shake(i); this.rest(); return; }
      const independent = this.listening && this.heard && !this.assisted && this.allowRecall && !this.visible;
      this.ctx.reportOutcome?.({ item: this.target, itemId: key(this.target), activity: "WaterGarden", correct,
        evidence: independent ? "independent_listening" : "supported_visible_matching", skill: "letter-name",
        selectedId: key(chosen), choiceIds: this.offered.map(key), assisted: this.assisted, independent, round: this.round + 1, affectsStrength: true });
      if (!correct) {
        this.pots[i].classList.add("is-missed"); this.shake(i); this.ctx.sfx?.("softwrong"); this.rest(); this.reveal(); this.speak(); return;
      }
      this.busy = true; this.attempt += 1; clearTimeout(this.deadline); this.cue?.destroy?.(); this.cue = this.actionCue = null;
      const token = this.token;
      this.pour(i, () => {
        this.ctx.correct?.(); this.bloomed[this.round % 3] = true; this.round += 1; this.stars(); this.save();
        // The name once more while the flower smiles, then on.
        let said; try { said = this.ctx.say?.(this.target); } catch { said = null; }
        let gone = false; const on = () => { if (gone || !this.alive || token !== this.token) return; gone = true; this.later(() => this.toHill(i), 450); };
        this.later(on, 2600); if (said?.then) said.then(on, on); else this.later(on, 700);
      });
    }
    pour(i, done) {
      const p = this.pots[i], quick = this.still(); this.pouring = true; p.classList.remove("is-help", "is-near");
      this.over(i, 0); this.later(() => this.over(i, 30), quick ? 0 : 260);
      this.later(() => { this.ctx.sfx?.("pour"); if (!quick) this.rain(p); }, quick ? 0 : 420);
      this.later(() => p.classList.add("is-rising"), quick ? 0 : 900);
      this.later(() => { p.classList.remove("is-rising"); p.classList.add("is-up"); this.pouring = false; this.rest(); done?.(); }, quick ? 60 : 1500);
    }
    rain(p) {
      const wet = document.createElement("i"), r = p.getBoundingClientRect(); wet.className = "wc-rain"; wet.style.height = `${(this.tall(r) / (r.height || 1) * 100).toFixed(1)}%`; wet.innerHTML = [0, 1, 2, 3, 4, 5].map(n => `<b style="left:${[30, 55, 42, 62, 36, 50][n]}%;animation-delay:${n * 110}ms">${drop}</b>`).join("");
      p.appendChild(wet); this.later(() => wet.remove(), 1300);
    }
    // The flower that drank joins the hill, where the child's garden grows.
    toHill(i) {
      const at = this.round, sprout = document.createElement("i"); sprout.innerHTML = mini(this.colour[0]); this.hill.appendChild(sprout);
      const art = this.pots[i].querySelector(".wc-head")?.getBoundingClientRect(), to = sprout.getBoundingClientRect();
      if (!this.still() && art?.width) sprout.animate?.([{ transform: `translate(${art.left + art.width / 2 - to.left - to.width / 2}px,${art.top - to.top}px) scale(${(art.width / to.width).toFixed(2)})` }, { transform: "none" }], { duration: 560, easing: "ease-out" });
      this.pots[i].classList.add("is-gone"); this.ctx.sfx?.("seed");
      this.later(() => { if (at !== this.round) return; if (this.round >= this.rounds) this.celebrate(); else this.startRound(); }, this.still() ? 100 : 700);
    }
    celebrate() {
      this.token += 1; this.root.classList.add("is-over"); this.row.innerHTML = ""; this.pots = []; this.can.disabled = true;
      try { this.ctx.onGuidedDone?.({ bloomed: this.bloomed.slice() }); } catch { /* the garden still ends well */ }
      this.ctx.pet?.cheer?.();
      this.later(() => this.finish(), this.still() ? 900 : 2200);
    }
    save() { try { this.ctx.saveWaterState?.({ bloomed: this.bloomed.slice() }); } catch { /* play goes on */ } }

    // ---------- just watering ----------
    startFree() {
      this.noReplay = true; this.ctx.prompt?.(null); this.ctx.onFreePlay?.();
      const row = this.items.slice(0, 3);
      if (!row.length) { this.destroy(); Promise.resolve().then(() => this.ctx.cancel?.()); return; }
      this.plant(row, COLOURS); this.root.querySelector(".wc-done").hidden = false; this.teach();
    }
    freePour(i) {
      this.cue?.stop?.();
      this.pour(i, () => {
        const first = !this.bloomed[i]; this.bloomed[i] = true; if (first) this.save();
        this.ctx.say?.(this.offered[i]);
        if (!this.still()) this.pots[i].querySelector(".wc-head")?.animate?.([0, -8, 8, 0].map(d => ({ transform: `rotate(${d}deg)` })), { duration: 600, easing: "ease-in-out" });
      });
    }

    finish() { if (!this.alive || this.finished) return; this.finished = true; this.destroy(); this.ctx.done?.(); }
    destroy() {
      if (!this.alive) return; this.alive = false; this.token += 1; this.timers.forEach(clearTimeout); this.timers.clear();
      window.removeEventListener?.("resize", this.onResize); this.cue?.destroy?.(); this.cue = this.actionCue = null;
    }
  }
  ns.GardenPractice = Object.assign(ns.GardenPractice || {}, { WaterGarden: WateringCan });
  ns.WateringCan = WateringCan;
})(window.MiftahGame || (window.MiftahGame = {}));
