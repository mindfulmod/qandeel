// The sticker book (2027-01-02): four big stickers to a page, two arrows to turn
// it, and one present that gives the next sticker. AM picked it from four drawn
// looks. Only stickers the child owns are shown, oldest first, and the book
// opens on the newest page. Nobody has to read a number: the present's five
// stars fill as stars are won, and a full row means it can be opened.
// LettersGame.renderAlbum calls markup() and open(); buying stays there.
(function (ns) {
  const INK = "#4a3620", PER = 4;
  const STAR = "M0-10L3-3.5L10-3L5 2L6.500 9.500L0 5.500L-6.500 9.500L-5 2L-10-3L-3-3.500Z";
  const pip = (on) => `<i class="${on ? "is-on" : ""}"><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${STAR}" fill="${on ? "#f3c955" : "#fffdf7"}" stroke="${on ? INK : "#a89478"}" stroke-width="2.6" stroke-linejoin="round"/></svg></i>`;
  const giftArt = () => `<svg class="stb-gift-art" viewBox="-50 -62 100 104" aria-hidden="true"><circle class="stb-glow" r="46" fill="#ffe49a" opacity=".55"/><path d="M-30-10H30V34Q30 38 26 38H-26Q-30 38-30 34Z" fill="#ffa798" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M12-8H27V35H14Q20 14 12-8Z" fill="#ee806f"/><path d="M0-10V37" stroke="${INK}" stroke-width="16"/><path d="M0-10V35.500" stroke="#ffe49a" stroke-width="8"/>
    <g class="stb-lid"><rect x="-36" y="-24" width="72" height="17" rx="6" fill="#ffa798" stroke="${INK}" stroke-width="5"/><path d="M0-24V-8" stroke="${INK}" stroke-width="16"/><path d="M0-22V-9.500" stroke="#ffe49a" stroke-width="8"/><path d="M0-25Q-32-28-24-46Q-10-54 0-25Q10-54 24-46Q32-28 0-25Z" fill="#ffe49a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-28-17H-14" stroke="#fffdf7" stroke-width="4" stroke-linecap="round"/></g></svg>`;
  const gift = (stars, free) => { const ready = free || stars >= 5;
    return `<button type="button" class="stb-gift album-stand${ready ? " is-ready" : ""}${free ? " is-free" : ""}" aria-label="${ready ? "Open the present and choose a sticker" : `A present for a new sticker. ${stars} of 5 stars`}">${giftArt()}<span class="stb-pips" aria-hidden="true">${[0, 1, 2, 3, 4].map((i) => pip(free || i < stars)).join("")}</span></button>`; };
  const arrow = (dir) => `<button type="button" class="stb-turn" data-turn="${dir}" aria-label="${dir > 0 ? "Next page" : "Page before"}"><svg viewBox="-14 -14 28 28" aria-hidden="true"><path ${dir < 0 ? 'transform="scale(-1 1)"' : ""} d="M-10 0H9M2-8L10 0L2 8" fill="none" stroke="${INK}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;

  const markup = (scenes = "") => `<div class="stb"><div class="stb-book"><div class="stb-page" aria-live="polite"></div></div><div class="stb-bar">${arrow(-1)}<div class="stb-mid"></div>${scenes}${arrow(1)}</div></div>`;

  // o: { owned: ids oldest first, slot(id) → html, stars, free, all, rosette, show: id, still() , turned() }
  function open(el, o) {
    const page = el.querySelector(".stb-page"), mid = el.querySelector(".stb-mid"), pages = Math.max(1, Math.ceil(o.owned.length / PER));
    const at = o.show ? o.owned.indexOf(o.show) : -1;
    let now = at >= 0 ? Math.floor(at / PER) : pages - 1;
    const draw = () => {
      const here = o.owned.slice(now * PER, now * PER + PER), room = !o.all && now === pages - 1 && here.length < PER;
      page.innerHTML = here.map(o.slot).join("") + (room ? gift(o.stars, o.free) : "");
      page.classList.toggle("is-alone", !here.length);
      mid.innerHTML = o.all ? o.rosette : room ? "" : gift(o.stars, o.free);
      el.querySelectorAll(".stb-turn").forEach((b) => { const ok = now + Number(b.dataset.turn) >= 0 && now + Number(b.dataset.turn) < pages; b.classList.toggle("is-off", !ok); b.disabled = !ok; });
    };
    const turn = (dir) => {
      if (!el.isConnected || now + dir < 0 || now + dir >= pages) return;
      now += dir; o.turned?.();
      draw();
      if (!o.still?.()) page.animate?.([{ transform: `perspective(900px) rotateY(${dir * 62}deg)`, transformOrigin: "0 50%", opacity: 0.35 }, { transform: "none", transformOrigin: "0 50%", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.2,.8,.3,1)" });
    };
    el.querySelectorAll(".stb-turn").forEach((b) => b.addEventListener("click", () => turn(Number(b.dataset.turn))));
    // A finger drawn across the page turns it too.
    let from = null; const book = el.querySelector(".stb-book");
    book.addEventListener("pointerdown", (e) => { from = { x: e.clientX, y: e.clientY }; });
    book.addEventListener("pointerup", (e) => { if (!from) return; const dx = e.clientX - from.x, dy = e.clientY - from.y; from = null; if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) { swiped = Date.now(); turn(dx < 0 ? 1 : -1); } });
    let swiped = 0;
    book.addEventListener("click", (e) => { if (Date.now() - swiped < 350) { e.stopPropagation(); e.preventDefault(); } }, { capture: true });
    draw();
    return { turn, get page() { return now; }, pages };
  }
  ns.StickerBook = { markup, open, gift, giftArt, pip, PER };
})(window.MiftahGame || (window.MiftahGame = {}));
