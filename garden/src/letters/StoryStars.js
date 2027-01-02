// Storybook progress (2026-12-31): one row of stars at the top of every lesson
// and game. Each game still owns its own progress element (and its accessible
// value); this reads that element and shows it the same way in the same place.
(function (ns) {
  const SOURCES = ".play-dots,.meet-dots,.bk-progress,.pz-progress,.tb-progress,.ff-progress,.wg-progress,.dot-progress,.dot-discoveries,.path-progress,.delivery-progress,.sand-progress,.lb-progress";
  const STAR = "M20 3L25.2 14.2L37.4 15.7L28.4 24.1L30.8 36.2L20 30.2L9.2 36.2L11.6 24.1L2.6 15.7L14.8 14.2Z";
  const star = state => `<svg viewBox="0 0 40 40" class="is-${state}"><path d="${STAR}"/></svg>`;

  // "next" is the star being worked for now; the path games fill it on arrival.
  function read(source) {
    const marks = [...source.querySelectorAll(":scope > i")];
    const has = (el, name) => el.classList.contains(name);
    const filledOn = source.matches(".dot-progress,.dot-discoveries");
    const path = source.matches(".path-progress");
    const lit = marks.filter(el => has(el, "is-on")).length;
    return marks.map((el, i) => {
      if (path) return i < lit - 1 ? "won" : i === lit - 1 ? "next" : "open";
      if (has(el, "is-done") || has(el, "is-met") || has(el, "is-found") || (filledOn && has(el, "is-on"))) return "won";
      return has(el, "is-on") ? "next" : "open";
    });
  }

  // The star a child just earned travels from their finger to its place in the
  // row, so the reward is visibly theirs. Returns false where nothing can move.
  function fly(screen, from, target, land) {
    const still = screen.closest?.(".lg-reduce-motion") || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (still || !from || !target?.animate) return false;
    const to = target.getBoundingClientRect(), x = to.left + to.width / 2, y = to.top + to.height / 2;
    const el = document.createElement("div");
    el.className = "sb-flight"; el.setAttribute("aria-hidden", "true"); el.innerHTML = star("won");
    screen.appendChild(el);
    const at = (px, py, scale) => `translate(${px}px, ${py}px) scale(${scale})`;
    const done = () => { el.remove(); land(); };
    const run = el.animate([{ transform: at(from.x, from.y, 0.5), opacity: 0 }, { transform: at(from.x, from.y, 1), opacity: 1, offset: 0.22 },
      { transform: at(x, y, to.width / 44), opacity: 1 }], { duration: 620, easing: "cubic-bezier(.45,0,.3,1)", fill: "both" });
    run.onfinish = done; run.oncancel = done;
    return true;
  }

  // Painting the same page again (a new colour, another shelf) is not a page
  // turn, so nothing arrives anew. Clouds carry on from where they were.
  let lastPage = "";
  function page(screen) {
    const root = screen?.parentElement, kind = screen?.className;
    if (!root?.style?.setProperty || typeof kind !== "string") return;
    if (kind === lastPage && !/lg-(play|meet|stars|party)$/.test(kind)) screen.dataset.same = "true";
    lastPage = kind;
    root.style.setProperty("--sb-cloud", `${-(performance.now() / 1000 % 48).toFixed(1)}s`);
  }

  // A game that swaps its tray for a button gets shorter, so everything above
  // used to drop at once. The parts that stay now slide to their new height.
  function settle(screen) {
    const stage = screen.querySelector?.(".practice-stage"), still = () => screen.closest?.(".lg-reduce-motion") || globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!stage || typeof MutationObserver === "undefined") return;
    let before = new Map(), size = "", queued = false;
    const read = () => {
      const now = new Map(), game = [...stage.children].find((c) => c.offsetHeight);
      for (const part of game?.children || []) {
        const name = String(part.className?.baseVal ?? part.className).split(" ")[0];
        if (name && part.offsetHeight && !now.has(name)) now.set(name, { part, top: part.offsetTop + (part.offsetParent === game ? game.offsetTop : 0) });
      }
      return now;
    };
    const check = () => {
      queued = false;
      if (!screen.isConnected) return watch.disconnect();
      const now = read(), room = `${stage.clientWidth}x${stage.clientHeight}`;
      if (room === size && !still()) for (const [name, { part, top }] of now) {
        const by = (before.get(name)?.top ?? top) - top;
        if (Math.abs(by) > 20 && Math.abs(by) < 120) part.animate?.([{ translate: `0 ${by}px` }, { translate: "0 0" }], { duration: 320, easing: "ease-out" });
      }
      before = now; size = room;
    };
    const watch = new MutationObserver(() => { if (!queued) { queued = true; queueMicrotask(check); } });
    watch.observe(stage, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
  }

  function mount(screen) {
    page(screen);
    if (/\blg-play\b/.test(screen?.className)) settle(screen);
    const bar = screen?.querySelector?.(":scope > .lg-topbar");
    if (!bar || !/\blg-(play|meet)\b/.test(screen.className) || typeof MutationObserver === "undefined") return null;
    const row = document.createElement("div");
    row.className = "sb-stars"; row.setAttribute("aria-hidden", "true"); row.hidden = true;
    bar.insertBefore(row, bar.lastElementChild);
    let shown = "", states = [], touch = null;
    screen.addEventListener?.("pointerup", event => { touch = { x: event.clientX, y: event.clientY, at: Date.now() }; }, true);
    const sync = () => {
      const source = [...screen.querySelectorAll(SOURCES)].find(el => el.querySelector(":scope > i"));
      const next = source ? read(source) : [], key = next.join();
      // One mark is not progress; it is a stray dot.
      row.hidden = next.length < 2;
      if (key === shown) return;
      const same = next.length === states.length;
      row.innerHTML = next.map(star).join("");
      if (same) next.forEach((state, i) => { 
        if (state !== "won" || states[i] === "won") return;
        const el = row.children[i], from = touch && Date.now() - touch.at < 5000 ? touch : null;
        const land = () => { el.classList.remove("is-landing"); el.classList.add("is-new"); };
        if (fly(screen, from, el, land)) el.classList.add("is-landing"); else land();
      });
      row.style.setProperty("--n", next.length);
      shown = key; states = next;
    };
    let queued = false;
    const observer = new MutationObserver(records => {
      if (queued || records.every(record => row.contains(record.target))) return;
      queued = true;
      queueMicrotask(() => { queued = false; if (screen.isConnected) sync(); else observer.disconnect(); });
    });
    observer.observe(screen, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
    sync();
    return { sync };
  }

  ns.StoryStars = { mount, read, SOURCES };
})(window.MiftahGame || (window.MiftahGame = {}));
