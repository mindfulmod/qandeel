// The journey map's ground and structures (2026-12-31), to match the village.
// LettersMapArt.js keeps the river, brooks, toys and geometry. This file
// replaces what lies under and beside them: each land is one clear colour
// that begins at its brook, with lit hill edges and its own trees, rocks and
// plants, so a child sees at once that the path enters a new place.
(function (ns) {
  const M = ns.LettersMapArt, K = ns.VillageKit;
  if (!M || !K) return;
  const { INK, ink, line, shade, light, many, tuft, bloom, leaf, foliage, shrub, PINK, LILAC, SUN, CREAM } = K;
  const at = (x, y, k, art) => `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${k})">${art}</g>`;
  const ground = (rx, o = 0.2) => `<ellipse cx="3" cy="2" rx="${rx}" ry="${(rx * 0.2).toFixed(1)}" fill="#2f5c46" opacity="${o}"/>`;

  // [colour, strength] laid over the meadow green.
  const LAND = { meadow: null, orchard: ["#ffe49a", 0.42], lagoon: ["#62cdf4", 0.34], night: ["#4a4d84", 0.55], peaks: ["#fffaf0", 0.52], river: ["#b7e779", 0.6] };
  const tree = (clumps, extra = "") => `${ground(20)}<path d="M-5 2Q-3-12-4-26H4Q3-12 6 2Q0 5-5 2Z" fill="#c69434" ${ink(3)}/>${foliage(clumps)}${extra}`;
  const round = [[-13, -34, 12], [13, -34, 12], [0, -48, 14], [0, -30, 11]];
  const apple = (x, y) => `<circle cx="${x}" cy="${y}" r="3.5" fill="#ee806f" ${ink(1.6)}/>`;
  const pine = `${ground(15)}<rect x="-4" y="-8" width="8" height="12" rx="3" fill="#70501b" ${ink(2.4)}/>${many([[-6, 17], [-19, 14], [-32, 10]], ([y, w]) => `<path d="M0 ${y - 19}Q${w * 0.5} ${y - 8} ${w} ${y}Q0 ${y + 6}${-w} ${y}Q${-w * 0.5} ${y - 8} 0 ${y - 19}Z" fill="#4e9677" ${ink(2.4)}/><path d="M${-w * 0.45} ${y - 4}Q${-w * 0.2} ${y - 11} -2 ${y - 13}" ${line("#7fce54")}/>`)}`;
  const rock = `${ground(22)}<path d="M-21 3Q-24-12-10-17Q0-26 11-18Q24-13 21 3Q0 7-21 3Z" fill="#c9bda4" ${ink(3)}/>${shade("M6-20Q22-14 19 3Q12 5 6 5Q14-8 6-20Z", 0.5, "#a89478")}<path d="M-13-6Q-11-13-4-15" ${line("#fffdf7", 3)}/>${tuft(-19, 5, 0.6)}`;
  const toadstool = (c) => `${ground(12)}<path d="M-5 2Q-3-8-4-14H4Q3-8 5 2Z" fill="#fffaf0" ${ink(2.4)}/><path d="M-15-12Q-13-29 0-29Q13-29 15-12Q0-7-15-12Z" fill="${c}" ${ink(2.4)}/><circle cx="-5" cy="-20" r="2.4" fill="#fffaf0"/><circle cx="5" cy="-17" r="2" fill="#fffaf0"/>`;
  const reedy = `<ellipse rx="26" ry="9" fill="#96ecff" stroke="#ccfbef" stroke-width="3"/>${many([[-14, -30], [-5, -38], [5, -28]], ([x, y]) => `<path d="M${x} 0V${y}" ${line("#4e9677", 3)}/><rect x="${x - 4}" y="${y - 6}" width="8" height="17" rx="4" fill="#a89478" ${ink(2.4)}/>`)}<path d="M6 2Q8-5 16-4Q24-3 22 3Q14 6 6 2Z" fill="#7fce54" ${ink(1.6)}/>${bloom(16, -4, ...PINK, 2.4)}`;
  const crate = `${ground(18)}${apple(-8, -17)}${apple(0, -19)}${apple(8, -17)}<rect x="-15" y="-15" width="30" height="17" rx="4" fill="#c69434" ${ink(3)}/><path d="M-11-7H11" ${line("#70501b", 1.6)}/><path d="M-10-11.500H2" ${line("#ffe49a", 1.6)}/>`.replace("11.500", "11.5");
  const cosy = `<circle cx="0" cy="-20" r="24" fill="#ffe49a" opacity=".25"/><path d="M-9 2V-34Q-9-42 0-42H8" fill="none" ${ink(7)}/><path d="M-9 2V-34Q-9-42 0-42H8" ${line("#c69434", 3)}/><rect x="2" y="-36" width="13" height="16" rx="4" fill="#ffe49a" ${ink(2.4)}/><path d="M1-37H16L13-42H4Z" fill="#70501b" ${ink(1.6)}/>`;
  const flowers = (a, b) => `${tuft(-10, 2, 0.9)}${bloom(4, -5, ...a, 3)}${bloom(16, 1, ...b, 3)}`;
  const PLANTS = {
    meadow: [() => tree(round), () => shrub(0, 0, 1.15, PINK), () => flowers(PINK, SUN), () => shrub(0, 0, 0.95, LILAC), () => flowers(LILAC, PINK)],
    orchard: [() => tree(round, apple(-12, -34) + apple(8, -44) + apple(12, -28)), () => crate, () => tree(round, apple(-6, -46) + apple(12, -36)), () => flowers(SUN, PINK)],
    lagoon: [() => reedy, () => shrub(0, 0, 1.1, PINK), () => rock, () => reedy, () => flowers(LILAC, CREAM)],
    night: [() => cosy, () => tree(round), () => toadstool("#b49fcf"), () => shrub(0, 0, 1.1, LILAC), () => toadstool("#62cdf4")],
    peaks: [() => pine, () => rock, () => pine, () => rock, () => pine],
    river: [() => reedy, () => tree(round, bloom(-10, -36, ...PINK, 2.4) + bloom(8, -46, ...PINK, 2.4) + bloom(12, -30, ...PINK, 2.4)), () => rock, () => shrub(0, 0, 1.05, SUN)],
  };

  function land({ width, height, pathWidth, stops, night }) {
    const w = Math.max(1, width), h = Math.max(1, height), lane = Math.min(w, pathWidth), side = Math.max(0, (w - lane) / 2);
    const s = stops.slice().sort((a, b) => a.y - b.y), gap = s.length > 1 ? s[1].y - s[0].y : 220;
    const edge = (y, k) => `M-20 ${y.toFixed(0)}Q${(w * 0.26).toFixed(0)} ${(y - 24 * k).toFixed(0)} ${(w * 0.55).toFixed(0)} ${y.toFixed(0)}T${w + 20} ${(y - 4).toFixed(0)}`;
    const mass = (y, k, c, o = 1) => `<path d="${edge(y, k)}V${h + 20}H-20Z" fill="${c}" opacity="${o}"/>`;
    const lit = (y, k, o = 0.75) => `<path d="${edge(y, k)}" fill="none" stroke="#b7e779" stroke-width="4" opacity="${night ? 0.25 : o}"/>`;
    let out = `<path class="map-ground-plane" d="M0 0H${w}V${h}H0Z" fill="${night ? "#4e9677" : "#7fce54"}"/>`;
    const wash = (biome) => { const t = LAND[biome]; return t ? `<path d="M0 0H${w}V${h}H0Z" fill="${t[0]}" opacity="${night ? t[1] * 0.4 : t[1]}"/>` : ""; };
    out += wash(s[0]?.biome);
    s.forEach((stop, i) => {
      const y = stop.y - gap / 2, prev = s[i - 1], k = i % 2 ? 1 : -1, t = LAND[stop.biome];
      if (prev && prev.biome !== stop.biome) out += `<g class="map-land-band" data-land="${stop.biome}">${mass(y, k, night ? "#4e9677" : "#7fce54")}${t ? mass(y, k, t[0], night ? t[1] * 0.4 : t[1]) : ""}${lit(y, k, 0.9)}</g>`;
      // One quiet hill per stop, inside its own land.
      const y2 = stop.y + gap * 0.1, y3 = stop.y + gap * 0.5;
      out += `<path d="${edge(y2, -k)}V${y3.toFixed(0)}Q${(w * 0.5).toFixed(0)} ${(y3 - 20).toFixed(0)} -20 ${y3.toFixed(0)}Z" fill="#b7e779" opacity="${stop.biome === "night" || night ? 0.12 : 0.3}"/>`;
    });
    if (night) out += `<path d="M0 0H${w}V${h}H0Z" fill="#34375f" opacity=".3"/>`;
    // Plants keep to the edge of the page, clear of the path, stops and toys.
    s.forEach((stop, i) => {
      const set = PLANTS[stop.biome] || PLANTS.meadow;
      const near = side + lane * (stop.left ? 0.035 : 0.06), k = 0.86 + ((i * 37) % 5) * 0.05;
      out += at(near, stop.y - gap * 0.3, k, set[(i * 2) % set.length]());
      out += at(side + lane * (stop.left ? 0.05 : 0.04), stop.y + gap * 0.22, k * 0.92, set[(i * 2 + 1) % set.length]());
      // A wide screen has open country beside the path: plant that too.
      for (let x = side - 90, n = 0; x > 20; x -= 130, n += 1) out += at(x - ((i * 53 + n * 31) % 60), stop.y + (((i * 71 + n * 97) % 100) / 100 - 0.5) * gap * 0.7, 1.05 + ((i + n) % 3) * 0.12, set[(i + n + 2) % set.length]());
    });
    s.filter((_, i) => i % 3 === 1).forEach((stop, i) => {
      const x = side + lane * 0.16, y = stop.y - gap * 0.42;
      if (night || stop.biome === "night") { out += `<g class="vg-amb vg-firefly" style="--d:${(i % 3) * 1.1}s" pointer-events="none" transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle r="9" fill="#ffe49a" opacity=".25"/><circle r="3" fill="#ffe49a"/></g>`; return; }
      const [c, d] = [["#ffa798", "#ee806f"], ["#62cdf4", "#3a8fc4"], ["#ffe49a", "#c69434"]][i % 3];
      out += `<g pointer-events="none" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(1.5)"><g class="vg-amb vg-butterfly" style="--d:${(i % 3) * 0.9}s"><path d="M0 0Q-8-10-11-3Q-11 4 0 1ZM0 0Q8-10 11-3Q11 4 0 1Z" fill="${c}" ${ink(1.6)}/><path d="M0 1Q-6 7-4 9Q0 8 0 2ZM0 1Q6 7 4 9Q0 8 0 2Z" fill="${d}" ${ink(1.6)}/><path d="M0-3V6" ${line(INK)}/></g></g>`;
    });
    return out;
  }
  const oldLandscape = M.landscape;
  function landscape(o = {}) {
    const args = { width: 800, height: 4000, pathWidth: 780, stops: [], night: false, ...o }, svg = oldLandscape(args);
    const a = svg.indexOf('<path class="map-ground-plane"'), brook = svg.indexOf('<g class="map-brook">'), shore = svg.search(/<path d="[^"]*" fill="#4e9677" opacity="\.22"\/>/);
    const b = brook > 0 ? brook : shore;
    return a > 0 && b > a ? svg.slice(0, a) + land(args) + svg.slice(b) : svg;
  }

  // A humped wooden bridge: thick boards, rope rails and round posts.
  function bridge() {
    return `<ellipse cx="2" cy="20" rx="46" ry="9" fill="#2f5c46" opacity=".25"/>
      <rect x="-40" y="-18" width="80" height="36" rx="8" fill="#70501b" ${ink(3)}/>
      ${many([-33, -22, -11, 0, 11, 22, 33], (x, i) => `<rect x="${x - 5}" y="-16" width="10" height="32" rx="3" fill="#c69434" ${ink(1.6)}/><path d="M${x - 2} -11V${i % 2 ? 2 : 8}" ${line("#ffe49a", 1.6)}/>`)}
      ${many([-19, 19], (y) => `<path d="M-40 ${y}Q-20 ${y + 7} 0 ${y}Q20 ${y + 7} 40 ${y}" fill="none" ${ink(7)}/><path d="M-40 ${y}Q-20 ${y + 7} 0 ${y}Q20 ${y + 7} 40 ${y}" ${line("#e5dcc8", 3)}/>${many([-40, 0, 40], (x) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#c69434" ${ink(3)}/><circle cx="${x - 1.5}" cy="${y - 1.5}" r="2" fill="#ffe49a"/>`)}`)}`;
  }
  // The same wood as the village: warm honey boards, not grey ones.
  const honey = (s) => s.replace(/fill="#a89478"/g, 'fill="#c69434"').replace(/stroke="#c9bda4"/g, 'stroke="#ffe49a"');
  const oldGate = M.gate, oldWheel = M.waterwheel;
  const gate = (...a) => honey(oldGate(...a));
  const waterwheel = () => oldWheel().replace(/fill="#a89478"/g, 'fill="#c69434"').replace('r="40" fill="#c9bda4"', 'r="40" fill="#c69434"').replace('r="32" fill="#e5dcc8" stroke="#a89478"', 'r="32" fill="#ffe49a" stroke="#c69434"');
  // Mountains keep their toys' hooks; only the lantern post turns to wood and
  // each mountain gains a shaded face, so it stands instead of lying flat.
  const oldLandmark = M.landmark;
  const landmark = (biome, variant) => {
    let s = oldLandmark(biome, variant);
    if (biome === "night") s = s.replace(/fill="#a89478"/g, 'fill="#c69434"');
    if (biome === "peaks") s = s.replace('<path d="M66 140Q50 130', `${shade("M76 47Q82 48 84 52Q108 76 125 142H84Q98 104 84 74Q80 64 76 47Z", 0.45, "#a89478")}${shade("M138 82Q158 104 168 142H146Q152 110 138 82Z", 0.35, "#70501b")}<path d="M66 140Q50 130`);
    return s;
  };
  Object.assign(M, { landscape, bridge, gate, waterwheel, landmark });
  // The packed baskets beside finished stops: golden straw, as in the village.
  const G = ns.LettersGardenArt;
  if (G?.seedBasket) { const old = G.seedBasket; G.seedBasket = () => old().replace('fill="#c9bda4"', 'fill="#c69434"').replace(/stroke="#a89478"/g, 'stroke="#70501b"'); }
})(window.MiftahGame || (window.MiftahGame = {}));
