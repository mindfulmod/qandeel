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

  function mount(screen) {
    const bar = screen?.querySelector?.(":scope > .lg-topbar");
    if (!bar || !/\blg-(play|meet)\b/.test(screen.className) || typeof MutationObserver === "undefined") return null;
    const row = document.createElement("div");
    row.className = "sb-stars"; row.setAttribute("aria-hidden", "true"); row.hidden = true;
    bar.insertBefore(row, bar.lastElementChild);
    let shown = "", states = [];
    const sync = () => {
      const source = [...screen.querySelectorAll(SOURCES)].find(el => el.querySelector(":scope > i"));
      const next = source ? read(source) : [], key = next.join();
      // One mark is not progress; it is a stray dot.
      row.hidden = next.length < 2;
      if (key === shown) return;
      const same = next.length === states.length;
      row.innerHTML = next.map(star).join("");
      if (same) next.forEach((state, i) => { if (state === "won" && states[i] !== "won") row.children[i].classList.add("is-new"); });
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
