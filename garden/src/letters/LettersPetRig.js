// Companion animation for the child's pet: gaze, reach, hop, inspect, ponder
// and wave, layered onto the existing pet art through data-rig wrapper groups.
// Presentation only: it never decides answers, scores, rewards or progress,
// and it only ever looks at things the child touched, never at a correct choice.
(function (ns) {
  // Pivots in each pet's own SVG units. Animals share one 420×470 frame.
  const ANIMAL = {
    unit: 1, eye: [210, 186], gaze: [13, 15], head: [210, 292], tilt: 8, shift: 9,
    ground: [210, 420], lean: 3.5, hop: 40,
    ears: { L: [150, 150], R: [270, 150] },
    arms: { L: { at: [154, 282], rest: [170, 345] }, R: { at: [266, 282], rest: [250, 345] } },
  };
  // `style` gives each species its own celebration, wave and idle fidget:
  // Mina double-bounces and twitches an ear, Rafi stomps and sways, Lumi flaps
  // and bobs, the blob squishes and wobbles.
  const SPECIES = {
    mina: { ...ANIMAL, style: 'bounce' },
    rafi: { ...ANIMAL, style: 'stomp', ears: { L: [130, 140], R: [290, 140] },
      arms: { L: { at: [142, 280], rest: [96, 364] }, R: { at: [278, 280], rest: [324, 364] } } },
    lumi: { ...ANIMAL, style: 'flap', eye: [210, 188], gaze: [14, 17], head: [210, 250], tilt: 5, shift: 6, ears: null,
      arms: { L: { at: [112, 205], rest: [70, 300] }, R: { at: [308, 205], rest: [350, 300] } } },
    // Blob pets: the face slides inside the body; two short arms wave and reach.
    blob: { unit: 1 / 3, style: 'squish', eye: [0, -4], blinkY: 0, cssBlink: true, gaze: [3, 3], head: [0, 40], tilt: 0, shift: 3,
      ground: [0, 66], lean: 3, hop: 13, ears: { L: [-17, -34], R: [17, -34] },
      arms: { L: { at: [-38, 14], rest: [-52, 26] }, R: { at: [38, 14], rest: [52, 26] } },
      // The arm sits behind the body, so a wave swings out beside it, not up past it.
      wave: { at: -74, swing: 24, out: 8 }, loose: { at: [0, -42], drag: 1.3 } },
  };
  // The animals on the round pet's body (2026-12-31): its joints, their own
  // manners. `loose` is what trails behind a move: a leaf, a tail, a scut.
  Object.assign(SPECIES, {
    bunny: { ...SPECIES.blob, style: 'bounce', flare: -0.6, loose: { at: [46, 38], drag: 0.7 } },
    cat: { ...SPECIES.blob, style: 'swish', loose: { at: [36, 42], drag: 1 } },
    chick: { ...SPECIES.blob, style: 'flap', loose: { at: [0, -38], drag: 1.4 } },
    dragon: { ...SPECIES.blob, style: 'soar', loose: { at: [32, 44], drag: 0.8 }, wings: { L: [-37, 2], R: [37, 2] } },
  });
  const CHEER_MS = { bounce: 820, stomp: 740, flap: 820, squish: 720, swish: 820, soar: 900 };
  // Celebration keyframes per style: squash `sq`, `hop` (in units of the
  // species hop height), body `lean`, arm angles and ear flare.
  function cheerPose(style, t, still) {
    const g = {};
    if (style === 'bounce') {
      if (t < 120) g.sq = 0.9;
      else if (t < 360) Object.assign(g, { sq: 1.05, hop: 0.85, arms: 38, ear: 14 });
      else if (t < 470) Object.assign(g, { sq: 0.92, arms: 30 });
      else if (t < 680) Object.assign(g, { sq: 1.03, hop: 0.5, arms: 38, ear: 10 });
      else g.sq = 0.95;
    } else if (style === 'stomp') {
      if (t < 200) Object.assign(g, { sq: 1.03, lean: 4 });
      else if (t < 320) Object.assign(g, { sq: 0.86, lean: -2, arms: 20 });
      else if (t < 580) Object.assign(g, { sq: 1.04, hop: 0.45, arms: still ? 30 : 30 + 8 * Math.sin(t / 130) });
      else g.sq = 0.92;
    } else if (style === 'flap') {
      if (t < 150) g.sq = 0.9;
      else if (t < 650) Object.assign(g, { sq: 1.05, hop: 0.65, arms: still ? 40 : 30 + 14 * Math.sin(t / 135) });
      else g.sq = 0.94;
    } else if (style === 'swish') {
      // The cat: one light leap, then the tail says the rest.
      if (t < 130) g.sq = 0.9;
      else if (t < 370) Object.assign(g, { sq: 1.06, hop: 0.9, arms: 45, ear: 6, loose: -16 });
      else if (t < 480) Object.assign(g, { sq: 0.93, loose: 14 });
      else Object.assign(g, { lean: still ? 0 : 3 * Math.sin((t - 480) / 60), loose: still ? 0 : 16 * Math.sin((t - 480) / 60) });
    } else if (style === 'soar') {
      // The dragon: up, two wing beats to stay there, down softly.
      if (t < 150) Object.assign(g, { sq: 0.9, wings: -12 });
      else if (t < 700) Object.assign(g, { sq: 1.04, hop: 1.05, arms: 40, wings: still ? 14 : 8 + 22 * Math.sin(t / 58), loose: 10 });
      else g.sq = 0.95;
    } else {
      if (t < 150) g.sq = 0.88;
      else if (t < 400) Object.assign(g, { sq: 1.06, hop: 1, arms: 62 });
      else if (t < 520) Object.assign(g, { sq: 0.91, arms: 40 });
      else g.sq = 1.02;
    }
    return g;
  }
  // Asleep (2027-01-01): a pressed-flat eye left a white slit under an open
  // smile, which looked more like fainting than sleep. While it dozes the eyes
  // and mouth give way to two closed lids and a small quiet mouth, measured
  // from the pet's own face, so every kind gets them in the right place.
  const INK = '#4a3620', NS = 'http://www.w3.org/2000/svg';
  function sleepFace(svg, blink) {
    const whites = [...blink.querySelectorAll('.eye-white, .art-eyes > g > ellipse')];
    if (whites.length !== 2) return null;
    const n = (el, a) => Number(el.getAttribute(a)), line = (d, w, parent, next, ink = INK) => {
      const p = document.createElementNS(NS, 'path');
      for (const [k, v] of Object.entries({ class: 'rig-asleep', d, fill: 'none', 'stroke-width': w, 'stroke-linecap': 'round' })) p.setAttribute(k, v);
      p.style.stroke = ink;
      parent.insertBefore(p, next); return p;
    };
    // The bird's face is dark and its beak stands between the eyes: light, shorter lids.
    const bird = svg.dataset.rigSpecies === 'lumi', lid = bird ? 'var(--highlight)' : INK, reach = bird ? 0.66 : 0.84;
    const wide = n(whites[0], 'rx'), w = (wide * 0.29).toFixed(1);
    const added = whites.map(e => { const x = n(e, 'cx'), y = n(e, 'cy') + n(e, 'ry') * 0.3, a = wide * reach;
      return line(`M${x - a} ${y}Q${x} ${y + a * 0.95} ${x + a} ${y}`, w, blink.parentNode, blink.nextSibling, lid); });
    const hidden = [blink];
    // A beak closes: only what is open behind it goes. A mouth becomes a small line.
    const art = svg.querySelector('.art-mouth'), open = svg.querySelectorAll('.mouth-fill:not(.mouth-o), .tongue');
    const beak = bird || svg.dataset.rigKind === 'chick';
    if (beak && art) { if (art.children.length > 2) hidden.push(art.children[0]); }
    else if (beak) hidden.push(...open);
    else {
      const from = art ? [...art.children] : [...open], box = from[0]?.getBBox?.();
      if (box?.width) { const x = box.x + box.width / 2, y = box.y + 1, a = wide * 0.34, at = from[0].parentNode;
        added.push(line(`M${x - a} ${y}Q${x} ${y + a * 0.9} ${x + a} ${y}`, w, at, from[0])); hidden.push(...from); }
    }
    return on => { hidden.forEach(e => { e.style.display = on ? 'none' : ''; }); added.forEach(e => { e.style.display = on ? '' : 'none'; }); };
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deg = r => r * 180 / Math.PI;
  const wrap = a => ((a + 540) % 360) - 180;

  function attach(host, { reducedMotion = () => false } = {}) {
    if (!host) return null;
    let svg = null, asleep = null, shut = false, P = {}, cfg = SPECIES.blob, alive = true, frame = null, nap = null, last = 0;
    const sp = (x = 0) => ({ x, v: 0 });
    const S = { lx: sp(), ly: sp(), head: sp(), hx: sp(), hy: sp(), lean: sp(), hop: sp(), sq: sp(1),
      earL: sp(), earR: sp(), armL: sp(), armR: sp(), reachL: sp(), reachR: sp(), brow: sp(), browTilt: sp(), o: sp(), loose: sp(), wing: sp() };
    let walking = null, look = null, reach = null, act = null, wander = null, wanderAt = 0, blinkAt = 0, fidgetAt = 0, inited = false;

    function bind() {
      const next = host.querySelector('svg');
      if (next === svg) return !!svg;
      svg = next; P = {}; written = {}; asleep = null; shut = false;
      if (!svg) return false;
      svg.querySelectorAll('[data-rig]').forEach(el => { (P[el.dataset.rig] ||= []).push(el); });
      cfg = SPECIES[svg.dataset.rigKind] || SPECIES[svg.dataset.rigSpecies] || SPECIES.blob;
      if (!inited) { S.lx.x = cfg.eye[0]; S.ly.x = cfg.eye[1] + 600 * cfg.unit; inited = true; }
      return true;
    }
    const toSvg = (x, y) => {
      const m = svg?.getScreenCTM?.();
      if (!m) return null;
      const p = new DOMPoint(x, y).matrixTransform(m.inverse());
      return [p.x, p.y];
    };
    function resolve(target) {
      if (!target) return null;
      if (typeof target === 'function') target = target();
      if (!target) return null;
      if (target.getBoundingClientRect) {
        if (!target.isConnected) return null;
        const r = target.getBoundingClientRect();
        if (!r.width && !r.height) return null;
        return toSvg(r.left + r.width / 2, r.top + r.height / 2);
      }
      return Number.isFinite(target.x) ? toSvg(target.x, target.y) : null;
    }
    // Short inner steps keep the springs true when a slow phone drops frames.
    const step = (s, goal, k, d, dt, snap) => {
      if (snap) { s.x = goal; s.v = 0; return; }
      const n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n;
      for (let i = 0; i < n; i += 1) { s.v += (k * (goal - s.x) - d * s.v) * h; s.x += s.v * h; }
    };
    // An unchanged pose is not written again, so a resting pet costs no repaint.
    let written = {};
    const set = (name, value) => { if (!P[name] || written[name] === value) return; written[name] = value; P[name].forEach(el => el.setAttribute('transform', value)); };

    function tick(now) {
      frame = null;
      if (!alive) return;
      if (!host.isConnected) return destroy();
      if (!bind()) { frame = requestAnimationFrame(tick); return; }
      // A pet that is scrolled away, hidden or zero-sized naps instead of animating.
      if (!onScreen()) { last = 0; nap = setTimeout(() => { nap = null; kick(); }, 400); return; }
      const still = !!reducedMotion();
      const focused = !!host.closest?.('[data-attention="learn"]');
      const dt = Math.min(0.1, Math.max(0, (now - (last || now)) / 1000)); last = now;
      const u = cfg.unit, [ex, ey] = cfg.eye;
      if (act && act.ms == null) act.ms = CHEER_MS[cfg.style] || 700;
      const t = act ? now - act.t0 : 0;
      if (act && t > act.ms) { const done = act.done; act = null; done?.(); }
      const g = { head: null, hy: 0, lean: null, hop: 0, sq: 1, armL: 0, armR: 0, brow: 0, browTilt: 0, o: 0, ear: 0, loose: 0, wings: 0, reach: null, reachBoth: 0 };

      // Where to look: an action's target, the held object, or a calm glance.
      let tgt = null;
      if (act?.at) tgt = resolve(act.at);
      if (!tgt && look) { tgt = resolve(look); if (tgt) { g.o = 1; g.brow = -6; } }
      if (!tgt && focused) tgt = [ex, ey + 600 * u];
      if (!tgt) {
        if (!wander || now > wanderAt) {
          const r = Math.random();
          wander = r < 0.7 ? [ex, ey + 600 * u] : [ex + (r < 0.85 ? -1 : 1) * 140 * u, ey - 20 * u];
          wanderAt = now + 5500 + Math.random() * 3000;
        }
        tgt = wander;
      }
      if (reach) { const r = resolve(reach); if (r) g.reach = r; }

      if (act?.kind === 'cheer') {
        const c = cheerPose(cfg.style, t, still);
        g.sq = c.sq ?? 1; g.hop = -(c.hop || 0) * cfg.hop; g.armL = c.arms || 0; g.armR = -(c.arms || 0); g.ear = c.ear || 0; g.loose = c.loose || 0; g.wings = c.wings || 0;
        if (c.lean != null) g.lean = c.lean;
        g.o = 0;
      } else if (act?.kind === 'wake') {
        // Eyes open slowly, a stretch, then a look at the child.
        g.sq = t < 500 ? 0.94 : t < 800 ? 1.05 : 1; g.armL = t > 450 && t < 900 ? 30 : 0; g.armR = -g.armL;
        tgt = [ex, ey + 600 * u];
      } else if (act?.kind === 'yawn') {
        // v97: a sleepy night yawn — mouth wide, a slow stretch, head back.
        const k = Math.sin(Math.min(1, t / 1400) * Math.PI);
        g.o = k; g.sq = 1 + 0.05 * k; g.hy = -4 * u * k; g.armL = cfg.arms ? 40 * k : 0; g.armR = -g.armL;
        tgt = [ex, ey - 400 * u];
      } else if (act?.kind === 'doze') {
        // 2026-10-13: asleep while the child is away — head nods a little to
        // one side, slow deep breaths, eyes shut. wake() ends it.
        g.head = cfg.tilt * 0.6; g.hy = 6 * u; g.sq = still ? 1 : 0.975 + 0.025 * Math.sin(now / 900);
        tgt = [ex, ey + 600 * u];
      } else if (act?.kind === 'inspect') {
        g.hy = 12 * u; g.reachBoth = 0.6; g.reach = tgt; g.brow = -8;
      } else if (act?.kind === 'ponder') {
        // Curious, never sad (v57): head tilts, ears PERK up (drooping ears
        // read as sadness in cartoon body language), eyes look up to think.
        g.head = -cfg.tilt; g.browTilt = 1; g.ear = 6; tgt = [ex - 160 * u, ey - 220 * u];
      } else if (act?.kind === 'wave') {
        // Two and a half clear beats, easing in: one slow swing read as a twitch.
        const swing = still ? 0 : Math.sin(Math.max(0, t - 180) / 88) * Math.min(1, t / 260);
        g.loose = 6 * swing; g.wings = 8 * swing;
        if (cfg.wave) g.lean = still ? 0 : -cfg.lean * 0.7;
        if (cfg.style === 'flap' && !cfg.wave) { g.armL = 35 + 25 * swing; g.armR = -g.armL; }
        else if (!cfg.arms) g.lean = cfg.lean * 1.4 * swing;
        else if (cfg.wave) { g.armR = cfg.wave.at + cfg.wave.swing * swing; g.out = cfg.wave.out; }
        else g.armR = -105 + 20 * swing;
        g.hy = -4 * u; tgt = [ex, ey + 600 * u];
      } else if (walking && !act) {
        // Travel gait per species; the pet looks where it is going.
        const ph = now / ({ bounce: 300, stomp: 340, flap: 220, squish: 280, swish: 300, soar: 320 }[cfg.style] || 300), s = Math.abs(Math.sin(ph * Math.PI));
        tgt = [ex + walking.dir * 300 * u, ey + 200 * u];
        if (!still) {
          if (cfg.style === 'stomp') { g.lean = 3 * Math.sin(ph * Math.PI); g.hop = -s * 0.12 * cfg.hop; g.sq = 1 - (1 - s) * 0.05; }
          else if (cfg.style === 'flap') { g.hop = -(0.3 + 0.1 * s) * cfg.hop; g.armL = 30 + 25 * Math.sin(ph * 2 * Math.PI); g.armR = -g.armL; g.lean = walking.dir * 2; }
          else if (cfg.style === 'squish' || cfg.style === 'swish' || cfg.style === 'soar') { g.loose = 8 * Math.sin(ph * Math.PI); g.wings = cfg.wings ? 10 * s : 0; g.sq = 0.92 + 0.12 * s; g.hop = -s * 0.2 * cfg.hop; g.lean = walking.dir * 2; }
          else { g.hop = -s * 0.35 * cfg.hop; g.sq = 1 + (s - 0.5) * 0.06; g.lean = walking.dir * 2; }
        }
      } else if (!act && !look && !still && !focused) {
        // Idle fidgets every few seconds keep the pet alive between moments.
        if (!fidgetAt) fidgetAt = now + 9000 + Math.random() * 5000;
        const f = now - fidgetAt;
        if (f > 600) fidgetAt = now + 10000 + Math.random() * 5000;
        else if (f > 0) {
          const pulse = Math.sin(f / 600 * Math.PI);
          if (cfg.style === 'bounce') { g.ear = 12 * pulse; g.loose = cfg.loose ? 8 * Math.sin(f / 600 * Math.PI * 4) : 0; }
          else if (cfg.style === 'swish') g.loose = 13 * Math.sin(f / 600 * Math.PI * 2);
          else if (cfg.style === 'soar') g.wings = 12 * pulse;
          else if (cfg.style === 'flap') g.hy = -6 * u * pulse;
          else if (cfg.style === 'stomp') g.lean = 2.5 * Math.sin(f / 600 * Math.PI * 2);
          else g.sq = 1 - 0.05 * Math.sin(f / 600 * Math.PI * 3);
        }
      }

      const dx = tgt[0] - ex, dy = tgt[1] - ey;
      if (g.head == null) g.head = clamp(dx * 0.025 / u, -cfg.tilt, cfg.tilt);
      if (g.lean == null) g.lean = still ? 0 : clamp(dx * 0.012 / u, -cfg.lean, cfg.lean);
      if (act?.kind === 'inspect') g.lean = still ? 0 : clamp(dx * 0.03 / u, -cfg.lean * 1.6, cfg.lean * 1.6);
      const hx = clamp(dx * 0.035, -cfg.shift, cfg.shift);
      const hy = g.hy + clamp(dy * 0.018, -4 * u, 7 * u);

      // Arms: rotate each limb from its shoulder toward the reach target.
      for (const side of ['L', 'R']) {
        const arm = cfg.arms?.[side];
        let goal = g['arm' + side], push = side === 'R' ? g.out || 0 : 0;
        if (arm && g.reach && (g.reachBoth || (side === 'L' ? g.reach[0] < ex : g.reach[0] >= ex))) {
          const rest = Math.atan2(arm.rest[1] - arm.at[1], arm.rest[0] - arm.at[0]);
          const want = Math.atan2(g.reach[1] - arm.at[1], g.reach[0] - arm.at[0]);
          goal = clamp(wrap(deg(want - rest)), -75, 75) * (g.reachBoth || 0.85);
          push = 10 * u;
        }
        step(S['arm' + side], goal, 170, 19, dt, still);
        step(S['reach' + side], push, 170, 19, dt, still);
      }
      step(S.lx, tgt[0], 320, 34, dt, still); step(S.ly, tgt[1], 320, 34, dt, still);
      step(S.head, g.head, 120, 15, dt, still); step(S.hx, hx, 120, 15, dt, still); step(S.hy, hy, 120, 15, dt, still);
      step(S.lean, g.lean, 70, 13, dt, still);
      step(S.hop, still ? 0 : g.hop, 260, 22, dt, still); step(S.sq, still ? 1 : g.sq, 320, 17, dt, still);
      if (cfg.flare) g.ear *= cfg.flare;
      step(S.earL, g.ear - S.head.x * 0.8 + S.hop.v * 0.02, 95, 7, dt, still);
      step(S.earR, -g.ear - S.head.x * 0.8 - S.hop.v * 0.02, 80, 6.5, dt, still);
      if (cfg.loose) step(S.loose, g.loose - S.lean.x * 1.5 * cfg.loose.drag + clamp(S.hop.v * 0.05, -12, 12) * cfg.loose.drag, 110, 8, dt, still);
      if (cfg.wings) step(S.wing, g.wings, 300, 20, dt, still);
      step(S.brow, g.brow, 200, 20, dt, still); step(S.browTilt, g.browTilt, 200, 20, dt, still);
      step(S.o, g.o, 260, 24, dt, still);

      // Apply. Every target is a dedicated wrapper, so existing CSS poses still work.
      const [gx, gy] = cfg.ground, sy = S.sq.x, sx = 1 + (1 - sy) * 0.8;
      const breathe = still || cfg.cssBlink ? 1 : 1 + Math.sin(now / 950) * (focused ? 0.004 : 0.008);
      set('root', `translate(0 ${S.hop.x.toFixed(2)}) rotate(${S.lean.x.toFixed(2)} ${gx} ${gy}) translate(${gx} ${gy}) scale(${(sx * (2 - breathe)).toFixed(4)} ${(sy * breathe).toFixed(4)}) translate(${-gx} ${-gy})`);
      const [px, py] = cfg.head;
      set('head', `translate(${S.hx.x.toFixed(2)} ${S.hy.x.toFixed(2)}) rotate(${S.head.x.toFixed(2)} ${px} ${py})`);
      if (cfg.ears) {
        set('earL', `rotate(${S.earL.x.toFixed(2)} ${cfg.ears.L[0]} ${cfg.ears.L[1]})`);
        set('earR', `rotate(${S.earR.x.toFixed(2)} ${cfg.ears.R[0]} ${cfg.ears.R[1]})`);
      }
      if (cfg.loose) set('loose', `rotate(${S.loose.x.toFixed(2)} ${cfg.loose.at[0]} ${cfg.loose.at[1]})`);
      if (cfg.wings) { set('wingL', `rotate(${S.wing.x.toFixed(2)} ${cfg.wings.L[0]} ${cfg.wings.L[1]})`); set('wingR', `rotate(${(-S.wing.x).toFixed(2)} ${cfg.wings.R[0]} ${cfg.wings.R[1]})`); }
      for (const side of ['L', 'R']) {
        const arm = cfg.arms?.[side];
        if (!arm) continue;
        const a = S['arm' + side].x, rad = Math.atan2(arm.rest[1] - arm.at[1], arm.rest[0] - arm.at[0]) + a * Math.PI / 180;
        const push = S['reach' + side].x;
        set('arm' + side, `translate(${(Math.cos(rad) * push).toFixed(2)} ${(Math.sin(rad) * push).toFixed(2)}) rotate(${a.toFixed(2)} ${arm.at[0]} ${arm.at[1]})`);
      }
      const lx = S.lx.x - (ex + S.hx.x), ly = S.ly.x - (ey + S.hy.x), dist = Math.hypot(lx, ly) || 1, k = Math.min(1, dist / (220 * u));
      set('gaze', `translate(${(lx / dist * k * cfg.gaze[0]).toFixed(2)} ${(ly / dist * k * cfg.gaze[1]).toFixed(2)})`);
      let blink = 1;
      if (act?.kind === 'wake') blink = t < 350 ? 0.08 : Math.min(1, 0.08 + (t - 350) / 220 * 0.92);
      else if (act?.kind === 'doze') blink = 0.08;
      else if (act?.kind === 'yawn') blink = Math.max(0.08, 1 - Math.sin(Math.min(1, t / 1400) * Math.PI) * 0.92);
      else if (!still && !act && !cfg.cssBlink) {
        if (!blinkAt || now > blinkAt + 140) blinkAt = now + 2600 + Math.random() * 2600;
        else if (now > blinkAt) blink = Math.max(0.08, Math.abs(now - blinkAt - 70) / 70);
      }
      // The lids stay shut for the first moment of waking, then open.
      const sleeping = act?.kind === 'doze' || (act?.kind === 'wake' && t < 350 && shut);
      if (sleeping !== shut && P.blink) { shut = sleeping; asleep ||= sleepFace(svg, P.blink[0]); asleep?.(shut); }
      const by = cfg.blinkY ?? ey;
      set('blink', `translate(0 ${by}) scale(1 ${blink.toFixed(3)}) translate(0 ${-by})`);
      set('browL', `translate(0 ${(S.brow.x - S.browTilt.x * 8).toFixed(2)}) rotate(${(-S.browTilt.x * 8).toFixed(2)} 162 130)`);
      set('browR', `translate(0 ${(S.brow.x + S.browTilt.x * 3).toFixed(2)})`);
      if (P.mouthO) {
        const o = clamp(S.o.x, 0, 1);
        set('mouth', `translate(210 247) scale(1 ${Math.max(0.05, 1 - o).toFixed(3)}) translate(-210 -247)`);
        P.mouthO.forEach(el => el.setAttribute('opacity', o.toFixed(2)));
      }
      frame = requestAnimationFrame(tick);
    }

    function onScreen() {
      const r = host.getBoundingClientRect?.();
      if (!r) return true;
      const w = globalThis.innerWidth ?? Infinity, h = globalThis.innerHeight ?? Infinity;
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < h && r.left < w;
    }
    function start(kind, ms, at = null, done = null) {
      act = { kind, ms, at, done, t0: performance.now() };
      kick();
    }
    function kick() { if (alive && frame == null && nap == null) frame = requestAnimationFrame(tick); }
    function destroy() {
      alive = false;
      if (frame != null) cancelAnimationFrame(frame);
      clearTimeout(nap);
      frame = nap = null; act = null; look = reach = null;
    }
    kick();
    return {
      // Follow something the child is holding or has just touched.
      watch(target) { look = target || null; if (!target) reach = null; kick(); },
      reach(target) { reach = target || null; kick(); },
      settle() { look = reach = null; },
      // Each action may chain a follow-up once it settles (cheer, then inspect).
      cheer(next) { look = reach = null; start('cheer', null, null, next); },
      wake(next) { look = reach = null; start('wake', 1100, null, next); },
      // Sleeps until wake() (or any other action) replaces it.
      doze() { look = reach = null; walking = null; start('doze', Infinity); },
      get dozing() { return act?.kind === 'doze'; },
      inspect(target, ms = 1500, next) { look = reach = null; start('inspect', ms, target, next); },
      ponder(next) { look = reach = null; start('ponder', 1100, null, next); },
      yawn(next) { look = reach = null; start('yawn', 1400, null, next); },
      wave(next) { start('wave', 1150, null, next); },
      // Walking gait toward dir (-1 left, 1 right); walk(0) stops.
      walk(dir) { walking = dir ? { dir: Math.sign(dir) } : null; kick(); },
      get alive() { return alive && host.isConnected; },
      destroy,
    };
  }

  ns.LettersPetRig = { sleepFace, attach, SPECIES };
})(window.MiftahGame || (window.MiftahGame = {}));
