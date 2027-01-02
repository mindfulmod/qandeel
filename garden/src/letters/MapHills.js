// The world map as hills to climb (2027-01-02). AM picked it from four drawn
// ways. The old map was seen from above, unlike the village, and every later
// chapter was the same grey seed. Now the hill behind the village goes on: each
// chapter stands on its own hill, seen from the front, with a small gate like
// the village's, its friends beside it, and the path climbing to the next.
//   finished: gold ring, flowers and the stars it earned;
//   next:     bigger, glowing, in colour;
//   later:    the gate and its friends peek out of a cloud, so there is
//             something to look forward to and nothing that says "no".
//
// The map itself still comes from LettersGame.renderHome: its stops, walking
// pet, toys, welcome and story. This file only draws and places.
(function (ns) {
  const M = ns.LettersMapArt, K = ns.VillageKit, V = ns.VillageArt, A = ns.LettersArt, Game = ns.LettersGame;
  if (!M || !K || !V || !A || !Game) return;
  const { INK, ink, line, light, tuft, bloom, leaf, PINK, LILAC, SUN } = K;
  const AMIRI = "'Amiri Quran', serif";
  const phone = () => window.innerWidth < 600;
  // Five chapters fit on a phone, so a child sees where they were and what is next.
  const low = () => window.innerHeight < 500; // a phone on its side
  const gap = () => (phone() ? 138 : low() ? 170 : 226);
  const nodeSize = () => (phone() ? Math.max(104, Math.min(136, window.innerWidth * 0.29)) : low() ? 128 : 172);
  // From the middle of a stop to the ground its gate stands on.
  const foot = () => nodeSize() * 0.43;

  // ---------- each land's hills: three tones, the lit edge, and a tree ----------
  const LANDS = {
    meadow: [["#8fd460", "#a0dc6c", "#97d866"], "#cdf29b", "apple"],
    orchard: [["#c3dc68", "#d3e57c", "#cbe072"], "#f1f6ac", "apple"],
    lagoon: [["#79cfae", "#8fdcc0", "#84d6b7"], "#c9f6e2", "blossom"],
    night: [["#5a5f9c", "#6a6fae", "#6267a5"], "#a3a8dd", "pine"],
    peaks: [["#dfe7e6", "#f3f3ea", "#e9edea"], "#ffffff", "pine"],
    river: [["#8ed878", "#a3e28c", "#98dd82"], "#d3f6bd", "blossom"],
  };
  const mix = (hex, to, k) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * (1 - k) + parseInt(to.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("");
  const at = (x, y, k, body) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k})">${body}</g>`;
  const pine = `<ellipse cx="4" cy="2" rx="26" ry="5" fill="#2f5c46" opacity=".2"/><rect x="-6" y="-16" width="12" height="18" rx="4" fill="#70501b" ${ink(3)}/>${[[-12, 32, 40], [-38, 26, 38], [-62, 19, 34]].map(([y, w, h]) => `<path d="M0 ${y - h}Q${w * 0.45} ${y - h * 0.4} ${w} ${y}Q0 ${y + 11}${-w} ${y}Q${-w * 0.45} ${y - h * 0.4} 0 ${y - h}Z" fill="#4e9677" ${ink(3)}/>`).join("")}<path d="M-9-76L-2-88M-13-50L-5-58" ${line("#fffdf7", 3)}/>`;
  const tree = (kind, seed) => (kind === "pine" ? pine : ns.DetailKit ? ns.DetailKit.tree({ kind, seed, detail: "full" }) : "");
  const puff = (x, y, k) => at(x, y, k, `<path d="M-40 14Q-50 14-46 2Q-46-10-30-10Q-26-26-8-26Q8-32 18-18Q36-22 40-6Q52-4 48 8Q48 16 38 16H-36Q-40 16-40 14Z" fill="#fffaf0"/>`);
  // A field's small things, by land.
  const meadowBits = (i, x, y) => tuft(x, y, 1) + bloom(x + 15, y - 4, ...[PINK, LILAC, SUN][i % 3], 3.4);
  const starlets = (i, x, y) => `<g fill="#ffe49a"><circle cx="${x}" cy="${y}" r="2.6"/><circle cx="${x + 26}" cy="${y + 11}" r="1.8"/></g>`;
  const snow = (i, x, y) => `<path d="M${x} ${y}q10-7 20 0M${x + 30} ${y + 9}q7-5 14 0" ${line("#c9d6d8", 3)}/>`;

  // Water lies in the valley under the lake's and the river's hills.
  const wet = (b) => b === "lagoon" || b === "river";

  function landscape({ width = 800, height = 4000, pathWidth = 780, stops = [], night = false } = {}) {
    const w = Math.max(1, width), h = Math.max(1, height), lane = Math.min(w, pathWidth), side = (w - lane) / 2, F = foot(), G = gap();
    const tone = (c) => (night ? mix(c, "#34375f", 0.42) : c);
    const X = (share) => side + lane * share;
    const sky = night ? ["#23253f", "#4a4d84"] : ["#62cdf4", "#ccfbef"];
    const top = stops.length ? stops[stops.length - 1].y : 200;
    let out = `<svg class="map-landscape-art" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="mh-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
      <rect width="${w}" height="${(top + F + 60).toFixed(0)}" fill="url(#mh-sky)"/>${puff(X(0.16), top - 60, 0.9)}${puff(X(0.74), top - 96, 0.8)}`;
    const far = stops.length ? LANDS[stops[stops.length - 1].biome] || LANDS.meadow : LANDS.meadow;
    out += `<path d="M-20 ${top + F - 8}Q${w * 0.3} ${top - 34} ${w * 0.56} ${top + 12}T${w + 20} ${top + 6}V${top + F + 90}H-20Z" fill="${tone(mix(far[0][1], "#ffffff", 0.35))}"/>`;
    // From the far hill to the near one: each stands in front of the last.
    for (let i = stops.length - 1; i >= 0; i -= 1) {
      const s = stops[i], [tones, edge, kind] = LANDS[s.biome] || LANDS.meadow, y = s.y + F;
      const d = s.left
        ? `M-20 ${y + 14}Q${X(0.27).toFixed(0)} ${y - 14} ${X(0.54).toFixed(0)} ${y + 14}T${w + 20} ${y + 24}`
        : `M-20 ${y + 24}Q${X(0.2).toFixed(0)} ${y + 34} ${X(0.46).toFixed(0)} ${y + 14}T${w + 20} ${y + 14}`;
      const body = `${d}V${h + 40}H-20Z`, far = X(s.left ? 0.95 : 0.05), farY = y + (s.left ? 24 : 26);
      let hill = "";
      // A tree on the far side, behind the crest; more of them on a wide screen.
      hill += at(far, farY, 0.56 + (i * 37 % 3) * 0.05, tree(kind, 3 + i * 7));
      for (let x = side - 70, n = 0; x > 10; x -= 150, n += 1) hill += at(x - (i * 53 + n * 31) % 50, y + 18, 0.74, tree(kind, 5 + i + n)) + at(w - x + (i * 41 + n * 29) % 50, y + 26, 0.7, tree(kind, 9 + i + n));
      hill += `<path d="${body}" fill="${tone(tones[i % 3])}"/><path d="${d}" fill="none" stroke="${tone(edge)}" stroke-width="5" stroke-linecap="round"/>`;
      // Water across this hill's own valley, where the next hill begins.
      const below = stops[i - 1];
      if (below && wet(s.biome)) {
        const wy = s.y + F + G * 0.42, b = `M-20 ${wy}Q${w * 0.25} ${wy - 9} ${w * 0.5} ${wy}T${w + 20} ${wy}V${wy + 20}Q${w * 0.75} ${wy + 29} ${w * 0.5} ${wy + 20}T-20 ${wy + 20}Z`;
        hill += `<path d="${b}" fill="${tone("#ccfbef")}" transform="translate(0 -3)"/><path d="${b}" fill="${tone("#62cdf4")}"/><path d="M${X(0.1)} ${wy + 9}q9-6 18 0t18 0M${X(0.8)} ${wy + 12}q9-6 18 0t18 0" ${line("#ccfbef", 3)}/>`;
      }
      const bits = s.biome === "night" ? starlets : s.biome === "peaks" ? snow : meadowBits;
      hill += bits(i, X(s.left ? 0.6 : 0.3), y + 58) + bits(i + 1, X(s.left ? 0.04 : 0.9), y + 66);
      out += `<g class="mh-hill" data-land="${s.biome}">${hill}</g>`;
    }
    return `${out}</svg>`;
  }
  // Bridges only where there is water to cross.
  const brooks = ({ stops = [] } = {}) => stops.flatMap((s, i) => (i && wet(s.biome) ? [{ after: i - 1, y: s.y + gap() * 0.42 + 8, y2: s.y + gap() * 0.42 + 8, x0: 0, x1: -999 }] : []));

  // ---------- a chapter's gate ----------
  const STAR = "M0-11L3.2-3.9L11-3.3L5.1 1.8L6.9 9.5L0 5.4L-6.9 9.5L-5.1 1.8L-11-3.3L-3.2-3.9Z";
  const post = (x) => `<rect x="${x - 7}" y="-62" width="14" height="62" rx="4" fill="#c69434" ${ink(3)}/><path d="M${x - 3}-54V-14" ${line("#ffe49a")}/><rect x="${x - 11}" y="-9" width="22" height="11" rx="4" fill="#e5dcc8" ${ink(2.4)}/>`;
  const garland = [[-44, -70, -70], [-34, -92, -40], [-16, -103, -15], [16, -103, 15], [34, -92, 40], [44, -70, 70]];
  const wisp = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-66 16Q-84 14-78-4Q-72-18-54-13Q-46-34-22-28Q-6-42 14-29Q36-37 46-17Q66-22 74-6Q82 12 66 16Z" fill="#fffdf7" opacity=".95"/><path d="M-60 12Q0 20 62 12Q60 16 56 16H-56Q-60 16-60 12Z" fill="#ccfbef"/></g>`;
  const cloud = `<g class="mh-mist">${wisp(-50, 4, 0.62)}${wisp(52, 7, 0.58)}${wisp(2, 9, 0.5)}</g>`;
  const oldStop = A.mapStop;
  function mapStop(o) {
    const { hue, label, status, latin = false, partway = 0 } = o, done = status === "done", later = status === "locked", now = !done && !later;
    const stars = done ? Math.max(1, Math.min(3, o.stars || 0)) : 0;
    const ring = done ? "#f3c955" : later ? `hsl(${hue} 40% 78%)` : `hsl(${hue} 68% 58%)`;
    const text = String(label), bare = text.replace(/[ً-ْٰٓ-ٟؐ-ؚۖ-ۭ]/g, "");
    const size = latin ? 15 : bare.length >= 3 ? 18 : bare.length === 2 ? 22 : 27;
    const shift = A.inkShift?.(text, size, latin) || { dx: 0, dy: 0 };
    // The reading chapters' picture (a book) is the old stop's own drawing.
    const face = text.startsWith("art:")
      ? `<g transform="translate(0 -52) scale(.52)">${(oldStop({ ...o, status: "current" }).split(/map-stop-inset-shade"[^>]*\/>/)[1] || "").split('<g class="map-star-plaque"')[0].replace(/<g class="map-stop-partway">[\s\S]*?<\/g>/, "")}</g>`
      : `<text data-fit-box="0,-52,35,32,${size}" x="${shift.dx.toFixed(1)}" y="${(shift.dy - 52).toFixed(1)}" text-anchor="middle" font-family="${latin ? "ui-rounded, system-ui, sans-serif" : AMIRI}" font-size="${size}" fill="${INK}" ${latin ? 'font-weight="800"' : 'direction="rtl"'}>${text}</text>`;
    // A chapter left half-way: gold fills the ring as far as the child got.
    const dash = `pathLength="100" stroke-dasharray="${Math.round(Math.max(0.12, partway) * 100)} 100" transform="rotate(-90 0 -52)"`;
    const part = now && partway > 0 && partway < 1 ? `<g class="map-stop-partway"><circle cy="-52" r="29" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" ${dash}/><circle cy="-52" r="29" fill="none" stroke="#f3c955" stroke-width="6" stroke-linecap="round" ${dash}/></g>` : "";
    return `<svg viewBox="-60 -112 120 120" class="map-stop-art mh-gate is-${status}" overflow="visible" aria-hidden="true">
      <g transform="scale(${now ? 1.14 : later ? 0.86 : 1})">${V.shadow(2, 2, 54, 7)}
      ${now ? `<g class="mh-glow"><circle cy="-52" r="80" fill="#ffe49a" opacity=".55"/><circle cy="-52" r="64" fill="#fffdf7" opacity=".5"/></g>` : ""}
      ${post(-38)}${post(38)}<path d="M-46-58Q-46-106 0-106Q46-106 46-58H32Q32-92 0-92Q-32-92-32-58Z" fill="#c69434" ${ink(3)}/><path d="M-39-62Q-37-97 0-99" ${line("#ffe49a", 2.4)}/>
      ${garland.map(([x, y, r], i) => leaf(x, y, r, 0.8, i % 2 ? "#7fce54" : "#b7e779")).join("")}${later ? "" : `${bloom(-27, -97, ...PINK, 3)}${bloom(0, -106, ...SUN, 3)}${bloom(27, -97, ...PINK, 3)}`}
      <circle cy="-49" r="29" fill="#70501b" ${ink(3)}/><circle cy="-52" r="29" fill="${ring}" ${ink(3)}/>${light("M-23-59Q-20-70-10-74", 3)}<circle cy="-52" r="20.5" fill="#fffdf7" ${ink(2.4)}/>${part}${face}
      ${Array.from({ length: stars }, (_, i) => `<path class="map-star-on" transform="translate(${(i - (stars - 1) / 2) * 18} ${stars === 3 && i === 1 ? -18 : -13}) scale(.9)" d="${STAR}" fill="#f3c955" ${ink(2.4)}/>`).join("")}</g>
    </svg>`;
  }

  // ---------- who stands beside each gate ----------
  // A letter chapter has two of its own letters' things; the others, two
  // animals of their land.
  const GUESTS = { "join-1": ["duck", "crocodile"], "join-2": ["bird", "turtle"], muqattaat: ["dove", "butterfly"], fatha: ["bird", "sheep"], "kasra-damma": ["rabbit", "bee"], tanween: ["giraffe", "butterfly"], standing: ["horse", "turtle"], "long-sounds": ["duck", "frog"], leen: ["turtle", "fish"], sukoon: ["fox", "cat"], shaddah: ["gazelle", "sheep"], "shaddah-mix": ["camel", "bear"], "words-2": ["crocodile", "dove"], decode: ["elephant", "duck"], "decode-4": ["giraffe", "bird"] };
  const BIG = new Set(["elephant", "giraffe", "camel", "horse", "gazelle", "bear"]), SMALL = new Set(["bee", "butterfly", "bird", "dove", "frog", "duck", "fish"]);
  function guests(world) {
    const Anim = ns.GardenAnimals, T = ns.ThingToLetter, F = ns.LetterFriends?.FRIENDS || {};
    const named = (id) => (Anim?.has?.(id) ? { id, svg: (s) => Anim.art(id, { size: s }) } : null);
    if (world.kind === "letters" && T) {
      const own = (world.meet || []).map((m) => m.display).filter((c) => T.has(c)).map((c) => ({ id: F[c]?.id, svg: (s) => T.art(c, s) }));
      return [...own.filter((g) => Anim?.has?.(g.id)), ...own.filter((g) => !Anim?.has?.(g.id))].slice(0, 2);
    }
    return (GUESTS[world.id] || ["bird", "rabbit"]).map(named).filter(Boolean);
  }

  function dress(game, el) {
    const path = el.querySelector?.(".map-path");
    if (!path?.querySelectorAll || typeof path.insertAdjacentHTML !== "function") return;
    const worlds = game.worlds.worlds, F = foot();
    el.classList.add("is-hills");
    el.style.setProperty("--mh-node", `${nodeSize().toFixed(1)}px`);
    el.style.setProperty("--mh-foot", `${F.toFixed(1)}px`);
    const k = nodeSize() / 114;
    worlds.forEach((world, i) => {
      const node = path.querySelector(`.map-node[data-node-world="${world.id}"]`);
      if (!node) return;
      const status = game.statusOf(world), left = i % 2 === 0, later = status === "locked";
      const keep = node.querySelector(".map-journey-memento, .map-picnic-memento"), call = [...path.querySelectorAll(".map-visitor")].find((v) => Math.abs(parseFloat(v.style.top) - parseFloat(node.style.top)) < 20);
      // A keepsake stands on the inner side, and a visiting letter friend on the outer.
      if (keep) keep.classList.add(left ? "is-right" : "is-left");
      if (call) { call.style.left = `calc(${node.style.left} ${left ? "-" : "+"} ${(76 * k).toFixed(0)}px)`; call.style.top = node.style.top; }
      const all = guests(world), pair = [call ? null : all[0], keep ? null : all[1]];
      const art = pair.map((g, n) => {
        if (!g) return "";
        const s = (BIG.has(g.id) ? 62 : SMALL.has(g.id) ? 44 : 52) * k * (later ? 0.86 : 1), out = n ? 1 : -1, x = (left ? out : -out) * (n ? 78 : 74) * k;
        // Everyone looks toward the gate.
        return `<g transform="translate(${x.toFixed(0)} ${(n ? 6 : 8)}) scale(${x > 0 ? -1 : 1} 1)">${g.svg(Math.round(s)).replace("<svg ", `<svg x="${(-s / 2).toFixed(1)}" y="${(-s * 0.95).toFixed(1)}" `)}</g>`;
      }).join("");
      const box = (cls, body) => `<span class="${cls}" style="left:${node.style.left};top:${node.style.top}" aria-hidden="true"><svg viewBox="-20 -20 40 40" width="40" height="40" overflow="visible">${body}</svg></span>`;
      node.insertAdjacentHTML("beforebegin", box("mh-friends", art));
      if (later) node.insertAdjacentHTML("afterend", box("mh-cloud", `<g transform="scale(${k.toFixed(2)})">${cloud}</g>`));
    });
    path.querySelectorAll(".map-gate-at").forEach((g) => { const t = g.getAttribute("transform"); if (t && !/scale/.test(t)) g.setAttribute("transform", `${t} scale(.72)`); });
    // Far hills fade into the sky, so the buttons at the top stay clear.
    if (!el.querySelector(".mh-sky")) el.querySelector(".map-scroll")?.insertAdjacentHTML("afterend", `<div class="mh-sky" aria-hidden="true"><svg viewBox="0 0 390 110" preserveAspectRatio="xMidYMin slice">${puff(150, 52, 0.62)}${puff(236, 30, 0.5)}</svg></div>`);
  }
  const renderHome = Game.prototype.renderHome;
  Game.prototype.renderHome = function (...args) {
    const out = renderHome.apply(this, args);
    const el = this.root?.querySelector?.(".lg-home.lg-screen, .lg-screen.lg-home");
    if (el) { dress(this, el); A.fitInk?.(el); }
    return out;
  };

  // ---------- the whole world on one page ----------
  // The same hills, one for each land, from the first at the bottom to the far
  // mountains and rivers. A land still to come shows its colour through clouds.
  const MARK = { meadow: () => shrubby, orchard: () => at(0, 0, 0.5, tree("apple", 5)), lagoon: () => `<ellipse rx="30" ry="9" fill="#62cdf4" stroke="#ccfbef" stroke-width="3"/>${at(2, -2, 0.42, ns.DetailKit?.boat?.() || "")}`, night: () => `<path d="M6-40A16 16 0 1 0 14-14A12 12 0 1 1 6-40Z" fill="#ffe49a" ${ink(2.4)}/>`, peaks: () => at(0, 0, 0.5, pine) + at(24, 4, 0.38, pine), river: () => `<path d="M-34-6q12-9 24 0t24 0t24 0M-26 6q12-9 24 0t24 0" ${line("#62cdf4", 6)}/>` };
  const shrubby = `${bloom(-14, -12, ...PINK, 7)}${bloom(8, -18, ...SUN, 8)}${bloom(24, -6, ...LILAC, 6)}${tuft(-2, 2, 1.4)}`;
  const oldOverview = Game.prototype.openWorldOverview;
  Game.prototype.openWorldOverview = function (el, ...rest) {
    oldOverview.call(this, el, ...rest);
    const svg = el.querySelector?.(".world-overview .wo-map");
    if (!svg?.querySelectorAll) return;
    const lands = [...svg.querySelectorAll(".wo-land")], H = 110, W = 300, worlds = this.worlds.worlds, runs = [];
    worlds.forEach((w, i) => { const last = runs[runs.length - 1]; if (last && last.biome === w.biome) last.idx.push(i); else runs.push({ biome: w.biome, idx: [i] }); });
    if (lands.length !== runs.length) return;
    const total = runs.length * H + 46, here = Number(el.querySelector(".map-here")?.dataset.stop);
    svg.setAttribute("viewBox", `0 0 ${W} ${total}`);
    const keep = lands.map((g) => g.cloneNode(false));
    svg.innerHTML = `<defs><clipPath id="wo-clip"><rect width="${W}" height="${total}" rx="18"/></clipPath><linearGradient id="wo-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62cdf4"/><stop offset="1" stop-color="#ccfbef"/></linearGradient></defs><g clip-path="url(#wo-clip)"><rect width="${W}" height="90" fill="url(#wo-sky)"/>${puff(70, 24, 0.5)}${puff(226, 18, 0.42)}</g>`;
    const world = svg.lastElementChild;
    for (let k = runs.length - 1; k >= 0; k -= 1) {
      const run = runs[k], g = keep[k], y = total - (k + 1) * H, [tones, edge] = LANDS[run.biome] || LANDS.meadow, misty = g.classList.contains("is-misty"), lean = k % 2 ? 1 : -1;
      const d = `M-10 ${y + 10 * lean}Q80 ${y - 20} 160 ${y - 2}T310 ${y - 10 * lean}`, spots = run.idx.map((i, j) => [i, run.idx.length > 1 ? 44 + j * (212 / (run.idx.length - 1)) : 150, y + 66 - (j % 2) * 20]);
      g.innerHTML = `<path d="${d}V${total + 10}H-10Z" fill="${tones[1]}"/><path d="${d}" fill="none" stroke="${edge}" stroke-width="4"/>${at(k ? (k % 2 ? 46 : 246) : 150, y + (k ? 14 : 24), 1, MARK[run.biome]?.() || "")}
        <path d="M${spots.map(([, x, sy]) => `${x} ${sy}`).join("L")}" fill="none" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        ${spots.map(([i, x, sy]) => { const st = this.statusOf(worlds[i]); return `<circle class="wo-dot" cx="${x}" cy="${sy}" r="${st === "current" ? 12 : 9}" fill="${st === "done" ? "#f3c955" : st === "current" ? "#ee806f" : "#fffaf0"}" ${ink(2.4)}/>${i === here ? at(x, sy - 8, 1, A.pet({ ...(this.pet || {}), size: 46, mood: "delighted", stage: 1 }).replace("<svg ", '<svg x="-23" y="-46" ')) : ""}`; }).join("")}
        ${misty ? `${at(78, y + 62, 1.25, puffy)}${at(206, y + 54, 1.35, puffy)}` : ""}`;
      world.append(g);
    }
    // The first page's own listeners went with its drawings: give them back.
    const dialog = svg.closest(".world-overview"), scroll = rest[0], yOf = rest[1];
    keep.forEach((g, k) => {
      if (g.classList.contains("is-misty")) return;
      const go = () => {
        const target = runs[k].idx.find((i) => this.statusOf(worlds[i]) === "current") ?? runs[k].idx[0];
        dialog.close?.(); dialog.remove();
        this.sound.play("glow");
        scroll.scrollTo?.({ top: Math.max(0, yOf(target) - scroll.clientHeight * 0.55), behavior: this.prefersReducedMotion() ? "auto" : "smooth" });
      };
      g.addEventListener("click", go);
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
  };
  const puffy = `<path d="M-66 16Q-84 14-78-4Q-72-18-54-13Q-46-34-22-28Q-6-42 14-29Q36-37 46-17Q66-22 74-6Q82 12 66 16Z" fill="#fffdf7" opacity=".93"/>`;

  A.mapStop = mapStop;
  Object.assign(M, { landscape, brooks });
  // The pet waits on the path, just in front of the gate.
  ns.MapHills = { beside: 7, gap, foot, guests, mapStop, landscape, LANDS };
})(window.MiftahGame || (window.MiftahGame = {}));
