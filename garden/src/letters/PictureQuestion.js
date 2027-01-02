// Picture question (v465, 2027-01-02): the next idea on the page AM chose
// "thing to letter" from. Before the last game of a letter chapter, a real thing
// the child has met says its name, and the child picks the letter it starts
// with. It asks for the link that the first meeting only showed.
//
// Hearing a word's first sound is hard at three, so this is a moment of the
// lesson, not a test: one question, two letters that neither look nor sound
// alike, one miss shows the answer, and nothing is saved, right or wrong. Only
// the garden's own recordings say the word; without one there is no question.
(function (ns) {
  // Letters a young ear takes for each other at the start of a word.
  const SOUND_ALIKE = ["تطدض", "سصثشز", "ذزظضد", "حهخ", "قكغخ", "اعه", "نم", "يو"];
  // The rabbit (أَرْنَب) starts with a hamza, not with alif's own sound: left out
  // unless a Quran teacher says it is fine. The frog's recording is wrong (QUIET).
  const NOT_ASKED = ["ا"];
  const soundsAlike = (a, b) => SOUND_ALIKE.some((f) => f.includes(a) && f.includes(b));
  const word = (char) => { const item = ns.LetterFriends?.item?.(char); return item ? { id: char, display: item.speak || item.display, speak: item.speak || item.display, recordedOnly: true } : null; };
  const shuffled = (list, random) => list.map((x) => [random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

  // letters: this chapter's new ones. A letter the child already finds alone is
  // asked first; one that needed help today is asked only when nothing else can be.
  function pick({ letters, extras = [], recorded, matched = [], helped = [], random = Math.random }) {
    const T = ns.ThingToLetter, L = ns.LettersLearning;
    if (!T || !L) return null;
    const rank = (i) => (helped.includes(i.id) ? 2 : matched.includes(i.id) ? 0 : 1);
    const can = shuffled(letters.filter((i) => T.has(i.display) && !NOT_ASKED.includes(i.display) && !T.QUIET.includes(i.display) && recorded(word(i.display)?.speak)), random).sort((a, b) => rank(a) - rank(b));
    for (const item of can) {
      const fits = (o) => o.id !== item.id && L.looksDifferent(item, o) && !soundsAlike(item.display, o.display);
      const other = shuffled(letters, random).find(fits) || shuffled(extras, random).find(fits);
      if (other) return { item, word: word(item.display), options: shuffled([item, other], random) };
    }
    return null;
  }

  const INK = "#4a3620";
  const glyph = (char) => `<svg class="pq-glyph" viewBox="0 0 142 150" aria-hidden="true"><text data-fit-box="71,75,96,104,92" x="71" y="90" text-anchor="middle" font-family="'Amiri Quran', serif" font-size="92" fill="${INK}" direction="rtl">${char}</text></svg>`;
  const waves = `<svg class="pq-waves" viewBox="0 0 20 28" aria-hidden="true"><path d="M4 9Q8 14 4 19M10 4Q18 14 10 24" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/></svg>`;

  function show(game, q, then) {
    const s = game.session, T = ns.ThingToLetter, char = q.item.display;
    const el = game.screen("lg-play", `${game.topBar()}
      <div class="play-prompt lg-panel">
        <button type="button" class="play-pet" aria-label="Hear it again">${game.petSVG(64)}</button>
        <button type="button" class="play-bubble pq-hear" aria-label="Hear it again"><span class="pq-small">${T.art(char, 46)}</span>${waves}</button>
      </div>
      <div class="play-stage pq">
        <div class="pq-frame"><div class="pq-paper">
          <span class="pq-thing${char === "ط" ? " is-wide" : ""}">${T.art(char, 150)}</span>
          <svg class="pq-dots" viewBox="0 0 30 8" aria-hidden="true"><path d="M5 4H25" stroke="#c9bda4" stroke-width="6" stroke-linecap="round" stroke-dasharray=".1 10"/></svg>
          <span class="pq-letter">${glyph(char)}</span>
        </div></div>
        <div class="pq-cards" dir="rtl">${q.options.map((o) => `<button type="button" class="pq-card" aria-label="${o.display}">${glyph(o.display)}<span class="pq-seat"></span></button>`).join("")}</div>
      </div>`);
    el.dataset.activity = "picture-question";
    game.wireTopBar(el);
    const cards = [...el.querySelectorAll(".pq-card")], right = cards[q.options.indexOf(q.item)];
    const stage = el.querySelector(".pq"), frame = el.querySelector(".pq-frame"), bubble = el.querySelector(".pq-hear"), thing = el.querySelector(".pq-thing");
    const rig = game.sceneRig(el.querySelector(".play-pet"));
    const live = () => el.isConnected && game.session === s;
    let told = false, done = false, waiting = true, hinted = 0;
    // The cards wait for the voice; a tap then makes the bubble nod (LettersGame).
    const wait = (on) => { waiting = on; stage.inert = on; el.classList.toggle("is-hearing", on); };
    const point = () => { clearTimeout(hinted); hinted = setTimeout(() => { if (live() && !done) game.feel?.point?.(right); }, 900); };
    // The thing beside its letter: after a miss, or when the word can't be heard.
    const tell = (heard = true) => {
      if (!live() || done) return;
      wait(false);
      if (!told) { told = true; frame.classList.add("is-told"); right.classList.add("is-answer"); }
      if (heard) game.sayForLearning(q.word).then(() => { if (live() && !done) game.say(q.item); });
      else game.say(q.item);
      point();
    };
    const ask = () => {
      if (!live() || done) return;
      game.sayForLearning(q.word).then((heard) => {
        if (!live() || done || !waiting) return;
        wait(false);
        if (!heard) tell(false);
      });
    };
    const again = () => { if (!live() || done) return; if (told) tell(); else { wait(true); ask(); } };
    game.onLearningSoundChange = () => { if (!game.sound.enabled) tell(false); };
    bubble.addEventListener("click", again);
    el.querySelector(".play-pet").addEventListener("click", again);
    const finish = () => {
      done = true; clearTimeout(hinted); wait(false);
      // The thing hops from the frame onto its letter.
      const seat = right.querySelector(".pq-seat"), a = thing.getBoundingClientRect();
      seat.innerHTML = T.art(char, 66);
      const b = seat.getBoundingClientRect();
      if (b.width) { seat.style.setProperty("--pq-x", `${(a.left + a.width / 2 - b.left - b.width / 2).toFixed(1)}px`); seat.style.setProperty("--pq-y", `${(a.top + a.height / 2 - b.top - b.height / 2).toFixed(1)}px`); seat.style.setProperty("--pq-s", (a.width / b.width).toFixed(2)); }
      right.classList.add("is-right"); frame.classList.add("is-empty");
      game.sound.play("correct");
      rig?.cheer?.();
      game.confettiAt(right);
      let left = false;
      const go = (ms) => setTimeout(() => { if (left || !live()) return; left = true; then(); }, ms);
      game.say(q.item, () => go(900));
      go(game.sound.enabled ? 4200 : 1300);
    };
    cards.forEach((card) => card.addEventListener("click", () => {
      if (!live() || done || waiting) return;
      if (card === right) return finish();
      // No miss sound: nothing here is being marked.
      rig?.inspect?.(card, 900);
      card.classList.add("is-resting");
      tell();
    }));
    game.idlePoint(el, 8000, ".pq-card.is-answer:not(.is-right), .pq-hear");
    wait(true);
    setTimeout(ask, 500);
    return el;
  }

  ns.PictureQuestion = { pick, show, soundsAlike, NOT_ASKED };
})(window.MiftahGame || (window.MiftahGame = {}));
