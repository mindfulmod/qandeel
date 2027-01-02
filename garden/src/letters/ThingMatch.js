// Match the things (v466, 2027-01-02). AM: "a game where the kids match objects,
// animals etc. to the letter". It is the picture question grown into a game:
// the same plain cards, the same hop onto the letter. Real things stand on the
// grass under the letters; each empty ring shows a place for one. The child
// carries a thing (or taps it, then a letter); the thing says its name, and the
// letter it lands on says its own.
//
// Nobody can lose: a thing that doesn't belong walks back and the right card
// glows. Answers are the "friend" skill (letter, picture, sound), as in the
// picture-book games, never letter names. The last thing of a board has only one
// place left, so it is not an answer and is not reported.
(function (ns) {
  const INK = "#4a3620";
  const shuffle = (list, random = Math.random) => list.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const recorded = (word) => Object.prototype.hasOwnProperty.call(ns.LETTER_VOICE_CLIPS || {}, (word || "").normalize("NFC"));
  const glyph = (char) => `<svg class="pq-glyph" viewBox="0 0 142 150" aria-hidden="true"><text data-fit-box="71,75,104,112,98" x="71" y="92" text-anchor="middle" font-family="'Amiri Quran', serif" font-size="98" fill="${INK}" direction="rtl">${char}</text></svg>`;

  // Every real thing a letter has: its friend as the true animal or object, then
  // the picture-book words. Only words with the garden's own recording.
  function thingsFor(char) {
    const T = ns.ThingToLetter, out = [];
    if (!T || ns.PictureQuestion?.NOT_ASKED?.includes(char)) return out;
    const friend = ns.LetterFriends?.FRIENDS?.[char];
    if (friend && !T.QUIET.includes(char) && T.has(char) && recorded(friend.word)) out.push({ id: friend.id, char, word: friend.word, en: friend.en, art: (size) => T.art(char, size), call: friend.call });
    for (const p of ns.PictureWords?.byChar?.(char) || []) if (p.word !== friend?.word && recorded(p.word)) out.push({ id: p.sticker, char, word: p.word, en: p.en, art: (size) => ns.PictureWords.art(p, size) });
    return out;
  }
  const apart = (a, b) => ns.LettersLearning.looksDifferent({ display: a }, { display: b }) && !ns.PictureQuestion.soundsAlike(a, b);

  // Boards of two, then three. A board's letters neither look nor sound alike,
  // and no thing comes twice. `wanted` letters come first.
  function plan({ wanted, known, sizes, variety = false, random = Math.random }) {
    const can = (c) => thingsFor(c).length > 0, pool = [...new Set([...wanted, ...known])].filter(can), met = {}, used = new Set(), boards = [];
    for (const size of sizes) {
      const order = shuffle(pool, random).sort((a, b) => (met[a] || 0) - (met[b] || 0) || Number(wanted.includes(b)) - Number(wanted.includes(a)));
      let best = [];
      for (const first of order) {
        const row = [first];
        for (const c of order) if (row.length < size && !row.includes(c) && row.every((r) => apart(r, c))) row.push(c);
        if (row.length > best.length) best = row;
        if (best.length === size) break;
      }
      if (best.length < 2) break;
      boards.push(best.map((c) => {
        met[c] = (met[c] || 0) + 1;
        const all = thingsFor(c), fresh = all.filter((t) => !used.has(t.id)), list = fresh.length ? fresh : all;
        // The thing from the first meeting comes first; others once it is known.
        const thing = variety ? shuffle(list, random)[0] : list[0];
        used.add(thing.id); return thing;
      }));
    }
    return boards;
  }

  // Enough known letters for a board? After the first chapter ب ت ث look alike.
  const ready = (known) => plan({ wanted: known, known, sizes: [2] }).length > 0;

  class ThingMatch {
    constructor(ctx) {
      this.ctx = ctx; this.alive = true; this.timers = []; this.resets = []; this.noReplay = true;
      const ok = (i) => i?.display && [...i.display].length === 1 && i.taught !== false && i.isTaught !== false && i.locked !== true && i.unlocked !== false;
      const chars = (list) => [...new Set((list || []).filter(ok).map((i) => i.display))];
      const known = chars([...(ctx.items || []), ...(ctx.known || [])]);
      let wanted = chars(ctx.items);
      try { wanted = (ns.PracticeLearning?.orderChars?.(ctx, wanted, "friend", 6) || wanted).map((i) => i?.display || i); } catch {}
      let level = 0;
      try { level = Number(ns.PracticeLearning?.level?.(ctx, known.map((c) => ({ id: c, display: c })), "friend")) || 0; } catch {}
      this.boards = plan({ wanted, known, sizes: ctx.beginner ? [2, 2, 2] : [2, 3, 3], variety: !ctx.beginner && level > 0 });
      if (!this.boards.length) { ctx.cancel?.(); return; }
      ctx.stage.innerHTML = `<div class="tm" role="group" aria-label="Match the things"></div>`;
      this.root = ctx.stage.firstElementChild;
      ctx.prompt?.(null);
      this.at = 0;
      this.deal();
    }
    later(fn, ms) { this.timers.push(setTimeout(() => { if (this.alive) fn(); }, ms)); }
    say(item) { let r; try { r = this.ctx.say?.(item); } catch { r = false; } return Promise.resolve(r).then((h) => h === true, () => false); }
    wordOf(t) { return { id: t.char, display: t.word, speak: t.word, recordedOnly: true }; }
    letterOf(char) {
      const met = [...(this.ctx.items || []), ...(this.ctx.known || [])].find((i) => i?.display === char);
      return { id: char, display: char, speak: met?.speak || char };
    }

    deal() {
      this.resets.forEach((r) => r()); this.resets = [];
      this.cue?.destroy?.(); this.cue = null;
      const board = this.boards[this.at];
      this.picked = null; this.busy = false; this.left = board.length;
      this.homes = shuffle(board); this.things = shuffle(board);
      // Side by side in the same order, a child could match by place alone.
      if (this.things.every((t, i) => t === this.homes[i])) this.things.push(this.things.shift());
      this.state = new Map(board.map((t) => [t, { missed: false, heard: false, home: false }]));
      this.root.dataset.n = board.length;
      this.root.innerHTML = `<div class="bk-progress" aria-hidden="true">${this.boards.map((_, i) => `<i class="${i < this.at ? "is-done" : i === this.at ? "is-on" : ""}"></i>`).join("")}</div><div class="tm-homes" dir="rtl">${this.homes.map((t, i) => `<button type="button" class="tm-home" data-i="${i}" aria-label="${t.char}"><span class="tm-seat"></span><span class="tm-card">${glyph(t.char)}</span></button>`).join("")}</div>
        <div class="tm-tray" dir="rtl">${this.things.map((t, i) => `<div class="tm-spot"><button type="button" class="tm-thing${t.id === "peacock" ? " is-wide" : ""}" data-i="${i}" aria-label="${t.en}" aria-pressed="false">${t.art(110)}</button></div>`).join("")}</div>`;
      this.homeEls = [...this.root.querySelectorAll(".tm-home")]; this.thingEls = [...this.root.querySelectorAll(".tm-thing")];
      this.homeEls.forEach((el, i) => el.addEventListener("click", () => this.tapHome(i)));
      this.thingEls.forEach((el, i) => {
        const t = this.things[i], free = () => this.alive && !this.busy && !this.state.get(t).home;
        el.addEventListener("click", () => { if (this.state.get(t).home) return void this.say(this.wordOf(t)); if (free()) this.pick(i); });
        const reset = ns.GardenPractice?.draggable?.(el, {
          enabled: free,
          onDragStart: () => { if (free()) this.pick(i); },
          onDragMove: (x, y) => this.light(this.nearest(x, y)),
          onDragEnd: () => this.light(-1),
          drop: (x, y, from) => { const h = this.nearest(x, y); return free() && h >= 0 ? this.place(i, h, from) : false; },
        });
        if (reset) this.resets.push(reset);
      });
      this.teach();
    }
    // First visit: the hand carries one thing home, so the aim needs no words.
    teach() {
      const i = this.things.findIndex((t) => !this.state.get(t).home); if (i < 0) return;
      const t = this.things[i];
      this.cue?.destroy?.();
      this.cue = this.ctx.setupActionCue?.({ source: this.thingEls[i], destination: this.homeEls[this.homes.indexOf(t)], type: "drag", automatic: this.ctx.firstActionDemo === true && !this.shown,
        onShow: () => { if (this.alive) this.state.get(t).missed = true; } });
      this.shown = true;
    }
    light(h) { this.homeEls.forEach((el, i) => el.classList.toggle("is-receiving", i === h)); }
    nearest(x, y) {
      let best = -1, far = Infinity;
      this.homeEls.forEach((el, i) => {
        if (el.classList.contains("is-full")) return;
        const r = el.getBoundingClientRect(); if (x < r.left - 24 || x > r.right + 24 || y < r.top - 24 || y > r.bottom + 30) return;
        const d = Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2); if (d < far) { far = d; best = i; }
      });
      return best;
    }
    pick(i) {
      const t = this.things[i], s = this.state.get(t), fresh = this.picked !== i;
      this.picked = i;
      this.thingEls.forEach((el, k) => { el.classList.toggle("is-picked", k === i); el.setAttribute("aria-pressed", String(k === i)); });
      this.homeEls.forEach((el, k) => el.classList.toggle("is-hint", s.missed && this.homes[k] === t));
      if (fresh) this.ctx.beginRound?.({ id: t.char, display: t.char });
      this.say(this.wordOf(t)).then((heard) => { if (heard) s.heard = true; });
    }
    tapHome(h) {
      if (!this.alive || this.busy) return;
      // With nothing in hand a letter says its name: a way to compare sounds.
      if (this.picked === null || this.homeEls[h].classList.contains("is-full")) return void this.say(this.letterOf(this.homes[h].char));
      this.place(this.picked, h, null);
    }
    place(i, h, from) {
      const t = this.things[i], s = this.state.get(t), chosen = this.homes[h].char, right = chosen === t.char;
      if (this.busy || s.home) return false;
      if (this.picked !== i) this.pick(i);
      const open = this.homes.filter((x) => !this.state.get(x).home).map((x) => x.char);
      if (open.length > 1) this.ctx.reportOutcome?.({ item: { id: t.char, display: t.char }, itemId: t.char, activity: "ThingMatch", skill: "friend", correct: right,
        evidence: s.heard && !s.missed ? "independent_listening" : "supported_visible_matching", assisted: s.missed, selectedId: chosen, choiceIds: open, affectsStrength: true });
      if (!right) {
        // No buzz: the thing walks back, its name comes again, its letter glows.
        s.missed = true;
        this.ctx.pet?.ponder?.();
        this.homeEls[h].classList.add("is-no"); this.later(() => this.homeEls[h]?.classList.remove("is-no"), 500);
        this.homeEls.forEach((el, k) => el.classList.toggle("is-hint", this.homes[k] === t));
        this.later(() => { if (this.picked === i && !this.busy) this.say(this.wordOf(t)); }, 420);
        return false;
      }
      this.cue?.destroy?.(); this.cue = null;
      this.busy = true; s.home = true; this.left -= 1; this.picked = null;
      const thing = this.thingEls[i], home = this.homeEls[h], seat = home.querySelector(".tm-seat"), a = from || thing.getBoundingClientRect();
      this.homeEls.forEach((el) => el.classList.remove("is-hint", "is-receiving"));
      home.classList.add("is-full");
      // Its place on the grass stays, so the others never move.
      thing.classList.remove("is-picked"); thing.classList.add("is-gone"); thing.disabled = true;
      seat.innerHTML = t.art(96); if (t.id === "peacock") seat.classList.add("is-wide");
      const b = seat.getBoundingClientRect();
      if (b.width && a?.width && !this.ctx.reducedMotion?.()) {
        seat.style.setProperty("--tm-x", `${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px`);
        seat.style.setProperty("--tm-y", `${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px`);
        seat.style.setProperty("--tm-s", (a.width / b.width).toFixed(2));
        seat.classList.add("is-landing");
      }
      this.ctx.correct?.(); this.ctx.pet?.cheer?.(); this.ctx.confettiAt?.(home);
      // The letter answers the thing. The next one can be picked up meanwhile.
      this.later(() => { this.busy = this.left === 0; const said = this.say(this.letterOf(t.char)); if (this.left === 0) said.then(() => this.later(() => this.party(), 350)); else if (this.ctx.firstActionDemo !== true) this.teach(); }, 420);
      return true;
    }
    // All home: one hop together, then the next board.
    party() {
      if (this.over) return; this.over = true;
      this.root.classList.add("is-party");
      const last = this.at === this.boards.length - 1;
      this.ctx.sfx?.(last ? "cheer2" : this.homes.find((t) => t.call)?.call || "chime");
      this.later(() => {
        this.over = false; this.root.classList.remove("is-party");
        if (last) { this.ctx.done?.(); return; }
        this.at += 1; this.deal();
      }, 1300);
    }
    replayPrompt() { if (this.alive && this.picked !== null) this.say(this.wordOf(this.things[this.picked])); }
    destroy() { this.alive = false; this.timers.forEach(clearTimeout); this.resets.forEach((r) => r()); this.cue?.destroy?.(); }
  }

  // The same game inside a chapter: the chapter's new letters, beside ones met
  // before. Its own answers never touch what the chapter knows about a letter.
  function chapterGame(ctx) {
    let slips = 0;
    return new ThingMatch({ ...ctx, known: ctx.extraItems, prompt: ctx.setPrompt, say: ctx.sayWord, correct: () => ctx.sfx?.("correct"),
      reportOutcome: (o) => { if (o.correct === false) slips += 1; return ctx.reportOutcome?.(o); }, done: () => ctx.onDone?.(slips) });
  }

  ns.ThingMatch = { chapterGame, plan, ready, thingsFor, apart };
  (ns.GardenPractice ||= {}).ThingMatch = ThingMatch;
})(window.MiftahGame || (window.MiftahGame = {}));
