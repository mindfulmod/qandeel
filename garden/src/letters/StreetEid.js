// Eid morning on the village street (2027-01-02). AM picked it, after the
// Ramadan lanterns. For the days of both Eids friends come to visit: they stand
// on the near lawn beside presents, a bowl of sweets and balloons tied to the
// fence, with flags beside the lesson gate. Everything answers a touch and goes
// back as it was. Nothing is counted, earned or lost.
// VillageStreet.js asks on() and calls the rest.
(function (ns) {
  const K = ns.VillageKit;
  if (!K) return;
  const { ink, line } = K;
  const on = () => /^eid-/.test(ns.LettersArt?.season?.() || "");
  const at = (x, y, k, body) => `<g transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) scale(${k})">${body}</g>`;
  const shadow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2f5c46" opacity=".3"/>`;
  const dark = (d, c) => `<path d="${d}" fill="${c}" opacity=".5"/>`;
  const CORAL = ["#ffa798", "#ee806f"], SKY = ["#96ecff", "#62cdf4"], GOLD = ["#ffe49a", "#f3c955"], LILAC = ["#e6d6f0", "#b49fcf"], GREEN = ["#b7e779", "#7fce54"];
  const PAPERS = [[...LILAC, "#f3c955"], [...CORAL, "#fffaf0"], [...SKY, "#ee806f"], [...GREEN, "#f3c955"], [...GOLD, "#ee806f"]];
  const STAR = "M0-9L2.6-3.2L9-2.6L4.2 1.6L5.6 8L0 4.6L-5.6 8L-4.2 1.6L-9-2.6L-2.6-3.2Z";

  // A present: its lid lifts and three stars look out.
  const gift = (i = 0) => { const [c, d, r] = PAPERS[i % PAPERS.length];
    return `${shadow(2, 1, 21, 4)}<g class="se-stars">${[[-13, -50, 0], [0, -62, 1], [13, -50, 2]].map(([x, y, n]) => `<g class="se-star" style="--n:${n}">${at(x, y, 1, `<path d="${STAR}" fill="${[GOLD, CORAL, SKY][n][0]}" ${ink(2.4)}/>`)}</g>`).join("")}</g>
      <rect x="-17" y="-26" width="34" height="27" rx="4" fill="${c}" ${ink(3)}/>${dark("M7-24H15.5V-.5H7Z", d)}<path d="M-2.3-24V-.6M2.3-24V-.6" ${line("#4a3620", 1.6)}/><path d="M0-25V-.6" fill="none" stroke="${r}" stroke-width="4"/>
      <g class="se-lid"><rect x="-20" y="-31" width="40" height="10" rx="4" fill="${c}" ${ink(3)}/>${dark("M8-29.5H18.5V-22.5H8Z", d)}<path d="M0-30V-22.4" fill="none" stroke="${r}" stroke-width="5"/><path d="M0-31Q-18-34-14-43Q-7-47 0-31Q7-47 14-43Q18-34 0-31Z" fill="${r}" ${ink(2.4)}/><path d="M-14-27H-6" ${line("#fffdf7", 2.4)}/></g>`; };
  // Three balloons on one knot; each floats by itself.
  const balloons = (first = 0) => `<ellipse cy="-102" rx="38" ry="48" fill="#fffaf0" fill-opacity="0"/>` + [[-17, -98, 1.05], [17, -84, 0.9], [5, -128, 0.9]].map(([x, y, k], i) => { const [c, d] = [CORAL, SKY, GOLD, GREEN, LILAC][(first + i) % 5];
    return `<g class="se-balloon" style="--n:${i}"><path d="M${x} ${y + 20 * k}Q${x / 2 - 4} ${y / 2} 0 0" fill="none" ${ink(1.6)}/>${at(x, y, k, `<ellipse rx="17" ry="20" fill="${c}" ${ink(3)}/>${dark("M7-17Q20 0 4 18Q12 0 7-17Z", d)}<path d="M-5 25H5L0 19Z" fill="${c}" ${ink(2.4)}/><path d="M-9-7Q-8-13-3-15" ${line("#fffdf7", 3)}/>`)}</g>`; }).join("") + `<path d="M-5 4L0 0L5 4" ${line("#4a3620", 2.4)}/>`;
  // A bowl of wrapped sweets; they hop when touched.
  const sweet = (x, y, [c, d], n) => `<g class="se-sweet" style="--n:${n}">${at(x, y, 1, `<path d="M-7 0L-14-5V5ZM7 0L14-5V5Z" fill="${d}" ${ink(2.4)}/><circle r="8" fill="${c}" ${ink(2.4)}/><path d="M-3.500-3Q-1-5.500 2-4.500" ${line("#fffdf7", 2.4)}/>`)}</g>`;
  const bowl = () => `${shadow(2, 1, 26, 5)}${[[-7, -37, LILAC], [9, -38, SKY], [-15, -27, CORAL], [1, -30, GREEN], [15, -27, GOLD]].map(([x, y, c], n) => sweet(x, y, c, n)).join("")}
    <path d="M-27-22H27Q25-2 11 0H-11Q-25-2-27-22Z" fill="#ffa06e" ${ink(3)}/>${dark("M13-20.500H25Q23-4 9-1.500Q16-11 13-20.500Z", "#e8743c")}<path d="M-19-14Q-10-10 0-14T18-14" ${line("#fffdf7", 2.4)}/>`;
  // A friend dressed for the day. Not the child's pet: nothing here finds it as one.
  const FRIENDS = [{ species: "cat", hue: 30, worn: ["bow"] }, { species: "bunny", hue: 330, worn: ["flower"] }, { species: "blob", hue: 95, worn: ["taqiyah"] }, { species: "chick", hue: 45, worn: ["bow"] }, { species: "cat", hue: 268, worn: ["taqiyah"] }, { species: "bunny", hue: 200, worn: ["bow"] }];
  const friend = (i = 0, stage = 1) => { const f = FRIENDS[i % FRIENDS.length];
    return `${shadow(0, -2, 34, 7)}<g class="se-friend">${ns.LettersArt.pet({ ...f, stage, size: 112, mood: "delighted" }).replace('class="art-pet"', `class="se-pet" x="-56" y="-114"`).replace(/<ellipse cy="66"[^>]*\/>/, "")}</g>`; };

  const KINDS = { friend: [[-60, -124, 120, 132], friend], gift: [[-26, -74, 52, 80], gift], balloons: [[-44, -154, 88, 164], balloons], bowl: [[-34, -56, 68, 62], bowl] };
  // Where they stand: [kind, which one, x, y, size, behind the pet?]. The party
  // is beside the pet's house, where a visit begins; the rest of the street has
  // a friend or a bunch of balloons at every other tree. Friends are the size of
  // the child's pet and stand low on the lawn, so it is never hidden behind them.
  function places(f, spots, gap, end, stage) {
    const out = [], home = spots.find((p) => p.id === "pet") || spots[0], deep = f.H - f.lane > 104;
    const near = f.lane + (deep ? 62 : 50), front = f.lane + (deep ? 84 : 58);
    out.push(["gift", 0, home.x - 112, f.base + 32, 1.25, 1], ["gift", 1, home.x - 72, f.base + 38, 1, 1], ["balloons", 0, home.x + gap / 2 + 26, f.base + 2, 1, 1],
      ["friend", 0, home.x + 44, near, 1, 0], ["friend", 1, home.x + gap / 2 + 76, near + 4, 1, 0], ["bowl", 0, home.x + 106, front, 1.15, 0], ["gift", 2, home.x + gap / 2 + 26, front + 4, 1.1, 0]);
    let n = 2;
    for (let i = 0; i <= spots.length; i += 1) { const x = end + gap * i, far = Math.abs(x - home.x - gap / 2);
      if (far < 20 || x < 60 || x > end + gap * spots.length - 60) continue;
      if (Math.round(far / gap) % 2) out.push(["friend", n, x - 30, near, 1, 0], ["gift", n + 1, x + 32, near + 14, 1.1, 0]);
      else out.push(["balloons", n, x + 14, f.base + 2, 1, 1], ["gift", n, x - 46, f.base + 84, 1.05, 0]);
      n += 1; }
    return out.map(([kind, i, x, y, k, back]) => ({ kind, x, y, k, back: !!back, box: KINDS[kind][0], body: KINDS[kind][1](i, stage) }));
  }

  // Flags beside the gate, leaving it clear.
  function strings(f) {
    if (f.W > f.H * 1.2) return ""; // a phone on its side: the sky holds the buttons
    const one = (x0, y0, x1, y1, first) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 30; let h = `<path d="M${x0} ${y0}Q${mx} ${my} ${x1} ${y1}" ${line("#70501b", 3)}/>`; const n = Math.max(4, Math.round(Math.abs(x1 - x0) / 24));
      for (let i = 0; i < n; i += 1) { const t = (i + 0.5) / n, u = 1 - t; h += at(u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1, 1, `<path d="M-10 0H10L0 21Z" fill="${["#ee806f", "#f3c955", "#7fce54", "#62cdf4", "#b49fcf"][(first + i) % 5]}" ${ink(2.4)}/><path d="M-5 4L-2 10" ${line("#fffdf7", 1.6)}/>`); } return h; };
    const reach = Math.max(96, f.W / 2 - 100 * f.gateK), y = f.gateY - 108;
    return `<g class="se-strings">${one(-12, y - 38, reach, y, 0)}${one(f.W - reach, y, f.W + 12, y - 38, 2)}</g>`;
  }

  const SOUND = { friend: "boing", gift: "pop", balloons: "rustle", bowl: "seed" };
  // Touched, or walked past: it answers once and settles back.
  function touch(d, sound) {
    sound?.play(SOUND[d.dataset.eid]);
    d.classList.remove("is-glad"); void d.offsetWidth; d.classList.add("is-glad");
    clearTimeout(d.glad); d.glad = setTimeout(() => d.classList.remove("is-glad"), 1800);
  }
  ns.StreetEid = { on, places, strings, touch, friend, gift, balloons, bowl };
})(window.MiftahGame || (window.MiftahGame = {}));
