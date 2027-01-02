// The storybook drawing kit (2026-12-31): ink, light, shade, leaves, flowers and
// joinery in one place, so everything drawn with it looks like one world.
//   - one light, top left: a lit edge, and one shaded right side per mass;
//   - ink 4 on the outline, 3 on parts, 2.4 and 1.6 on details.
(function (ns) {
  const INK = "#4a3620";
  const ink = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line = (c, w = 2.4) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const shade = (d, o = 0.2, c = INK) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
  const light = (d, w = 4, o = 0.7) => `<path d="${d}" fill="none" stroke="#fffdf7" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const many = (list, draw) => list.map(draw).join("");
  const tuft = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-9 1Q-10-6-7-9Q-4-5-3-1Q-3-10 1-14Q4-8 4-1Q6-7 10-9Q11-4 9 1Z" fill="#7fce54" stroke="#4e9677" stroke-width="2.4" stroke-linejoin="round"/>`;
  const bloom = (x, y, c = "#ffa798", d = "#ee806f", r = 3) => `${many([0, 72, 144, 216, 288], (a) => `<circle cx="${x}" cy="${y - r}" r="${r}" fill="${c}" stroke="${d}" stroke-width="1.6" transform="rotate(${a} ${x} ${y})"/>`)}<circle cx="${x}" cy="${y}" r="${(r * 0.8).toFixed(1)}" fill="#f3c955" stroke="#c69434" stroke-width="1.6"/>`;
  const PINK = ["#ffa798", "#ee806f"], LILAC = ["#e6d6f0", "#b49fcf"], CREAM = ["#fffaf0", "#c9bda4"], SUN = ["#ffe49a", "#c69434"];
  const leaf = (x, y, r, k = 1, c = "#7fce54") => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${k})" d="M0 0Q-8-6-6-15Q4-13 0 0Z" fill="${c}" stroke="#4e9677" stroke-width="1.6" stroke-linejoin="round"/>`;
  // A leafy mass: ink edge, dark body, lit side, light tops (as DetailKit trees).
  const foliage = (clumps, w = 3) => many(clumps, ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r + w}" fill="${INK}"/>`)
    + many(clumps, ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#4e9677"/>`)
    + many(clumps, ([x, y, r]) => `<circle cx="${(x - r * 0.14).toFixed(1)}" cy="${(y - r * 0.16).toFixed(1)}" r="${(r * 0.84).toFixed(1)}" fill="#7fce54"/>`)
    + many(clumps, ([x, y, r]) => `<circle cx="${(x - r * 0.32).toFixed(1)}" cy="${(y - r * 0.36).toFixed(1)}" r="${(r * 0.36).toFixed(1)}" fill="#b7e779"/>`);
  const shrub = (x, y, k = 1, flower = null) => `<g transform="translate(${x} ${y}) scale(${k})">${foliage([[-11, -7, 9], [10, -6, 8], [0, -13, 11]])}<path d="M-20 1Q0 5 19 1" ${line("#2f5c46", 3)}/>${flower ? bloom(-6, -12, ...flower, 2.4) + bloom(8, -8, ...flower, 2.4) : ""}</g>`;

  // ---------- shared joinery ----------
  // A plank door in a stone arch, with a glass pane, hinges and a brass knob.
  function door({ frame = "#e5dcc8", frameDark = "#a89478", c = "#ee806f", d = "#c25a49", y = 0 } = {}) {
    return `<g transform="translate(0 ${y})">
      <path d="M-28 82V40Q-28 11 0 11Q28 11 28 40V82Z" fill="${frame}" ${ink(3)}/>
      <path d="M-27 60H-20M-27 42H-20M-22 24L-16 29M-9 13L-6 20M9 13L6 20M22 24L16 29M20 42H27M20 60H27" ${line(frameDark)}/>
      <path d="M-20 82V41Q-20 19 0 19Q20 19 20 41V82Z" fill="${c}" ${ink(3)}/>
      ${shade("M9 21Q18.5 26 18.5 41V80.5H10Q13 50 9 21Z", 0.55, d)}
      <path d="M-7 54V80M7 54V80" ${line(d, 1.6)}/><path d="M-18 56Q-11 54-9 57M-18 73Q-11 71-9 74" ${line("#f3c955", 3)}/>
      <circle cy="38" r="8.5" fill="#ffe49a" class="vg-win" ${ink(2.4)}/><path d="M0 30V46M-8 38H8" ${line(INK, 1.6)}/>${light("M-4.5 34.5Q-3.5 32.5-1.5 32", 1.6, 0.9)}
      <circle cx="13" cy="58" r="3.2" fill="#f3c955" ${ink(1.6)}/>${light("M-15 46V40Q-14.5 31-9 26", 2.4, 0.5)}
    </g>`;
  }
  // An arched window with curtains, a sill and a box of flowers.
  function win(x, y, { curtain = "#ffa798", box = true, f = PINK, g = SUN } = {}) {
    return `<g transform="translate(${x} ${y})">
      <path d="M-11 13V-3Q-11-14 0-14Q11-14 11-3V13Z" class="vg-win" fill="#96ecff" ${ink(3)}/>
      <path d="M-9.5 0Q-9.5-12.5 0-12.5Q-3-3-9.5 0ZM9.5 0Q9.5-12.5 0-12.5Q3-3 9.5 0Z" fill="${curtain}"/>
      <path d="M0-13V12M-10 3H10" ${line(INK, 1.6)}/>${light("M-7 9L-3.5 5.5", 1.6, 0.9)}
      ${box ? `${leaf(-7, 16, -24, 0.6)}${leaf(7, 16, 24, 0.6)}${leaf(0, 16, 0, 0.6)}<rect x="-13" y="14" width="26" height="9" rx="3" fill="#c69434" ${ink(2.4)}/><path d="M-9 17H4" ${line("#ffe49a", 1.6)}/>${bloom(-7, 12, ...f, 2.4)}${bloom(6, 12, ...g, 2.4)}` : `<rect x="-14" y="12" width="28" height="6" rx="3" fill="#c69434" ${ink(2.4)}/>`}
    </g>`;
  }
  const porthole = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r + 3.5}" fill="#c69434" ${ink(3)}/><circle class="vg-win" cx="${x}" cy="${y}" r="${r}" fill="#96ecff" ${ink(2.4)}/><path d="M${x} ${y - r + 1}V${y + r - 1}M${x - r + 1} ${y}H${x + r - 1}" ${line(INK, 1.6)}/>${light(`M${x - r * 0.6} ${y - r * 0.15}Q${x - r * 0.5} ${y - r * 0.55} ${x - r * 0.1} ${y - r * 0.6}`, 1.6, 0.9)}`;
  ns.VillageKit = { INK, ink, line, shade, light, many, tuft, bloom, leaf, foliage, shrub, door, win, porthole, PINK, LILAC, CREAM, SUN };
})(window.MiftahGame || (window.MiftahGame = {}));
