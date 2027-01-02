// Ramadan on the village street (2027-01-02). AM picked it from five drawn
// ideas: for that month the street is in its evening, with lanterns strung
// beside the lesson gate, lantern posts along the near lawn and one in the
// pet's hand. Only the street changes; lessons stay in daylight, where letters
// are easiest to see. Nothing here is counted, earned or lost: a child who
// never touches a lantern misses nothing.
// VillageStreet.js asks on() and calls the rest.
(function (ns) {
  const K = ns.VillageKit;
  if (!K) return;
  const { ink, line, tuft } = K;
  const COLOURS = [["#ffe49a", "#f3c955"], ["#ffa798", "#ee806f"], ["#96ecff", "#62cdf4"], ["#e6d6f0", "#b49fcf"], ["#b7e779", "#7fce54"]];
  const on = () => ns.LettersArt?.season?.() === "ramadan";
  const at = (x, y, k, body) => `<g transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) scale(${k})">${body}</g>`;

  // One lantern, hung from its ring at 0,0; about 30 wide and 50 tall.
  function lantern(i = 0) {
    const [c, d] = COLOURS[((i % 5) + 5) % 5];
    return `<g class="sl-glow"><circle cy="26" r="42" fill="#ffe49a" opacity=".22"/><circle cy="26" r="29" fill="#ffe49a" opacity=".34"/></g>
      <circle cy="-3" r="4" fill="none" ${ink(2.4)}/><path d="M-11 11Q-10 1 0 0Q10 1 11 11Z" fill="#c69434" ${ink(3)}/><path d="M-15 11H15L13 16H-13Z" fill="#f3c955" ${ink(2.4)}/>
      <path d="M-13 16H13L16 30L11 42H-11L-16 30Z" fill="${c}" ${ink(3)}/><path d="M6 17.5H12L14.5 30L10 40.5H5Q9 28 6 17.5Z" fill="${d}" opacity=".6"/>
      <path class="sl-flame" d="M0 22Q8 31 0 39Q-8 31 0 22Z" fill="#fffdf7"/><path d="M-5 17L-7 30L-5 41M5 17L7 30L5 41" ${line("#70501b", 1.6)}/>
      <path d="M-13 42H13L10 49H-10Z" fill="#c69434" ${ink(3)}/><path d="M-8 6Q-6 3-2 2.6" ${line("#ffe49a", 2.4)}/>`;
  }
  // A post with its lantern; the lantern swings from the hook.
  const BOX = [-48, -96, 96, 104];
  const post = (i, dir = 1) => `<ellipse cx="${dir * 17}" cy="2" rx="46" ry="12" fill="#ffe49a" opacity=".3"/><ellipse cy="2" rx="11" ry="3" fill="#2f5c46" opacity=".4"/>
    <path d="M0 0V-66Q0-80 ${dir * 10}-80Q${dir * 18}-80 ${dir * 17}-71" fill="none" ${ink(9)}/><path d="M0 0V-66Q0-80 ${dir * 10}-80Q${dir * 18}-80 ${dir * 17}-71" ${line("#c69434", 4)}/><path d="M-6 1H6" ${ink(7)}/>
    ${at(dir * 17, -68, 0.86, `<g class="sl-swing">${lantern(i)}</g>`)}${at(-7, 4, 0.6, tuft(0, 0, 1))}`;
  // Where posts stand: near the front, never in front of a door.
  const posts = (f, width, gap, end) => { const out = []; for (let i = 0, x = end - gap * 0.5; x < width + gap; i += 1, x += gap * 0.5) if (i % 2 === 0) out.push({ i, x: x + 24, y: f.base + 128, k: 1.24 }); else if (f.H - f.base > 190) out.push({ i, x: x + 6, y: f.base + 186, k: 1.42 }); return out; };

  // Two strings beside the gate, leaving it clear.
  function strings(f) {
    if (f.W > f.H * 1.2) return ""; // a phone on its side: the sky holds the buttons
    const one = (x0, y0, x1, y1, first) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 28; let h = `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" ${line("#70501b", 3)}/>`;
      for (let i = 0; i < 3; i += 1) { const t = (i + 0.5) / 3, u = 1 - t; h += at(u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1 + 4, 0.66, `<g class="sl-swing">${lantern(first + i)}</g>`); } return h; };
    const reach = Math.max(96, f.W / 2 - 100 * f.gateK), y = f.gateY - 112;
    return `<g class="sl-strings">${one(-12, y - 38, reach, y, 1)}${one(f.W - reach, y, f.W + 12, y - 38, 4)}</g>`;
  }

  // Evening light on the day's drawings: every colour a step darker and bluer.
  // Done on the colours, because a CSS filter inside an SVG fails in Safari.
  const KEEP = new Set(["#4a3620", "#ffe49a", "#f3c955", "#ffa06e", "#3c7a60", "#4e9677"]), seen = new Map();
  const shade = (hex) => { const h = hex.toLowerCase(); if (KEEP.has(h)) return hex; if (!seen.has(h)) seen.set(h, "#" + [0.76, 0.77, 0.88].map((k, i) => Math.round(parseInt(h.slice(1 + i * 2, 3 + i * 2), 16) * k).toString(16).padStart(2, "0")).join("")); return seen.get(h); };
  function dusk(root) {
    root.querySelectorAll("[fill],[stroke],[stop-color]").forEach((e) => { for (const a of ["fill", "stroke", "stop-color"]) { const v = e.getAttribute(a); if (v && /^#[0-9a-f]{6}$/i.test(v)) e.setAttribute(a, shade(v)); } });
  }

  // Touched, or brushed past: it swings, shines and rings once.
  function ring(d, sound, still) {
    sound?.play("glow");
    d.classList.remove("is-rung"); void d.offsetWidth; d.classList.add("is-rung");
    clearTimeout(d.rung); d.rung = setTimeout(() => d.classList.remove("is-rung"), still ? 900 : 1700);
  }
  ns.StreetLanterns = { on, lantern, post, posts, strings, dusk, ring, BOX };
})(window.MiftahGame || (window.MiftahGame = {}));
