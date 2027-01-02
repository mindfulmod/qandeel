// The village is a street the pet walks along (2027-01-01). AM asked for it:
// the lessons always in reach, and a pet that walks, not a page that swipes.
//
// The village screen itself still comes from LettersGame.renderVillage: its
// places, treasure, greeting and pointing hand. This file takes those pieces
// and stands them along a street:
//   - the lesson gate stands on a hill behind the street and never moves;
//   - a touch is handed to a way of walking (StreetWalk.js);
//   - when the pet arrives, the place gets its ordinary tap;
//   - coming back out, the pet stands where the child left it.
(function (ns) {
  const V = ns.VillageArt, K = ns.VillageKit, Game = ns.LettersGame;
  if (!V || !K || !Game || !ns.StreetWalk) return;
  const { ink, line, many, tuft, bloom, PINK, LILAC, SUN } = K;
  const KEY = "quran-trainer:letters:street";
  // In street order: [size, from its middle to its foot]. The day's practice
  // is next door to the pet's house, so both show where a visit begins.
  // Which places a child has is decided in GamePlaces.js.
  const PLACES = { friends: [1.08, 92], listen: [1.12, 92], draw: [1.15, 92], pet: [1.2, 101], daily: [1.08, 93], puzzle: [1.08, 92], books: [1.12, 92], words: [1.08, 92], garden: [1.08, 92] };
  // Where the pet stood before the toy chest was unpacked (2027-01-02).
  const MOVED = { practice: "friends", album: "pet", checkup: "daily", decorate: "garden", walk: "garden" };
  const GATE_FOOT = 105, GAP = 275, END = 40, PET = 118;
  const today = () => new Date().toDateString();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- size: scene units, so every drawing keeps its ink ----------
  function fit(w, h) {
    const short = h / w < 0.56; // a phone on its side
    const s = Math.min(h / (short ? 540 : 640), w / 396), H = h / s, tall = Math.max(0, H - 640);
    const base = short ? 428 : 492 + tall * 0.7;
    return { s, W: w / s, H, base, lane: base + 42, gateY: short ? 196 : 246 + tall * 0.42, gateK: short ? 0.98 : Math.min(1.34, 1.06 + tall * 0.0016), k: short ? 0.9 : Math.min(1.15, 1 + tall * 0.0008) };
  }

  // ---------- drawing ----------
  const put = (x, y, k, body) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})">${body}</g>`;
  const paving = (d, w) => `<path d="${d}" fill="none" stroke="#2f5c46" stroke-opacity=".3" stroke-width="${w + 9}"/><path d="${d}" fill="none" stroke="#c9bda4" stroke-width="${w}"/><path d="${d}" fill="none" stroke="#e5dcc8" stroke-width="${w - 6}"/><path d="${d}" fill="none" stroke="#fffaf0" stroke-width="${w - 16}" stroke-dasharray="17 6"/>`;
  const fence = (x0, x1, y) => { let h = `<path d="M${x0} ${y - 18}H${x1}M${x0} ${y - 8}H${x1}" fill="none" ${ink(7)}/><path d="M${x0} ${y - 18}H${x1}M${x0} ${y - 8}H${x1}" ${line("#fffaf0", 3)}/>`;
    for (let x = x0 + 6; x < x1; x += 19) h += `<path d="M${x - 5} ${y}V${y - 24}L${x} ${y - 30}L${x + 5} ${y - 24}V${y}Z" fill="#fffaf0" ${ink(2.4)}/><path d="M${x + 2} ${y - 22}V${y - 3}" ${line("#e5dcc8", 1.6)}/>`;
    return h; };
  const lawn = (w, y, c, edge) => { const d = `M-700 ${y}Q${w * 0.25} ${y - 15} ${w * 0.5} ${y - 3}T${w + 700} ${y - 5}`; return `<path d="${d}V2400H-700Z" fill="${c}"/><path d="${d}" fill="none" stroke="${edge}" stroke-width="4"/>`; };
  const tree = (kind, seed) => ns.DetailKit ? ns.DetailKit.tree({ kind, seed, detail: "full" }) : "";

  function hill(f, night) {
    const x = f.W / 2, y = f.gateY, d = `M${x - 340} ${y + 170}Q${x - 150} ${y - 4} ${x} ${y - 6}T${x + 340} ${y + 170}`;
    return `<path d="${d}V${f.H + 400}H${x - 340}Z" fill="${night ? "#4e9677" : "#a6e07a"}"/><path d="${d}" fill="none" stroke="${night ? "#7fce54" : "#c4ee90"}" stroke-opacity="${night ? 0.3 : 1}" stroke-width="5"/>
      <ellipse cx="${x}" cy="${y - 36}" rx="${134 * f.gateK}" ry="${104 * f.gateK}" fill="url(#vg-pool)" class="vg-pool"/>
      ${paving(`M${x} ${y + 2}Q${x - 46} ${y + 60} ${x + 10} ${y + 112}T${x} ${f.base + 20}`, 40)}`;
  }
  function ground(f, width, count, night) {
    const b = f.base, [back, front, edge] = night ? ["#3c7a60", "#4e9677", "#7fce5455"] : ["#93d86a", "#7fce54", "#c4ee90"];
    let trees = "";
    for (let i = -2; i <= count + 1; i += 1) { const x = END + GAP * i;
      trees += fence(x + 34, x + GAP - 34, b - 6) + put(x, b - 8, 1.1, tree(i % 2 ? "apple" : "blossom", 3 + i * 7)); }
    const grass = many(Array.from({ length: Math.ceil((width + 900) / 104) }, (_, i) => i), (i) => { const x = -450 + i * 104, y = b + 102 + (i * 37 % 64); return tuft(x, y, 1.1) + (i % 3 ? "" : bloom(x + 17, y - 4, ...[PINK, LILAC, SUN][i % 9 / 3 | 0], 2.8)); });
    return `${lawn(width, b - 24, back, edge)}${trees}${lawn(width, b + 6, front, edge)}${paving(`M-700 ${b + 36}H${width + 700}`, 60)}${grass}`;
  }

  // ---------- small things to meet on the way ----------
  const art = (box, body, s) => `<svg viewBox="${box.join(" ")}" width="${box[2] * s}" height="${box[3] * s}" aria-hidden="true">${body}</svg>`;
  const BALL = `<circle r="19" fill="#fffaf0" ${ink(4)}/><path d="M-19 0Q0-12 19 0Q0 12-19 0Z" fill="#ee806f" ${ink(2.4)}/><path d="M0-19V19" ${ink(2.4)}/><path d="M-10-10Q-6-14-1-14" ${line("#fffdf7", 3)}/>`;
  const PUDDLE = `<ellipse rx="44" ry="11" fill="#4bb4dd" ${ink(3)}/><ellipse cx="-4" cy="-2" rx="32" ry="6" fill="#96ecff"/><path d="M-22-3h14M6 1h12" ${line("#fffaf0", 3)}/>`;

  function mount(game, el, rig, back) {
    const stage = el.querySelector(".vg-stage"), old = el.querySelector(".vg-scene");
    const w = stage.clientWidth, h = stage.clientHeight;
    // In Ramadan the street is in its evening, with lanterns (StreetLanterns.js);
    // at Eid it is morning, with visitors (StreetEid.js).
    const Lamps = ns.StreetLanterns?.on() ? ns.StreetLanterns : null, Eid = ns.StreetEid?.on() ? ns.StreetEid : null, phase = Lamps ? "night" : ns.LettersArt?.dayPhase?.();
    const night = phase === "night", still = () => game.prefersReducedMotion();
    const f = fit(w, h), S = f.s, take = (q) => el.querySelector(q);
    const spots = Object.keys(PLACES).map((id) => ({ id, g: take(`.vg-spot[data-go="${id}"]`) })).filter((p) => p.g);
    const width = END * 2 + GAP * spots.length;
    spots.forEach((p, i) => { const [k, foot] = PLACES[p.id]; p.k = k * f.k; p.x = END + GAP * (i + 0.5); p.place = `translate(${p.x} ${(f.base + 10 - foot * p.k).toFixed(1)}) scale(${p.k.toFixed(3)})`; });

    // The pet stands where the child left it. A new day starts beside its house.
    const near = back?.day === today() && spots.find((p) => p.id === (MOVED[back.by] || back.by));
    const house = spots.find((p) => p.id === "pet") || spots[0];
    const pet = { x: clamp(near ? near.x + (Number(back.off) || 0) : house.x + GAP / 2 - 8, 36, width - 36), hop: 0, k: 1, dir: 1 };
    const halfway = (i) => END + GAP * i; // under a tree, between two places
    // Today's treasure (or tomorrow's bud) lies a few steps from the pet, so
    // it is seen at once wherever the pet stands.
    const lying = take(".vg-find, .vg-bud");
    let lieX = 0;
    if (lying) { const way = pet.x > width - 180 ? -1 : 1; lieX = pet.x + 128 * way; }

    const gate = take('.vg-spot[data-go="journey"]'), petG = take(".vg-pet"), fo = petG.querySelector("foreignObject");
    const box = ["x", "y", "width", "height"].map((a) => Number(fo.getAttribute(a)));
    const far = document.createElement("div"), world = document.createElement("div"), petEl = document.createElement("div");
    far.className = "vs-far"; world.className = "vs-world"; petEl.className = "vs-pet";
    far.innerHTML = `<svg viewBox="0 0 ${f.W} ${f.H}" width="${w}" height="${h}">${V.backdrop(f.W, f.H, { night, horizon: (f.gateY + 8) / f.H, phase })}${hill(f, night)}${(Lamps || Eid)?.strings(f) || ""}</svg>`;
    gate.setAttribute("transform", `translate(${f.W / 2} ${(f.gateY - GATE_FOOT * f.gateK).toFixed(1)}) scale(${f.gateK})`);
    far.firstChild.append(gate);
    // The street keeps the class the village's own code measures by.
    world.innerHTML = `<svg class="vg-scene" viewBox="0 0 ${width} ${f.H}" aria-label="Your garden village">${ground(f, width, spots.length, night)}</svg>`;
    const scene = world.firstChild;
    scene.style.cssText = `width:${width * S}px;height:${h}px`;
    spots.forEach((p) => { p.g.setAttribute("transform", p.place); scene.append(p.g); });
    if (Lamps) Lamps.dusk(scene);
    if (lying) { lying.setAttribute("transform", `translate(${lieX} ${f.lane - 20})`); scene.append(lying); }
    const shadow = document.createElement("div"); shadow.className = "vs-shadow"; shadow.innerHTML = art([-40, -8, 80, 16], `<ellipse rx="40" ry="8" fill="#2f5c46" opacity=".3"/>`, S);
    petEl.innerHTML = `<svg viewBox="${box.join(" ")}" width="${PET * S}" height="${PET * S * box[3] / box[2]}"></svg>`;
    petEl.firstChild.append(petG);
    world.append(shadow, petEl);
    stage.replaceChildren(far, world); old.remove();
    stage.classList.add("is-street"); stage.classList.toggle("is-evening", !!Lamps); stage.classList.toggle("is-eid", !!Eid);
    // The strings beside the gate take the place of the garland at the top.
    if (take(".sl-strings, .se-strings")) take(".lg-season")?.remove();

    // ---------- flowers, a puddle and a ball ----------
    const things = [];
    const thing = (kind, x, y, boxOf, body, k = 1) => { const d = document.createElement("div"); d.className = `vs-thing vs-${kind}`; d.innerHTML = art(boxOf, body, S * k); const t = { kind, x, y, d, ox: boxOf[0] * k, oy: boxOf[1] * k }; d.style.transform = `translate(${(x + t.ox) * S}px,${(y + t.oy) * S}px)`; world.insertBefore(d, shadow); things.push(t); return t; };
    for (let i = 0; i < spots.length * 2; i += 1) thing("bloom", END + GAP / 2 * i + 34, f.base + 76 + (i % 2) * 12, [-16, -34, 32, 36], `${tuft(0, 0, 1.2)}<g class="vs-petals">${bloom(0, -14, ...[PINK, SUN, LILAC][i % 3], 4.6)}</g>`);
    if (spots.length > 4) { const wet = [1, spots.length - 2].map(halfway).find((x) => Math.abs(x - lieX) > 60); if (wet) thing("puddle", wet, f.lane, [-48, -15, 96, 30], PUDDLE); }
    { const at = [halfway(spots.length > 4 ? 5 : 2) - 60, halfway(3) + 50].find((x) => Math.abs(x - lieX) > 60 && Math.abs(x - pet.x) > 60); if (at) Object.assign(thing("ball", at, f.lane - 16, [-22, -22, 44, 44], BALL), { home: at, v: 0, a: 0 }); }

    // Lantern posts stand in front of the lane, so they pass before the pet.
    if (Lamps) {
      Lamps.posts(f, width, GAP, END).forEach((p) => { const t = thing("lamp", p.x, p.y, Lamps.BOX, Lamps.post(p.i, p.i % 2 ? -1 : 1), p.k); world.append(t.d); });
      const held = document.createElement("div"); held.className = "vs-held"; held.innerHTML = art([-44, -8, 88, 78], `<g class="sl-swing">${Lamps.lantern(0)}</g>`, S * 0.9);
      held.style.cssText = `left:${(PET / 2 + 54 - 40) * S}px;top:${(PET * 0.93 - 66) * S}px`; petEl.append(held);
    }
    // Presents by the house and balloons stand behind the pet, the rest in front.
    Eid?.places(f, spots, GAP, END, game.petStage?.()).forEach((p) => { const t = thing("eid", p.x, p.y, p.box, p.body, p.k); t.d.dataset.eid = p.kind; if (!p.back) world.append(t.d); });

    // ---------- moving ----------
    let goal = null, busy = false, raf = 0, last = 0, stride = 0, cam = 0;
    const camFor = (x) => (width <= f.W ? (width - f.W) / 2 : clamp(x - f.W / 2, 0, width - f.W));
    const draw = () => {
      world.style.transform = `translate3d(${(-cam * S).toFixed(1)}px,0,0)`;
      petEl.style.transform = `translate3d(${((pet.x - PET / 2) * S).toFixed(1)}px,${((f.lane - PET * 0.93 - pet.hop) * S).toFixed(1)}px,0) scale(${pet.k.toFixed(3)})`;
      shadow.style.transform = `translate3d(${((pet.x - 40) * S).toFixed(1)}px,${((f.lane - 8) * S).toFixed(1)}px,0)`;
      shadow.style.opacity = pet.hop > 3 ? 0.4 : 1;
    };
    const meet = (dt) => { let moving = false;
      for (const t of things) { const d = Math.abs(t.x - pet.x);
        if (t.kind === "bloom" && !t.open && d < 34) { t.open = true; t.d.classList.add("is-open"); game.sound.play("rustle"); }
        if (t.kind === "lamp") { if (d < 30 && !t.in && goal) { t.in = true; Lamps.ring(t.d, null, still()); } else if (d > 70) t.in = false; }
        if (t.kind === "eid") { if (d < 34 && !t.in && goal) { t.in = true; if (t.d.dataset.eid === "friend") Eid.touch(t.d); } else if (d > 80) t.in = false; }
        if (t.kind === "puddle") { if (d < 26 && !t.in && goal) { t.in = true; game.sound.play("splash"); splash(t); } else if (d > 60) t.in = false; }
        if (t.kind === "ball") { if (d < 46 && goal && !t.hit) { t.hit = true; t.v = (t.x >= pet.x ? 1 : -1) * 420; game.sound.play("boing"); } else if (d > 80) t.hit = false;
          if (Math.abs(t.v) > 4) { moving = true; t.x += t.v * dt; t.a += t.v * dt * 3; t.v *= Math.exp(-dt * 1.7); const off = t.x - t.home; if (Math.abs(off) > 190 || t.x < 20 || t.x > width - 20) { t.x = clamp(t.home + Math.sign(off) * 190, 20, width - 20); t.v *= -0.7; }
            const up = Math.abs(Math.sin(t.a / 60)) * Math.min(26, Math.abs(t.v) * 0.1); t.d.style.transform = `translate(${(t.x + t.ox) * S}px,${(t.y + t.oy - up) * S}px) rotate(${t.a.toFixed(0)}deg)`; } } }
      return moving; };
    function splash(t) { if (still()) return;
      for (let i = 0; i < 7; i += 1) { const d = document.createElement("i"), a = -Math.PI * (i + 0.5) / 7, r = (46 + i % 2 * 18) * S, z = (7 + i % 3 * 3) * S; d.className = "vs-drop"; d.style.cssText = `width:${z}px;height:${z}px;left:${t.x * S}px;top:${t.y * S}px`; world.append(d);
        const go = d.animate?.([{ transform: "none" }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, offset: 0.5, easing: "ease-in" }, { transform: `translate(${Math.cos(a) * r * 1.5}px,8px)`, opacity: 0.3 }], { duration: 520, easing: "ease-out" }); if (go) go.onfinish = () => d.remove(); else d.remove(); } }
    function frame(now) {
      raf = 0; if (!el.isConnected) return;
      const dt = clamp((now - (last || now)) / 1000, 0, 0.12); last = now;
      const led = !busy && way.frame(now);
      if (goal && !busy) {
        const dx = goal.x - pet.x, d = Math.abs(dx), step = (goal.lead ? Math.min(330, 90 + d * 1.6) : 250) * dt;
        if (d <= Math.max(step, goal.lead ? 10 : 0.5)) { const g = goal; if (!g.lead) pet.x = g.x; goal = null; rig?.walk?.(0); g.then?.(); }
        else { pet.x += Math.sign(dx) * step; pet.dir = Math.sign(dx); rig?.walk?.(pet.dir); stride += step; if (stride > 92) { stride = 0; game.sound.play("click"); } }
      }
      const to = camFor(pet.x); cam += (to - cam) * (1 - Math.exp(-dt * 5)); if (Math.abs(to - cam) < 0.3) cam = to;
      const rolling = meet(dt); draw();
      if (goal || busy || led || rolling || cam !== to) kick(); else last = 0;
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const keep = () => { const p = [...spots].sort((a, b) => Math.abs(a.x - pet.x) - Math.abs(b.x - pet.x))[0]; if (p) game.saveJSON(KEY, { by: p.id, off: Math.round(pet.x - p.x), day: today() }); };
    const tween = (ms, go) => new Promise((done) => { let t0 = 0; const run = (t) => { if (!el.isConnected) return; t0 ||= t; const k = still() ? 1 : Math.min(1, (t - t0) / ms); go(k); draw(); if (k < 1) requestAnimationFrame(run); else done(); }; requestAnimationFrame(run); });

    // ---------- arriving ----------
    const passing = new WeakSet();
    // The place gets its ordinary tap: LettersGame decides what happens next.
    const press = (g) => { passing.add(g); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); passing.delete(g); };
    async function arrive(g) {
      if (busy || !g.isConnected) return;
      busy = true; way.cancel(); rig?.walk?.(0); keep();
      const inside = g.matches(".vg-spot") && g.getAttribute("aria-disabled") !== "true";
      press(g);
      if (inside) { const p = spots.find((q) => q.g === g), x0 = pet.x, to = g === gate ? x0 : p.x; if (Math.abs(to - x0) < 130) await tween(240, (k) => { pet.x = x0 + (to - x0) * k; pet.hop = Math.sin(k * Math.PI / 2) * 24; pet.k = 1 - 0.35 * k; }); }
      // Still here: nothing opened (a treasure).
      setTimeout(() => { if (!el.isConnected) return; Object.assign(pet, { hop: 0, k: 1 }); busy = false; draw(); }, inside ? 700 : 420);
    }
    // To the lessons from anywhere: one leap up the hill.
    async function leap() {
      if (busy) return;
      busy = true; way.cancel(); goal = null; rig?.walk?.(0); keep(); game.sound.play("boing");
      const x0 = pet.x, to = cam + f.W / 2, up = f.lane - f.gateY - 2; petEl.classList.add("is-leaping");
      await tween(620, (k) => { pet.x = x0 + (to - x0) * k; pet.hop = up * k + Math.sin(k * Math.PI) * 120; pet.k = 1 - 0.4 * k; });
      press(gate);
      setTimeout(() => { if (!el.isConnected) return; Object.assign(pet, { x: x0, hop: 0, k: 1 }); petEl.classList.remove("is-leaping"); busy = false; draw(); }, 900);
    }

    // ---------- what a way of walking can ask for ----------
    const hello = (g) => { if (!still()) g.querySelector(".vg-spot-in")?.animate?.([{ transform: "none" }, { transform: "translateY(-7px) scale(1.04)" }, { transform: "none" }], { duration: 420, easing: "ease-out" }); game.sound.play("pop"); };
    const door = (p) => p.x + (pet.x >= p.x ? 1 : -1) * 62; // beside it, never in front of it
    const street = {
      get petX() { return pet.x; },
      get still() { return still(); },
      xAt: (screenX) => screenX / S + cam,
      walkTo(x, then = null, lead = false) {
        if (busy) return;
        const to = clamp(x, 36, width - 36);
        if (still()) { pet.x = to; cam = camFor(to); petEl.getAnimations?.().forEach((a) => a.cancel()); petEl.animate?.([{ opacity: 0 }, { opacity: 1 }], 260); meet(0); draw(); then?.(); return; }
        goal = { x: to, then, lead }; kick();
      },
      goTo(g, always = false) {
        if (g === gate) return leap();
        const p = spots.find((q) => q.g === g);
        // A place that only peeps in at the edge: walk up and look first. Else a
        // child who wants to go further is pulled into every house on the way.
        if (p && !always && width > f.W && Math.abs(p.x - cam - f.W / 2) > f.W / 2 - 24) return street.walkTo(door(p), () => hello(g));
        if (Math.abs((p ? p.x : lieX) - pet.x) < (p ? 90 : 60)) return arrive(g);
        street.walkTo(p ? door(p) : lieX - (pet.x < lieX ? 1 : -1) * 46, () => arrive(g));
      },
      // The street glides to a place and the pet stays put; null gives it back.
      async look(to, ms = 800) {
        if (to === null) { busy = false; kick(); return; }
        busy = true; goal = null; rig?.walk?.(0);
        const from = cam, end = camFor(to);
        await tween(ms, (k) => { cam = from + (end - from) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2); });
      },
      stop() { if (goal) { goal = null; rig?.walk?.(0); } },
      next(dir) { const p = spots.filter((q) => (q.x - pet.x) * dir > 70).sort((a, b) => Math.abs(a.x - pet.x) - Math.abs(b.x - pet.x))[0]; return p ? { x: p.x, door: p.x - dir * 62, g: p.g } : null; },
      ring(x) { const d = document.createElement("i"); d.className = "vs-ring"; d.style.cssText = `width:${46 * S}px;height:${22 * S}px;left:${(x - 23) * S}px;top:${(f.lane - 11) * S}px`; world.append(d); setTimeout(() => d.remove(), 600); game.sound.play("seed"); },
    };
    const way = (ns.StreetWalk.ways[ns.StreetWalk.use] || ns.StreetWalk.ways.tap)(street);

    // ---------- touch ----------
    const read = (e, spot = null) => { const left = stage.getBoundingClientRect().left; return { id: e.pointerId, screenX: e.clientX - left, x: street.xAt(e.clientX - left), spot, t: performance.now() }; };
    stage.addEventListener("pointerdown", (e) => {
      if (busy || e.button > 0) return;
      // The side of a hand is far wider than a fingertip.
      if (e.pointerType === "touch" && Math.max(e.width || 0, e.height || 0) > 80) return;
      if (e.target.closest?.(".vg-pet")) return;
      const lamp = e.target.closest?.(".vs-lamp"); if (lamp) { Lamps.ring(lamp, game.sound, still()); return; }
      const treat = e.target.closest?.(".vs-eid"); if (treat) { Eid.touch(treat, game.sound); return; }
      way.down(read(e, e.target.closest?.(".vg-spot, .vg-find, .vg-bud") || null)); kick();
    });
    const signal = game.screenListeners?.signal;
    window.addEventListener("pointermove", (e) => way.move(read(e)), { signal });
    window.addEventListener("pointerup", (e) => { way.up(read(e)); }, { signal });
    window.addEventListener("pointercancel", () => way.cancel(), { signal });
    // A tap already spoke when the finger landed. A click with no finger (a
    // keyboard, a switch, VoiceOver) walks there too.
    stage.addEventListener("click", (e) => {
      const g = e.target.closest?.(".vg-spot, .vg-find, .vg-bud");
      if (!g || passing.has(g)) return;
      e.stopPropagation(); e.preventDefault();
      if (!e.detail && !busy) street.goTo(g, true);
    }, { capture: true });

    // A turned or resized screen is laid out again around the same spot.
    let settle = 0;
    const resized = () => { clearTimeout(settle); settle = setTimeout(() => { if (el.isConnected && stage.clientWidth && (Math.abs(stage.clientWidth - w) > 2 || Math.abs(stage.clientHeight - h) > 60)) { keep(); game.renderVillage(); } }, 260); };
    window.addEventListener("resize", resized, { signal });

    cam = camFor(pet.x); things.forEach((t) => { if (t.kind === "bloom" && Math.abs(t.x - pet.x) < 34) { t.open = true; t.d.classList.add("is-open"); } }); draw();
    el.street = { street, pet, spots, gate, width, fit: f, get cam() { return cam; }, get busy() { return busy; } };
  }

  const render = Game.prototype.renderVillage;
  Game.prototype.renderVillage = function (...args) {
    // The pet's rig is made inside; keep hold of it to walk the pet.
    let rig = null; const own = this.petLife;
    this.petLife = (...a) => (rig = own.apply(this, a));
    let el; try { el = render.apply(this, args); } finally { delete this.petLife; }
    const stage = el?.querySelector?.(".vg-stage");
    if (stage?.clientWidth && stage.clientHeight) mount(this, el, rig, this.loadJSON(KEY, null));
    return el;
  };
  ns.VillageStreet = { fit, PLACES };
})(window.MiftahGame || (window.MiftahGame = {}));
