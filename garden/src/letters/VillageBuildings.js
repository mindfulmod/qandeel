// The village's buildings (2026-12-31), drawn to the pet's level of care.
// Replaces the landmarks in VillageArt.js; positions, tap areas and ground
// contact stay the same. One recipe for every building:
//   - built from real parts: footing, wall, frame, roof, door, trim;
//   - one light, top left: a lit edge, and one shaded right side per mass;
//   - what overhangs casts a shade on what is under it;
//   - ink 4 on the outline, 3 on parts, 2.4 and 1.6 on details;
//   - the ground meets it: grass, stones or flowers at the foot.
(function (ns) {
  const V = ns.VillageArt;
  if (!V) return;
  const { INK, ink, line, shade, light, many, tuft, bloom, leaf, foliage, shrub, door, win, porthole, PINK, LILAC, CREAM, SUN } = ns.VillageKit;
  const steps = `<rect x="-36" y="85" width="72" height="9" rx="4.5" fill="#c9bda4" ${ink(3)}/><rect x="-29" y="78" width="58" height="9" rx="4" fill="#e5dcc8" ${ink(3)}/><path d="M-22 81H8M-29 88.5H-4" ${line("#fffdf7")}/>`;
  const smoke = (x, y) => `<g fill="#fffaf0" opacity=".85">${many([[0, 0, 5], [5, -13, 7], [11, -29, 9]], ([a, b, r], i) => `<circle class="vg-smoke" style="--d:${i * 0.9}s" cx="${x + a}" cy="${y + b}" r="${r}"/>`)}</g>`;
  const chimney = (x, y, h) => `${smoke(x + 10, y - 9)}<rect x="${x}" y="${y}" width="20" height="${h}" fill="#e8743c" ${ink(3)}/>${shade(`M${x + 13} ${y + 1.5}H${x + 18.5}V${y + h}H${x + 13}Z`, 0.45, "#8a3a2d")}<path d="M${x + 1} ${y + 12}H${x + 19}M${x + 1} ${y + 22}H${x + 19}M${x + 1} ${y + 32}H${x + 19}M${x + 10} ${y + 4}V${y + 12}M${x + 6} ${y + 12}V${y + 22}M${x + 13} ${y + 12}V${y + 22}M${x + 10} ${y + 22}V${y + 32}" ${line("#8a3a2d", 1.6)}/><rect x="${x - 4}" y="${y - 6}" width="28" height="10" rx="4" fill="#e5dcc8" ${ink(3)}/><path d="M${x} ${y - 3}H${x + 12}" ${line("#fffdf7")}/>`;
  const footing = (w) => { const s = [[-w, 17], [-w + 17, 14], [w - 31, 14], [w - 17, 17]]; return many(s, ([x, k], i) => `<rect x="${x}" y="${68 - (i % 2)}" width="${k}" height="${16 + (i % 2)}" rx="5" fill="${i % 2 ? "#c9bda4" : "#e5dcc8"}" ${ink(2.4)}/><path d="M${x + 4} ${72}H${x + 8}" ${line("#fffdf7", 1.6)}/>`); };

  // ---------- the pet's house: four looks, one is used ----------
  const HOUSES = {
    // Round plaster walls under a roof of real leaves.
    leaf() {
      const roof = "M-81-4Q-78-72 0-74Q78-72 81-4Q81 7 69 5Q0-7-69 5Q-81 7-81-4Z";
      const rows = [[0, 10, "#4e9677"], [-16, 0, "#7fce54"], [-32, 10, "#7fce54"], [-48, 0, "#93d86a"], [-62, 10, "#b7e779"]];
      const scale = (x, y, c, i) => `<path d="M${x - 11} ${y - 12}Q${x - 13} ${y + 5} ${x} ${y + 11}Q${x + 13} ${y + 5} ${x + 11} ${y - 12}Z" fill="${i % 5 === 2 && c === "#7fce54" ? "#93d86a" : c}" stroke="${c === "#4e9677" ? "#2f5c46" : "#4e9677"}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x} ${y - 5}V${y + 6}" ${line(c === "#4e9677" ? "#2f5c46" : "#4e9677", 1.6)} opacity=".6"/>`;
      return `${chimney(38, -78, 46)}
        <path d="M-60 80V-12H60V80Q0 86-60 80Z" fill="#fffaf0" ${ink()}/>
        ${shade("M38-10H58V79Q50 81 42 81Q48 36 38-10Z", 1, "#e5dcc8")}
        ${many([[-49, 58, 12], [-34, 62, 9], [36, 62, 11], [-50, 2, 9]], ([x, y, w]) => `<rect x="${x - w / 2}" y="${y - 3}" width="${w}" height="6" rx="2.4" fill="#e5dcc8" stroke="#c9bda4" stroke-width="1.6"/>`)}
        ${shade("M-58-10H58V9Q0-4-58 9Z", 1, "#c9bda4")}
        ${many([-61, 61], (x) => `<rect x="${x - 5}" y="-4" width="10" height="74" rx="3" fill="#c69434" ${ink(3)}/><path d="M${x - 1.5} 6V26M${x + 1} 38V58" ${line("#70501b", 1.6)}/><path d="M${x - 2.5} 30V44" ${line("#ffe49a", 1.6)}/>`)}
        ${footing(66)}
        ${win(-41, 30)}${win(41, 30, { f: LILAC, g: SUN })}
        <path d="${roof}" fill="#4e9677"/>
        <clipPath id="vg-leafroof"><path d="${roof}"/></clipPath>
        <g clip-path="url(#vg-leafroof)">${many(rows, ([y, off, c]) => many([-5, -4, -3, -2, -1, 0, 1, 2, 3, 4], (n) => scale(n * 20 + off, y, c, n + 5)))}
          ${shade("M26-76Q58-44 50 10H90V-76Z", 0.26, "#2f5c46")}</g>
        <path d="${roof}" fill="none" ${ink()}/>${light("M-62-26Q-54-52-28-62", 5)}
        <path d="M-17-22V-33Q-17-51 0-51Q17-51 17-33V-22Q0-26-17-22Z" fill="#c69434" ${ink(3)}/>${porthole(0, -35, 7.5)}
        <path d="M0-73Q-2-84 3-92" fill="none" ${ink(6)}/><path d="M0-73Q-2-84 3-92" ${line("#70501b", 3)}/>
        <path d="M3-90Q-13-107-25-96Q-16-80 3-90Z" fill="#b7e779" ${ink(3)}/><path d="M3-90Q12-106 24-101Q20-87 3-90Z" fill="#7fce54" ${ink(3)}/><path d="M-17-95L-3-91M17-98L8-92" ${line("#4e9677", 1.6)}/>
        ${door()}${steps}
        <path d="M-66 80Q-72 56-64 36Q-58 22-63 6" ${line("#4e9677", 3)}/>${leaf(-68, 60, -60)}${leaf(-65, 44, 50)}${leaf(-64, 30, -50, 0.9, "#b7e779")}${leaf(-61, 18, 40, 0.9)}${bloom(-68, 52, ...PINK, 2.4)}${bloom(-61, 26, ...PINK, 2.4)}
        ${shrub(-58, 88, 0.95, PINK)}${shrub(60, 88, 0.95, CREAM)}`;
    },
    // A door in a living tree, a lantern and a swing on its boughs.
    tree() {
      return `<path d="M66-14V52M82-16V52" ${line("#70501b", 2.4)}/><rect x="60" y="50" width="28" height="7" rx="3" fill="#c69434" ${ink(2.4)}/>
        <path d="M-78 87Q-54 80-50 52Q-46 6-56-30H56Q46 6 50 52Q54 80 78 87Q58 94 40 87Q20 92 0 88Q-20 92-40 87Q-58 94-78 87Z" fill="#c69434" ${ink()}/>
        ${shade("M30-28H54Q44 6 48 52Q52 78 72 86Q56 91 40 85Q36 40 30-28Z", 0.4, "#70501b")}
        <path d="M-42 0Q-38 26-43 50M-36 62Q-40 76-52 83M40 62Q42 74 52 82M44 0Q40 20 43 34M-26 0Q-24 8-26 14" ${line("#70501b")}/><path d="M-47 30Q-46 50-50 62" ${line("#ffe49a", 3)}/>
        ${shade("M-54-28H54Q50-10 49 4Q0 22-49 4Q-50-10-54-28Z", 0.35, "#70501b")}
        ${foliage([[-66, -24, 20], [-46, -46, 27], [66, -24, 20], [48, -48, 26], [-16, -70, 28], [20, -72, 27], [-22, -24, 25], [22, -24, 25], [0, -44, 30]], 4)}
        ${many([[-58, -28], [-30, -58], [-6, -30], [26, -54], [52, -32], [4, -80]], ([x, y]) => `<path d="M${x} ${y}q4-5 9-3M${x + 12} ${y + 8}q4-5 8-3" ${line("#4e9677")}/>`)}
        ${many([[-44, -34], [-18, -12], [14, -62], [40, -20], [60, -40], [-24, -80]], ([x, y]) => `<circle cx="${x}" cy="${y}" r="5.5" fill="#ee806f" ${ink(2.4)}/>${light(`M${x - 2.5} ${y - 1.5}Q${x - 2} ${y - 3} ${x - 0.5} ${y - 3}`, 1.6, 0.9)}`)}
        ${porthole(-37, 36, 6)}${porthole(37, 36, 6)}${door({ y: 4 })}
        <g transform="translate(-70 4)"><path d="M0-10V4" ${line(INK)}/><path d="M-7 6Q0-2 7 6Z" fill="#c69434" ${ink(2.4)}/><rect x="-6" y="6" width="12" height="14" rx="4" fill="#ffe49a" ${ink(2.4)}/></g>
        ${steps}${shrub(-64, 92, 0.8, PINK)}${tuft(62, 92)}${bloom(74, 86, ...LILAC)}`;
    },
    // A big clay pot turned over, with a flower garden growing on top.
    pot() {
      return `${chimney(30, -70, 40)}
        ${foliage([[-40, -36, 13], [-20, -44, 15], [4, -46, 15], [26, -42, 13], [42, -34, 11]], 3)}
        ${many([[-44, -52, PINK, 5], [-22, -66, SUN, 6], [2, -72, PINK, 6.5], [22, -62, LILAC, 5]], ([x, y, c, r]) => `<path d="M${x} -40V${y}" ${line("#4e9677", 3)}/>${bloom(x, y, ...c, r)}`)}
        <path d="M-47-20L-56 64H56L47-20Z" fill="#ffa06e" ${ink()}/>
        ${shade("M24-18H45.5L54 62H34Q34 20 24-18Z", 0.5, "#c25a49")}
        <rect x="-62" y="-34" width="124" height="17" rx="8" fill="#ffa06e" ${ink()}/>${shade("M28-32H54Q60-32 60-25.5Q60-19 54-19H30Q34-26 28-32Z", 0.5, "#c25a49")}${light("M-52-28H-24")}
        ${shade("M-45-17H45L46-7Q0-15-46-7Z", 0.35, "#8a3a2d")}
        <path d="M-50 6Q-42 0-34 6T-18 6M18 6Q26 0 34 6T50 6" ${line("#fffaf0", 3)}/>${light("M-45 18L-48 48", 4, 0.45)}
        <path d="M-66 62H66V78Q66 86 58 86H-58Q-66 86-66 78Z" fill="#ffa06e" ${ink()}/>${shade("M36 64H64V77Q64 84 57 84H38Q42 74 36 64Z", 0.5, "#c25a49")}${light("M-58 69H-36")}
        ${porthole(-38, 34, 7.5)}${porthole(38, 34, 7.5)}${door({ c: "#7fce54", d: "#4e9677" })}${steps}
        <path d="M-54-18Q-64-6-60 8Q-56 20-62 30" ${line("#4e9677", 3)}/>${leaf(-60, -2, -60)}${leaf(-60, 10, 60, 0.9)}${leaf(-60, 22, -50, 0.9, "#b7e779")}
        ${shrub(-66, 92, 0.75, LILAC)}${tuft(64, 92)}${bloom(76, 86, ...PINK)}`;
    },
    // A red-capped mushroom with cream spots and a pleated underside.
    mushroom() {
      return `${chimney(38, -72, 40)}
        <path d="M-42-6Q-44 40-58 76Q-58 86 0 87Q58 86 58 76Q44 40 42-6Z" fill="#fffaf0" ${ink()}/>
        ${shade("M22-4H40Q42 40 56 76Q55 83 32 85Q34 40 22-4Z", 1, "#e5dcc8")}${shade("M-41-4H41L42 14Q0 24-42 14Z", 1, "#c9bda4")}
        <path d="M-84-6Q-80-78 0-80Q80-78 84-6Q84 12 0 12Q-84 12-84-6Z" fill="#e5dcc8" ${ink()}/>
        <path d="M-60 6L-36-6M-40 9L-24-4M-20 11L-12-3M0 11V-3M20 11L12-3M40 9L24-4M60 6L36-6" ${line("#a89478")}/>
        <path d="M-84-6Q-80-78 0-80Q80-78 84-6Q84 2 72 0Q0-14-72 0Q-84 2-84-6Z" fill="#ee806f" ${ink()}/>
        ${shade("M34-73Q80-58 82-6Q81 0 72-2L50-6Q58-44 34-73Z", 0.5, "#c25a49")}
        ${many([[-48, -26, 12, 9], [-14, -58, 13, 8], [34, -46, 12, 9], [62, -18, 8, 7], [-68, -8, 6, 4]], ([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fffaf0" stroke="#c25a49" stroke-width="2.4"/><path d="M${x + a * 0.2} ${y + b * 0.55}Q${x + a * 0.6} ${y + b * 0.4} ${x + a * 0.65} ${y}" ${line("#e5dcc8")}/>`)}
        ${light("M-66-34Q-56-56-36-66", 5)}${porthole(4, -30, 8)}
        ${porthole(-37, 38, 6)}${porthole(37, 38, 6)}${door({ c: "#62cdf4", d: "#3a8fc4" })}${steps}
        ${shrub(-62, 90, 0.85, PINK)}<g transform="translate(66 90)"><path d="M-5 0Q-4-10-5-14H5Q4-10 6 0Z" fill="#fffaf0" ${ink(2.4)}/><path d="M-13-12Q-12-26 0-26Q12-26 13-12Q0-8-13-12Z" fill="#ffa06e" ${ink(2.4)}/><circle cx="-4" cy="-18" r="2.4" fill="#fffaf0"/><circle cx="5" cy="-16" r="2" fill="#fffaf0"/></g>${tuft(80, 90, 0.8)}`;
    },
  };
  const HOUSE_LOOK = "leaf";
  const cottage = (look = HOUSE_LOOK) => `${V.shadow(6, 90, 84, 11)}${(HOUSES[look] || HOUSES.leaf)()}`;

  // ---------- the other landmarks ----------
  const plank = (x, y, w, h, c = "#c69434", r = 4) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${ink(3)}/>`;
  const star5 = (x, y, k = 1, f = "#f3c955") => `<path transform="translate(${x} ${y}) scale(${k})" d="M0-11L3.2-3.9L11-3.3L5.1 1.8L6.9 9.5L0 5.4L-6.9 9.5L-5.1 1.8L-11-3.3L-3.2-3.9Z" fill="${f}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;

  // The way out to the letters: a timber arch grown over with leaves.
  function gate(letter, hue = 268, latin = false) {
    const post = (x) => `${plank(x - 11, 16, 22, 72)}${shade(`M${x + 3} 18H${x + 9.5}V87H${x + 3}Z`, 0.4, "#70501b")}<path d="M${x - 5} 28V46M${x - 2} 58V76" ${line("#70501b", 1.6)}/><path d="M${x - 7} 34V66" ${line("#ffe49a")}/>
      <rect x="${x - 17}" y="80" width="34" height="16" rx="6" fill="#c9bda4" ${ink(3)}/><rect x="${x - 14}" y="72" width="28" height="11" rx="5" fill="#e5dcc8" ${ink(3)}/><path d="M${x - 9} 75.5H${x + 2}M${x - 12} 84.5H${x - 2}" ${line("#fffdf7")}/>`;
    const arch = "M-68 26Q-68-36 0-36Q68-36 68 26H46Q46-14 0-14Q-46-14-46 26Z";
    const garland = [[-66, 6, -96, 1.1], [-62, -8, -20, 1.1], [-52, -20, -70, 1.2], [-40, -28, 0, 1.2], [-24, -35, -50, 1.2], [-8, -37, 10, 1.2], [8, -37, -10, 1.2], [24, -35, 50, 1.2], [40, -28, 0, 1.2], [52, -20, 70, 1.2], [62, -8, 20, 1.1], [66, 6, 96, 1.1]];
    return `<rect class="vg-hit" x="-70" y="-78" width="140" height="156" rx="40" fill="#fffaf0" fill-opacity="0"/>${V.shadow(4, 95, 80, 10)}
      <path d="M-44 96Q-40 88-30 88H30Q40 88 44 96Z" fill="#fffaf0" stroke="#c9bda4" stroke-width="2.4" stroke-linejoin="round"/>
      ${post(-57)}${post(57)}
      <path d="${arch}" fill="#c69434" ${ink()}/>${shade("M34-29Q66-18 66 24H48Q48 0 34-6Z", 0.4, "#70501b")}
      <path d="M-58 20Q-56-24 0-26" ${line("#ffe49a", 3)}/><path d="M-36-22L-28-9M0-34V-16M36-22L28-9" ${line("#70501b", 2.4)}/>
      ${many(garland, ([x, y, r, k], i) => leaf(x, y, r, k, i % 3 ? "#7fce54" : "#b7e779"))}
      ${bloom(-56, -20, ...PINK, 4)}${bloom(-20, -40, ...CREAM, 4)}${bloom(16, -41, ...PINK, 4.5)}${bloom(48, -28, ...LILAC, 4)}
      <path d="M-12-14V9M12-14V9" ${line(INK, 3)}/>
      <g class="vg-medal"><circle cy="45" r="36" fill="#70501b" ${ink()}/><circle cy="42" r="36" fill="hsl(${hue} 62% 64%)" ${ink()}/>
      ${shade("M22 14A36 36 0 0 1 0 78A36 36 0 0 0 22 14Z", 0.45, `hsl(${hue} 50% 38%)`)}
      ${many([20, 65, 110, 155, 200, 245, 290, 335], (a) => `<circle cy="11.5" r="2.4" fill="#ffe49a" transform="rotate(${a} 0 42)"/>`)}${light("M-29 34Q-25 20-13 14", 4)}
      <circle cy="42" r="25" fill="#fffdf7" ${ink(3)}/>
      ${letter === "★" ? star5(0, 43, 1.5) : `<text y="${latin ? 50 : 54}" text-anchor="middle" font-family="${latin ? "ui-rounded, system-ui, sans-serif" : "'Amiri Quran', serif"}" font-size="${latin ? 22 : 32}" fill="${INK}" ${latin ? 'font-weight="800"' : 'direction="rtl"'} data-fit-box="0,42,37,30,34">${letter}</text>`}</g>
      ${shrub(-80, 97, 0.95, PINK)}${shrub(80, 97, 0.95, SUN)}`;
  }

  // The sticker shop: a striped awning, a wooden counter and full shelves.
  function stall() {
    const sc = [-60, -36, -12, 12, 36, 60];
    const jar = (x, c, d) => `<rect x="${x - 8}" y="0" width="16" height="18" rx="5" fill="#ccfbef" ${ink(2.4)}/><path d="M${x - 6} 8Q${x} 5 ${x + 6} 8V13Q${x + 6} 16.5 ${x + 3} 16.5H${x - 3}Q${x - 6} 16.5 ${x - 6} 13Z" fill="${c}"/><circle cx="${x - 2}" cy="11" r="1.6" fill="${d}"/><circle cx="${x + 3}" cy="13" r="1.6" fill="${d}"/><rect x="${x - 7}" y="-4" width="14" height="6" rx="2.4" fill="#c69434" ${ink(2.4)}/>`;
    const card = (x, r, c) => `<g transform="translate(${x} -16) rotate(${r})"><path d="M0-9V-6" ${line(INK, 1.6)}/><rect x="-7" y="-7" width="14" height="16" rx="3" fill="#fffdf7" ${ink(1.6)}/><circle cy="1" r="4" fill="${c}"/></g>`;
    return `${V.shadow(5, 72, 74, 10)}
      <rect x="-54" y="-34" width="108" height="66" rx="6" fill="#a89478" ${ink(3)}/>${shade("M-52-32H52V-14Q0-8-52-14Z", 0.35)}
      <path d="M-50 1H50" ${line("#70501b", 3)}/>${card(-26, -6, "#ffa798")}${card(-9, 5, "#96ecff")}${card(9, -4, "#ffe49a")}${card(26, 7, "#b49fcf")}
      ${jar(-34, "#ffa798", "#ee806f")}${jar(-12, "#b7e779", "#7fce54")}${jar(12, "#96ecff", "#62cdf4")}${jar(34, "#ffe49a", "#f3c955")}
      ${plank(-62, -40, 11, 110)}${plank(51, -40, 11, 110)}${shade("M57-38H60.5V68H57Z", 0.4, "#70501b")}<path d="M-59-12V14M54-10V10" ${line("#ffe49a", 1.6)}/>
      <path d="M-58 20H58V64Q58 70 52 70H-52Q-58 70-58 64Z" fill="#c69434" ${ink()}/>${shade("M34 22H56V63Q56 68 51 68H38Q44 44 34 22Z", 0.4, "#70501b")}
      <path d="M-30 24V68M-2 24V68M28 24V68" ${line("#70501b", 1.6)}/>
      <path d="M-46 24H46V38Q38 50 30.7 38Q23 50 15.3 38Q7.7 50 0 38Q-7.7 50-15.3 38Q-23 50-30.7 38Q-38 50-46 38Z" fill="#fffaf0" ${ink(3)}/><path d="M-40 31H40" ${line("#ffa798", 1.6)} stroke-dasharray="3 5"/>
      ${star5(0, 55, 0.8)}<rect x="-68" y="12" width="136" height="13" rx="6" fill="#c69434" ${ink()}/><path d="M-60 16H22" ${line("#ffe49a")}/>
      <path d="M-56-68H56L72-36H-72Z" fill="#fffaf0" ${ink()}/>
      ${many([[-56, -34, -72, -48], [-11.2, 11.2, -24, 0], [33.6, 56, 48, 72]], ([a, b, c, d], i) => `<path d="${["M-56-68H-37.3L-48-36H-72Z", "M-18.7-68H0V-36H-24Z", "M18.7-68H37.3L48-36H24Z"][i]}" fill="#ee806f"/>`)}
      ${many(sc, (x, i) => `<path d="M${x - 12}-37V-28Q${x - 12}-17 ${x}-17Q${x + 12}-17 ${x + 12}-28V-37Z" fill="${i % 2 ? "#fffaf0" : "#ee806f"}" ${ink(3)}/>`)}
      ${shade("M36-66H55L70-37V-28Q70-19 60-19Q50-19 50-28Z", 0.35, "#8a3a2d")}<path d="M-56-68H56L72-36H-72Z" fill="none" ${ink()}/>${light("M-52-62L-60-46", 4)}
      <path d="M-60-68H60" fill="none" ${ink(9)}/><path d="M-60-68H60" ${line("#c69434", 4)}/>${star5(0, -76, 1.15)}
      <g class="vg-night-only"><circle cx="68" cy="-2" r="16" fill="#ffe49a" opacity=".35"/><path d="M68-20V-10" ${line(INK, 1.6)}/><rect x="62" y="-8" width="12" height="14" rx="4" fill="#ffe49a" ${ink(2.4)}/></g>
      <g transform="translate(-80 56)">${plank(-13, 0, 26, 17)}<path d="M-9 6H9M-9 11H9" ${line("#70501b", 1.6)}/>${bloom(-6, -4, ...PINK, 3)}${bloom(5, -5, ...SUN, 3)}</g>
      <g transform="translate(82 57)"><path d="M-10-2H10L8 15H-8Z" fill="#e8743c" ${ink(3)}/>${foliage([[-6, -7, 5], [5, -8, 6]], 2.4)}</g>`;
  }

  // The toy chest: thick planks, gold straps, and toys that look out of it.
  function toyChest(open = true) {
    const strap = (x, y, h) => `<rect x="${x - 7}" y="${y}" width="14" height="${h}" rx="4" fill="#f3c955" ${ink(3)}/><path d="M${x - 3} ${y + 5}V${y + h - 6}" ${line("#ffe49a")}/><circle cx="${x + 1}" cy="${y + 7}" r="2" fill="#c69434"/><circle cx="${x + 1}" cy="${y + h - 7}" r="2" fill="#c69434"/>`;
    const lid = open
      ? `<path d="M-62-10L-56-56Q0-72 56-56L62-10Z" fill="#a89478" ${ink()}/>${shade("M-56-14L-50-50Q0-62 50-50L56-14Z", 0.35)}<path d="M-34-14L-31-54M34-14L31-54" stroke="#c69434" stroke-width="7" stroke-linecap="round"/><path d="M-50-55Q0-68 50-55" ${line("#e5dcc8", 3)}/>`
      : "";
    const toys = open ? `<g transform="translate(-28 -26)"><circle cx="-12" cy="-13" r="7" fill="#c69434" ${ink(3)}/><circle cx="12" cy="-13" r="7" fill="#c69434" ${ink(3)}/><circle cx="-12" cy="-13" r="3" fill="#ffa798"/><circle cx="12" cy="-13" r="3" fill="#ffa798"/><circle r="18" fill="#c69434" ${ink()}/><ellipse cy="6" rx="9" ry="7" fill="#ffe49a"/><circle cx="-7" cy="-3" r="2.4" fill="${INK}"/><circle cx="7" cy="-3" r="2.4" fill="${INK}"/><path d="M-2.5 3H2.5L0 5.5ZM0 5.5Q-1 9-4 8.5M0 5.5Q1 9 4 8.5" fill="${INK}" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>${light("M-12-6Q-10-12-5-14", 2.4, 0.5)}</g>
      <circle cx="8" cy="-24" r="17" fill="#62cdf4" ${ink()}/><path d="M-8-28Q8-18 25-28M2-40Q14-24 6-8" ${line("#fffaf0", 4)}/>${light("M-2-32Q0-36 4-37", 3)}
      <g class="vg-bob"><path d="M40-14V-56" ${line("#70501b", 3)}/><ellipse cx="40" cy="-72" rx="16" ry="18" fill="#ffa798" ${ink()}/>${shade("M46-87Q60-72 44-56Q50-72 46-87Z", 0.5, "#ee806f")}<path d="M36-54H44L40-58Z" fill="#ffa798" ${ink(2.4)}/>${light("M31-78Q32-84 37-85", 3)}</g>` : "";
    return `${V.shadow(6, 66, 76, 10)}${lid}${toys}
      ${plank(-60, 52, 20, 14, "#70501b")}${plank(40, 52, 20, 14, "#70501b")}
      ${many([-1, 1], (d) => `<path d="M${d * 62} 14Q${d * 78} 16 ${d * 76} 28Q${d * 74} 38 ${d * 62} 36" fill="none" ${ink(7)}/><path d="M${d * 62} 14Q${d * 78} 16 ${d * 76} 28Q${d * 74} 38 ${d * 62} 36" ${line("#e5dcc8", 3)}/>`)}
      <path d="M-64-4H64V50Q64 58 56 58H-56Q-64 58-64 50Z" fill="#c69434" ${ink()}/>${shade("M36-2H62V49Q62 56 55 56H42Q48 26 36-2Z", 0.4, "#70501b")}
      <path d="M-62 17H62M-62 37H62" ${line("#70501b")}/><path d="M-20 8Q-14 6-8 8M10 28Q18 26 24 28M-56 46H-48M46 8H54" ${line("#ffe49a")}/>
      ${strap(-38, -2, 60)}${strap(38, -2, 60)}
      <rect x="-68" y="-14" width="136" height="15" rx="6" fill="#c69434" ${ink()}/><path d="M-60-9H20" ${line("#ffe49a")}/>
      ${open ? "" : `<path d="M-66-12V-20Q-64-52 0-52Q64-52 66-20V-12Z" fill="#c69434" ${ink()}/>${shade("M34-47Q62-40 64-14H44Q46-32 34-47Z", 0.4, "#70501b")}<path d="M-62-24Q0-34 62-24" ${line("#70501b")}/>${light("M-54-28Q-46-42-30-45", 4)}${strap(-38, -48, 36)}${strap(38, -48, 36)}<path d="M0-52Q-1-62 0-70" ${line("#4e9677", 4)}/>${leaf(0, -62, -30, 1.3, "#b7e779")}${leaf(0, -64, 50, 1.3)}`}
      <rect x="-16" y="6" width="32" height="30" rx="10" fill="#f3c955" ${ink(3)}/>${star5(0, 21, 1, "#fffaf0")}
      ${tuft(-76, 66)}${tuft(74, 66)}${bloom(-62, 68, ...PINK)}`;
  }

  // The friends' seat: a honey-wood garden bench with cushions, between pots.
  function friendsBed(chars, friendArt) {
    const slat = (y) => `<rect x="-76" y="${y}" width="152" height="14" rx="6" fill="#c69434" ${ink(3)}/><path d="M-68 ${y + 4}H10" ${line("#ffe49a")}/><path d="M22 ${y + 9}Q40 ${y + 6} 60 ${y + 9}" ${line("#70501b", 1.6)}/>`;
    const pot = (x, c) => `<g transform="translate(${x} 78)"><path d="M0-20Q-1-32 0-40M-6-20Q-12-28-13-32M6-20Q12-28 13-32" ${line("#4e9677", 3)}/>${bloom(0, -40, ...c, 4)}${bloom(-13, -32, ...SUN, 3)}${bloom(13, -32, ...CREAM, 3)}<path d="M-12-18H12L9 2H-9Z" fill="#ffa06e" ${ink(3)}/>${shade("M4-17H10.5L8 1H3Z", 0.5, "#c25a49")}<rect x="-14" y="-22" width="28" height="7" rx="3" fill="#ffa06e" ${ink(3)}/></g>`;
    return `${V.shadow(4, 78, 96, 11)}
      ${plank(-70, -26, 13, 76, "#a89478")}${plank(57, -26, 13, 76, "#a89478")}
      <path d="M-76-18Q-76-26-68-28Q0-44 68-28Q76-26 76-18V-14H-76Z" fill="#c69434" ${ink(3)}/><path d="M-64-23Q0-37 40-29" ${line("#ffe49a")}/><path d="M0-22Q-3-28-7-24Q-8-20 0-15Q8-20 7-24Q3-28 0-22Z" fill="#ee806f" stroke="#c25a49" stroke-width="1.6"/>
      ${slat(-12)}${slat(5)}${shade("M-74 14H74V19H-74Z", 0.3)}
      ${plank(-72, 44, 13, 32, "#a89478")}${plank(59, 44, 13, 32, "#a89478")}<path d="M-58 64H58" fill="none" ${ink(7)}/><path d="M-58 64H58" ${line("#a89478", 3)}/>
      ${many([[-50, "#ffa798", "#ee806f"], [0, "#96ecff", "#62cdf4"], [50, "#e6d6f0", "#b49fcf"]], ([x, c, d]) => `<rect x="${x - 23}" y="22" width="46" height="13" rx="6" fill="${c}" ${ink(2.4)}/><path d="M${x - 15} 29H${x + 15}" ${line(d, 1.6)} stroke-dasharray="3 4"/>`)}
      ${many(chars.slice(0, 3), (c, i) => `<svg x="${-83 + i * 50}" y="-36" width="66" height="66" viewBox="-6 -6 112 112" overflow="visible">${friendArt(c).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg>`)}
      <rect x="-84" y="33" width="168" height="14" rx="6" fill="#c69434" ${ink()}/><path d="M-74 37.5H20" ${line("#ffe49a")}/>
      ${many([-1, 1], (d) => `<path d="M${d * 80} 34V14" fill="none" ${ink(10)}/><path d="M${d * 80} 34V14" ${line("#a89478", 5)}/><rect x="${d * 80 - 10}" y="6" width="20" height="10" rx="5" fill="#c69434" ${ink(3)}/>`)}
      ${pot(-100, PINK)}${pot(100, LILAC)}`;
  }

  // Raised beds, built as boxes of thick boards with soil you can see.
  const bed = (w, y, h) => `<path d="M${-w + 4} ${y + 6}Q${-w + 8} ${y - 6} 0 ${y - 7}Q${w - 8} ${y - 6} ${w - 4} ${y + 6}Z" fill="#70501b" ${ink(3)}/><path d="M${-w * 0.6} ${y - 1}h4M${-w * 0.1} ${y - 3}h4M${w * 0.4} ${y - 1}h4" ${line("#a89478")}/>`;
  const box = (w, y, h) => `${plank(-w, y, w * 2, h)}${shade(`M${w * 0.6} ${y + 1.5}H${w - 1.5}V${y + h - 1.5}H${w * 0.6}Z`, 0.4, "#70501b")}<path d="M${-w + 6} ${y + h / 2}H${w - 6}" ${line("#70501b", 1.6)}/><path d="M${-w + 12} ${y + 4.5}H${w * 0.2}" ${line("#ffe49a")}/>${many([-1, 1], (d) => `${plank(d * w - 6, y - 5, 12, h + 9, "#a89478")}<rect x="${d * w - 8}" y="${y - 9}" width="16" height="7" rx="3" fill="#e5dcc8" ${ink(2.4)}/>`)}`;
  function yard() {
    return `${V.shadow(4, 30, 54, 8)}${bed(48, 8)}
      <path d="M-32 6V-14M-14 4V-4" ${line("#4e9677", 4)}/>${leaf(-32, 0, -40, 1.1, "#b7e779")}${leaf(-32, -4, 44, 1)}${leaf(-14, -2, -30, 1, "#b7e779")}${leaf(-14, -2, 40, 1)}${bloom(-32, -20, ...PINK, 5)}
      ${box(48, 8, 21)}
      <g transform="translate(22 -8)"><path d="M12 2Q26-2 30-16" fill="none" ${ink(9)}/><path d="M12 2Q26-2 30-16" ${line("#62cdf4", 4)}/><path d="M22-19L38-13L36-9L20-15Z" fill="#ffe49a" ${ink(2.4)}/>
        <path d="M-12-6Q-30-10-26 6Q-24 13-14 11" fill="none" ${ink(7)}/><path d="M-12-6Q-30-10-26 6Q-24 13-14 11" ${line("#3a8fc4", 2.4)}/>
        <path d="M-15-10H14L17 17H-18Z" fill="#62cdf4" ${ink(3)}/>${shade("M6-8.5H12.5L15.5 15.5H7Z", 0.5, "#3a8fc4")}<ellipse cx="-.5" cy="-10" rx="15" ry="4" fill="#3a8fc4" ${ink(2.4)}/>${light("M-10-2L-12 10", 3)}${bloom(-1, 5, ...CREAM, 2.4)}
        <path d="M36-6V-3M42-8V-4M39 1V4" ${line("#96ecff", 3)}/></g>${tuft(-56, 32)}`;
  }
  function flowerBed() {
    return `<rect class="vg-hit" x="-46" y="-48" width="92" height="82" rx="20" fill="#fffaf0" fill-opacity="0"/>${V.shadow(4, 30, 44, 7)}${bed(38, 9)}
      ${many([[-24, -20, PINK, 5.5], [0, -28, LILAC, 6], [24, -20, SUN, 5.5]], ([x, y, c, r]) => `<path d="M${x} 7Q${x - 2}-6 ${x} ${y}" ${line("#4e9677", 4)}/>${leaf(x, 2, -46, 1)}${leaf(x, -2, 46, 1, "#b7e779")}${bloom(x, y, ...c, r)}`)}${box(38, 9, 20)}`;
  }
  // Today's lesson: a stone sundial with a smiling sun.
  function sundial(stamped = false) {
    return `${V.shadow(3, 40, 34, 6)}
      <rect x="-26" y="32" width="52" height="10" rx="5" fill="#c9bda4" ${ink(3)}/><rect x="-20" y="24" width="40" height="10" rx="4" fill="#e5dcc8" ${ink(3)}/><path d="M-20 35.5H-4M-14 27.5H0" ${line("#fffdf7")}/>
      <path d="M-11 6Q-14 16-12 25H12Q14 16 11 6Z" fill="#fffaf0" ${ink(3)}/>${shade("M4 7H10Q12 16 10.5 24H4Z", 1, "#e5dcc8")}
      <path d="M-28 0Q-26 11 0 11Q26 11 28 0Z" fill="#c9bda4" ${ink(3)}/><ellipse rx="28" ry="8.5" fill="#fffaf0" ${ink(3)}/><path d="M-20 0h4M16 0h4M-10-4l2 1M10-4l-2 1" ${line("#a89478")}/>
      <g class="vg-sway"><g>${many([0, 45, 90, 135, 180, 225, 270, 315], (a) => `<path d="M-4.5-39Q0-50 4.5-39Z" fill="#ffa06e" ${ink(2.4)} transform="rotate(${a} 0 -20)"/>`)}</g>
      <circle cy="-20" r="17" fill="#f3c955" ${ink(3)}/>${light("M-11-24Q-9-31-3-32", 3)}
      <g class="vg-awake"><ellipse cx="-6" cy="-21" rx="2.4" ry="3" fill="${INK}"/><ellipse cx="6" cy="-21" rx="2.4" ry="3" fill="${INK}"/></g><g class="vg-asleep"><path d="M-8-21Q-6-18-4-21M4-21Q6-18 8-21" ${line(INK, 1.6)}/></g>
      <circle cx="-11" cy="-15" r="2.6" fill="#ffa798"/><circle cx="11" cy="-15" r="2.6" fill="#ffa798"/><path d="M-5-15Q0-9 5-15Z" fill="#8a3a2d" ${ink(1.6)}/></g>
      ${stamped ? `<circle cx="22" cy="-2" r="10" fill="#7fce54" ${ink(3)}/><path d="M17.5-2L21 1.5L27-5" ${line("#fffaf0", 3)}/>` : ""}${tuft(-26, 42, 0.8)}`;
  }

  Object.assign(V, { gate, stall, toyChest, friendsBed, yard, flowerBed, sundial, cottage, houses: Object.keys(HOUSES) });
})(window.MiftahGame || (window.MiftahGame = {}));
