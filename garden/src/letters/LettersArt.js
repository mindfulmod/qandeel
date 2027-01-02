// Hand-built SVG art for the standalone Letter Garden kids' game. Everything
// visual lives here as string builders: the golden key mascot (Miftah = key),
// the Sprig Cub buddies who hold the letters, the journey map scenery, creatures,
// and icon-only controls — no words anywhere, the art IS the interface.
//
// Visual system ("garden toy"): warm paper surfaces, flat mid-saturation
// colors, chunky warm-espresso contours (storybook ink, never cold navy),
// shallow physical shadows, and one quirky detail per drawing. Gradient
// defs get unique ids because a url(#…) reference breaks when its
// defining screen is display:none.
(function (ns) {
  // ---------- design tokens (2026-07-24) ----------
  // Everything drawn in this file picks from these. Before this existed the art
  // layer carried 109 loose hex values and 19 different stroke widths, and each
  // creature outlined itself in a darker shade of its OWN fill — blue fish with
  // blue contours, a grey-purple elephant, a cold-navy crow. That's the thing
  // that made a carefully built game read as a prototype: in flat vector art the
  // contour is what tells the eye "one set, one hand". So there is exactly ONE
  // ink family, and a fill never picks its own outline.
  //
  // See docs/letter-garden-tokens.md for the rules these encode.
  const INKS = {
    hero: "#3b2a19", // mascot + hero silhouettes, the darkest thing on screen
    base: "#4a3620", // THE contour: creatures, cards, props, UI
    soft: "#70501b", // pale or delicate pieces that base would overpower
    faint: "#a89478", // recessive by design — locked stops, seeds, "not yet"
    night: "#4a4d84", // scenery only, after dark
  };
  const INK = INKS.base; // warm espresso — shared with the tactile UI system
  // Contour weight scale. Snapped from the 19 ad-hoc widths that were in use;
  // nothing outside this set should appear in new art.
  const STROKE = { hair: 1.6, fine: 2.4, base: 3, bold: 4, hero: 6, mascot: 8 };
  // Gold is a motif, not a contour: coin rims, stars, treasure, the sun.
  const GOLD = { deep: "#c69434", mid: "#c69434", light: "#c69434", glow: "#ffe49a" };
  const SHADOW = "rgba(74, 54, 32, 0.2)";

  let uid = 0;
  const gradId = () => `lgg${(uid += 1)}`;

  // Optical centering (2026-07-19): Amiri Quran's ink lands all over its huge
  // em box — ط rides high above the baseline, م hangs deep below — so no
  // fixed baseline trick (dominant-baseline, a constant dy) can centre every
  // glyph. Canvas TextMetrics' actualBoundingBox* can't be trusted either:
  // for some letters (confirmed on ع, ي, ن) Canvas2D and the SVG renderer
  // paint the SAME text/font/size measurably differently in this browser —
  // a real engine divergence, not just an API quirk — so a correction
  // measured via canvas fillText doesn't transfer to the <text> we actually
  // ship. The only source of truth both agree on is the SVG's own rendered
  // pixels, so we rasterize a throwaway <svg> to a canvas via an Image and
  // read back which pixels got ink.
  //
  // That rasterization is unavoidably async (Image decode), so results are
  // cached as a dx/dy-per-em RATIO (ink scales ~linearly with font-size) and
  // warmed up front for the fixed alphabet via warmInk() — see LettersGame's
  // boot sequence. inkShift() itself stays synchronous: a cache hit returns
  // the true ratio-based shift, a miss (an un-warmed multi-letter string)
  // falls back to the old canvas-metrics estimate, which is fine for
  // multi-glyph runs since no single letter's stray ink dominates the box.
  //   dx     — add to the text x (with text-anchor:middle)
  //   dy     — the text y offset (baseline placement below the anchor)
  //   htmlDy — translateY for an inline-centred HTML span of the same string
  const inkCtx = document.createElement("canvas").getContext("2d");
  const inkCache = new Map();
  const inkRatioCache = new Map();
  const AMIRI = "'Amiri Quran', serif";
  const LATIN_FONT = "ui-rounded, system-ui, sans-serif";
  const INK_REF_SIZE = 200;

  function rasterInkCenter(text, fontFamily, fontSize, direction) {
    const pad = fontSize * 1.5;
    const w = pad * 2;
    const svgMarkup =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${w}" width="${w}" height="${w}">` +
      `<text x="${pad}" y="${pad}" text-anchor="middle" direction="${direction}" ` +
      `font-family="${fontFamily}" font-size="${fontSize}" fill="#0a1f1a">${text}</text></svg>`;
    const svg64 = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgMarkup)));
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = w;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, w, w);
        const { data } = ctx.getImageData(0, 0, w, w);
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        for (let y = 0; y < w; y++) {
          const row = y * w;
          for (let x = 0; x < w; x++) {
            if (data[(row + x) * 4 + 3] > 10) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (minX > maxX) return resolve(null); // nothing painted (blank string)
        resolve({ dx: pad - (minX + maxX) / 2, dy: pad - (minY + maxY) / 2 });
      };
      img.onerror = reject;
      img.src = svg64;
    });
  }

  // Measures `text` once at a large reference size and caches the shift as a
  // fraction of em, so inkShift() can scale it to whatever size a given
  // card/tile/coin actually renders at without re-measuring per size.
  async function warmInk(texts, latin = false) {
    const fontFamily = latin ? LATIN_FONT : AMIRI;
    const direction = latin ? "ltr" : "rtl";
    await Promise.all(
      Array.from(new Set(texts)).map(async (text) => {
        const key = `${latin}|${text}`;
        if (inkRatioCache.has(key)) return;
        try {
          const ink = await rasterInkCenter(text, fontFamily, INK_REF_SIZE, direction);
          inkRatioCache.set(
            key,
            ink ? { dxR: ink.dx / INK_REF_SIZE, dyR: ink.dy / INK_REF_SIZE } : { dxR: 0, dyR: 0 },
          );
        } catch {
          inkRatioCache.set(key, { dxR: 0, dyR: 0 });
        }
      }),
    );
  }

  function inkShift(text, size, latin = false) {
    const font = `${size}px ${latin ? LATIN_FONT : AMIRI}`;
    const cacheKey = `${font}|${text}`;
    const hit = inkCache.get(cacheKey);
    if (hit) return hit;
    const out = { dx: 0, dy: 0, htmlDy: 0 };
    try {
      inkCtx.font = font;
      inkCtx.textAlign = "left"; inkCtx.textBaseline = "alphabetic";
      const m = inkCtx.measureText(text);
      const ratio = inkRatioCache.get(`${latin}|${text}`);
      if (ratio) {
        out.dx = ratio.dxR * size;
        out.dy = ratio.dyR * size;
      } else {
        // Fallback for strings not warmed (usually multi-letter runs): the
        // old canvas-metrics estimate. Imperfect, but no single glyph's
        // stray ink dominates a multi-letter box the way it does alone.
        out.dx = m.width / 2 - (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2;
        out.dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      }
      out.htmlDy =
        out.dy - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2;
      const ready =
        latin || !document.fonts || document.fonts.check(`${size}px "Amiri Quran"`);
      if (ready) inkCache.set(cacheKey, out);
    } catch {}
    return out;
  }

  // Where a text's ink really lands, in em from its centred anchor (2026-12-31).
  // Safari's measureText misplaces the marks under a letter: a jeem with kasra
  // came back far too short and was cropped to a sliver. So the text is painted
  // once and its pixels are read. The metrics only stand in without a canvas.
  const INK_EM = 64;
  const paintedInk = new Map();
  let inkPad = null;
  function inkBox(text, { family = AMIRI, weight = '', direction = 'rtl' } = {}) {
    const key = `${weight}|${family}|${direction}|${text}`;
    const known = paintedInk.get(key);
    if (known) return known;
    const font = `${weight ? weight + ' ' : ''}${INK_EM}px ${family}`;
    const dress = (ctx) => { ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = direction; };
    dress(inkCtx);
    const m = inkCtx.measureText(text);
    const guess = { width: m.width / INK_EM, left: m.actualBoundingBoxLeft / INK_EM, right: m.actualBoundingBoxRight / INK_EM, up: m.actualBoundingBoxAscent / INK_EM, down: m.actualBoundingBoxDescent / INK_EM };
    try {
      inkPad ||= document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      const w = Math.ceil(m.width) + INK_EM * 2, h = INK_EM * 5, x0 = Math.round(w / 2), y0 = INK_EM * 3;
      inkPad.canvas.width = w; inkPad.canvas.height = h; // also clears it
      dress(inkPad); inkPad.fillStyle = '#000'; inkPad.fillText(text, x0, y0);
      const { data } = inkPad.getImageData(0, 0, w, h);
      let l = w, r = -1, t = h, b = -1;
      for (let i = 3, n = 0; i < data.length; i += 4, n += 1) {
        if (data[i] < 24) continue;
        const x = n % w, y = (n - x) / w;
        if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
      }
      if (r < 0) return guess;
      const box = { width: guess.width, left: (x0 - l) / INK_EM, right: (r + 1 - x0) / INK_EM, up: (y0 - t) / INK_EM, down: (b + 1 - y0) / INK_EM };
      // A box read before the font arrived belongs to another font.
      if (!document.fonts?.check || document.fonts.check(font, text)) paintedInk.set(key, box);
      return box;
    } catch { return guess; }
  }

  // Measure the loaded font's ink rather than its em box. SVG getBBox includes
  // Amiri's very tall font box; a raster SVG image may substitute another font.
  function fitStickerArt(root) {
    // Vector motifs have different natural origins; center their painted shape.
    for (const el of root.querySelectorAll('[data-sticker-art]')) {
      const b=el.getBBox();
      if(b.width && b.height) {
        const scale=Math.min(1.15,43/Math.max(b.width,b.height));
        el.setAttribute('transform',`scale(${scale}) translate(${-b.x-b.width/2} ${-b.y-b.height/2})`);
      }
    }
  }
  function fitGlyphs(root) {
    for(const el of root.querySelectorAll('text[data-fit-box]')) {
      if(!el.isConnected)continue;
      const [cx,cy,w,h,maxSize]=el.dataset.fitBox.split(',').map(Number);
      const family=el.getAttribute('font-family');
      const ink=inkBox(el.textContent,{family,weight:el.getAttribute('font-weight')||'',direction:el.getAttribute('direction')||'ltr'});
      const measure=size=>({left:ink.left*size,right:ink.right*size,up:ink.up*size,down:ink.down*size});
      let b=measure(maxSize);const width=b.left+b.right,height=b.up+b.down;
      if(!width||!height)continue;
      const size=maxSize*Math.min(1,w/width,h/height);b=measure(size);
      el.setAttribute('font-size',size);el.setAttribute('x',cx+(b.left-b.right)/2);el.setAttribute('y',cy+(b.up-b.down)/2);
    }
  }
  function fitInlineGlyphs(root) {
    for (const el of root.querySelectorAll('[data-fit-ink]')) {
      if (!el.isConnected || el.hidden || !el.textContent) continue;
      const size = parseFloat(getComputedStyle(el).fontSize);
      if (!(size > 0)) continue;
      const label = el.textContent, latin = el.classList.contains('is-latin');
      const family = latin ? LATIN_FONT : AMIRI, direction = latin ? 'ltr' : 'rtl';
      const metrics = inkBox(label, { family, weight: latin ? 800 : 400, direction });
      // Give the ink a real frame. An HTML line box's baseline does not agree
      // with Canvas fontBoundingBox metrics for Amiri's stacked vowel marks.
      const width = Math.max(size * 1.15, Math.min(size * 4.4, Math.max(metrics.width, metrics.left + metrics.right) * size + size * .2));
      const inset = size * .1;
      const height = Math.max(size * 1.15, Math.min(size * 1.75,
        (metrics.up + metrics.down) * size + inset * 2));
      let svg = el.querySelector('svg');
      if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('aria-hidden', 'true');
        svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'text'));
        el.replaceChildren(svg);
      }
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      el.style.width = `${width}px`; el.style.height = `${height}px`;
      el.style.transform = 'none';
      const text = svg.querySelector('text');
      if (text.textContent !== label) text.textContent = label;
      for (const [key, value] of Object.entries({
        'text-anchor': 'middle', direction, 'font-family': family,
        'font-weight': latin ? 800 : 400, fill: 'currentColor',
        'data-fit-box': `${width/2},${height/2},${width-inset*2},${height-inset*2},${size}`,
      })) text.setAttribute(key, String(value));
      fitGlyphs(el);
    }
  }
  function watchGlyphs(root) {
    let pending=false;
    const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;if(!root.isConnected)return;fitGlyphs(root);fitStickerArt(root);fitInlineGlyphs(root);});};
    const observer=new MutationObserver(schedule);observer.observe(root,{childList:true,subtree:true});
    document.fonts?.ready.then(schedule);document.fonts?.addEventListener('loadingdone',schedule);schedule();
    const resize = typeof ResizeObserver === 'function' ? new ResizeObserver(schedule) : null;
    resize?.observe(root);
    return ()=>{observer.disconnect();resize?.disconnect();document.fonts?.removeEventListener('loadingdone',schedule);};
  }

  // A friendly face used by every character. Mascot-grade eyes (the Duolingo/
  // Lingokids lesson): big white sclera with a slight outward tilt, large dark
  // pupils angled toward the viewer, and a double highlight — that's what makes
  // a character hold eye contact instead of reading as a toy on a shelf.
  //
  // EXPRESSION SYSTEM (2026-07-25). ART.md §6 requires at least six face states;
  // the game shipped with three, and one of them was "sad" — which contradicts
  // the locked rule that an error is information, never disapproval. There is no
  // sad state now: a wrong answer makes the pet CURIOUS and lean in.
  //
  // Ported from the Claude Design visual kit as DECISIONS rather than
  // coordinates (its blob is a different, wider body, so its absolute paths
  // would not fit): brow shape, eyelid depth, pupil offset and dilation, mouth,
  // cheeks and head tilt per state. Parts carry class names so each can be
  // animated on its own — art-brow-l/r, art-lid-l/r, art-pupil, art-mouth,
  // art-cheeks.
  //
  // This also brings the face onto the palette: the eye white was #fffdf7 (banned
  // pure white) and the mouth and cheeks were off-palette #7c2d4a / #ffa798.
  // They are now paper-light and the accent-coral ramp the bible already defines.
  const EYE = { cx: 12, rx: 11, ry: 13.5 };
  const FACE_STATES = {
    neutral:   { lid: null,    pd: [0, 0],       ps: 1,    mouth: "smile", cheeks: 0.5, tilt: 0,
                 browL: "M-19 -19 Q-12 -22.5 -5 -19",   browR: "M5 -19 Q12 -22.5 19 -19" },
    // v58: curious is the face a MISS gets. Its round "oh" read as "oh no!" at
    // the 64px the pet stands in most games; a small lopsided smile keeps the
    // tilt and lifted brow ("hmm, let's look again") and says it is okay.
    curious:   { lid: null,    pd: [2.6, -1.6],  ps: 1,    mouth: "hmm",   cheeks: 0.5, tilt: 4,
                 browL: "M-19 -24 Q-12 -28 -5 -22.5",   browR: "M5 -18.5 Q12 -20 19 -19" },
    delighted: { lid: null,    pd: [0, -0.6],    ps: 1,    mouth: "grin",  cheeks: 1,   tilt: -2,
                 browL: "M-19 -23 Q-12 -27.5 -5 -22.5", browR: "M5 -22.5 Q12 -27.5 19 -23" },
    sleepy:    { lid: "heavy", pd: [0, 3.2],     ps: 1,    mouth: "tiny",  cheeks: 0.5, tilt: 6,
                 browL: "M-19 -19 Q-12 -20.5 -5 -18.5", browR: "M5 -18.5 Q12 -20.5 19 -19" },
    proud:     { lid: null,    pd: [0, -0.6],    ps: 1,    mouth: "wide",  cheeks: 1,   tilt: 0,
                 browL: "M-19 -21 Q-12 -25 -5 -21.5",   browR: "M5 -21.5 Q12 -25 19 -21" },
    // v58: thinking was a half-lidded eye and pursed lips — a side-eye that
    // greeted every card a child picked up and every stroke they began, as if
    // the pet doubted them. Now it looks up with interest and a small smile:
    // "ooh, what will you do?" rather than "are you sure?".
    thinking:  { lid: null,    pd: [-2.6, -2.4], ps: 1.06, mouth: "tiny",  cheeks: 0.5, tilt: -3,
                 browL: "M-19 -18.5 Q-12 -20 -5 -19.5", browR: "M5 -24.5 Q12 -29 19 -24" },
    // v58: listening is the face a child sees most of a game; its "o" mouth
    // read as a little anxious. A small open smile keeps it attentive and warm.
    listening: { lid: null,    pd: [0, 0],       ps: 1.12, mouth: "hum",   cheeks: 0.5, tilt: -6,
                 browL: "M-19 -22 Q-12 -26 -5 -22",     browR: "M5 -22 Q12 -26 19 -22" },
  };
  // Legacy mood names still used by callers. "sad" deliberately resolves to
  // curious — the de-sad decision, enforced at the art layer so no screen can
  // reintroduce a disappointed pet.
  const FACE_ALIAS = { happy: "neutral", open: "delighted", sad: "curious" };

  // Eyelids are filled with the body colour so they read as skin closing over
  // the eye rather than as a separate object.
  // Returns the lid as a FILL plus a separate crease stroke. Stroking the whole
  // closed shape outlines the chord too, which on a round eye reads as goggles
  // rather than an eyelid — so only the crease carries ink.
  const lidParts = (cx, kind, E = EYE) => {
    const { rx, ry } = E;
    const build = (y, bulge, sweep) => ({
      fill: `M${cx - rx} ${y} A${rx} ${ry} 0 0 ${sweep} ${cx + rx} ${y} Q${cx} ${y + bulge} ${cx - rx} ${y} Z`,
      crease: `M${cx + rx} ${y} Q${cx} ${y + bulge} ${cx - rx} ${y}`,
    });
    if (kind === "squint") return build(1, -8, 0);
    if (kind === "heavy") return build(-2, 8.5, 1);
    if (kind === "half") return build(-4.5, 1.5, 1);
    return build(-6.5, -3, 1); // "low"
  };

  const MOUTHS = {
    smile: `<path d="M-6.5 13.5 A 6.5 5.5 0 0 0 6.5 13.5 Z" fill="#8a3a2d"/><ellipse cx="0" cy="16.8" rx="3.4" ry="2" fill="#ffa798"/>`,
    grin: `<path d="M-9 12.8 A 9 8 0 0 0 9 12.8 Z" fill="#8a3a2d"/><ellipse cx="0" cy="17.6" rx="4.4" ry="2.6" fill="#ffa798"/>`,
    oh: `<ellipse cx="2.4" cy="15" rx="3" ry="3.4" fill="#8a3a2d" stroke="${INK}" stroke-width="1.6"/>`,
    tiny: `<path d="M-3.4 14.4 Q0 17.2 3.4 14.4" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
    // v58: "proud" was a 3-unit ink line — at the size the pet stands on a
    // phone's reward screen it all but vanished and the pet looked blank right
    // when the child should feel celebrated. A filled, closed-lip beam reads as
    // a smile at any size and stays calmer than the open "grin".
    wide: `<path d="M-10 12 Q0 23 10 12 Q0 15.8 -10 12 Z" fill="#8a3a2d" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    purse: `<ellipse cx="4.2" cy="15" rx="2.8" ry="2.2" fill="#8a3a2d"/><path d="M-5 13.6 Q-1.4 15.8 1.6 14.2" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
    hmm: `<path d="M-3 13.6 A 5.2 4.2 0 0 0 7.4 13 Z" fill="#8a3a2d" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    hum: `<path d="M-5 13.4 A 5 4.4 0 0 0 5 13.4 Z" fill="#8a3a2d" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    small: `<ellipse cx="0" cy="15" rx="2.6" ry="2.6" fill="#8a3a2d" stroke="${INK}" stroke-width="1.6"/>`,
  };

  // `look` tunes the same expressions for a hero body: `cx` spreads the eyes,
  // `r` is the pupil, `toe` how far pupils turn in, `ring: false` draws solid
  // eyes without a white, `mouth` scales the mouth.
  const face = (x, y, s, mood = "happy", bodyFill = "#b7e779", showMouth = true, look = {}) => {
    const st = FACE_STATES[FACE_ALIAS[mood] || mood] || FACE_STATES.neutral;
    const E = { ...EYE, ...look };
    const spread = E.cx - EYE.cx, drop = look.drop || 0;
    const eye = (sign) => {
      const cx = sign * E.cx;
      const tilt = sign * 3; // outward tilt, ART.md §6
      const px = cx - sign * (look.toe ?? 4.4) + st.pd[0]; // -sign = inward: eye contact
      const py = (look.toe == null ? 2.6 : 1.2) + st.pd[1];
      const pr = (look.r || 4.9) * st.ps;
      if (look.ring === false) {
        const lid = st.lid ? `<path d="M${cx - 7} 1Q${cx} 8 ${cx + 7} 1" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` : "";
        return lid || `<g data-rig="gaze"><ellipse class="art-pupil" cx="${cx + st.pd[0] * 0.5}" cy="${st.pd[1] * 0.5}" rx="${(6.6 * st.ps).toFixed(2)}" ry="${(8.6 * st.ps).toFixed(2)}" fill="${INK}"/><circle cx="${cx - 2 + st.pd[0] * 0.5}" cy="${-3 + st.pd[1] * 0.5}" r="2.7" fill="#fffdf7"/><circle cx="${cx + 2.4 + st.pd[0] * 0.5}" cy="${3.4 + st.pd[1] * 0.5}" r="1.3" fill="#fffdf7" opacity=".85"/></g>`;
      }
      return `
        <g transform="rotate(${tilt} ${cx} 0)">
          <ellipse cx="${cx}" cy="0" rx="${E.rx}" ry="${E.ry}" fill="#fffdf7" stroke="${INK}" stroke-width="2.4"/>
          <g data-rig="gaze"><circle class="art-pupil" cx="${px}" cy="${py}" r="${pr.toFixed(2)}" fill="${INK}"/>
          <circle cx="${(px - 1.8).toFixed(2)}" cy="${(py - 2).toFixed(2)}" r="${((look.r ? look.r * 0.38 : 1.8) * st.ps).toFixed(2)}" fill="#fffdf7"/>
          <circle cx="${(px + 1.6).toFixed(2)}" cy="${(py + 2.6).toFixed(2)}" r="${(0.9 * st.ps).toFixed(2)}" fill="#fffdf7" opacity="0.85"/></g>
          ${st.lid && (st.lid !== "halfL" || sign < 0)
            ? (() => {
                const L = lidParts(cx, st.lid === "halfL" ? "half" : st.lid, E);
                return `<g class="art-lid art-lid-${sign < 0 ? "l" : "r"}">
            <path d="${L.fill}" fill="${bodyFill}"/>
            <path d="${L.crease}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          </g>`;
              })()
            : ""}
        </g>`;
    };
    return `
    <g class="art-face" data-mood="${FACE_ALIAS[mood] || mood}" transform="translate(${x} ${y}) scale(${s}) rotate(${st.tilt})">
      <g class="art-cheeks" opacity="${look.cheek ? Math.max(look.cheek, st.cheeks) : st.cheeks}">
        <ellipse cx="${-22 - spread * 1.6}" cy="9" rx="${st.cheeks > 0.6 ? 6 : 5}" ry="${st.cheeks > 0.6 ? 4.2 : 3.6}" fill="#ffa798"/>
        <ellipse cx="${22 + spread * 1.6}" cy="9" rx="${st.cheeks > 0.6 ? 6 : 5}" ry="${st.cheeks > 0.6 ? 4.2 : 3.6}" fill="#ffa798"/>
      </g>
      <g data-rig="blink"><g class="art-eyes">${eye(-1)}${eye(1)}</g></g>
      <path class="art-brow art-brow-l" d="${st.browL}"${spread ? ` transform="translate(${-spread} 0)"` : ""} fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <path class="art-brow art-brow-r" d="${st.browR}"${spread ? ` transform="translate(${spread} 0)"` : ""} fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      ${showMouth ? `<g class="art-mouth"${look.mouth ? ` transform="translate(0 ${13 + drop}) scale(${look.mouth}) translate(0 -13)"` : ""}>${MOUTHS[st.mouth] || MOUTHS.smile}</g>` : ""}
    </g>`;
  };

  // Blob palette: the hero family. Saturation pushed up (kids voted) while
  // the dark ink stays shared across hues so accessories can move between
  // bodies without looking like they came from another game.
  const sprigPalette = (hue) => ({
    body: `hsl(${hue} 76% 60%)`,
    shade: `hsl(${hue} 58% 42%)`,
    inner: `hsl(${(hue + 42) % 360} 58% 76%)`,
    muzzle: "#e5dcc8",
    cloth: `hsl(${(hue + 195) % 360} 58% 54%)`,
    clothDark: `hsl(${(hue + 195) % 360} 48% 38%)`,
    leaf: "#7fce54",
    leafDark: "#2f5c46",
  });

  // The squishy blob silhouette every hero character shares: a droplet-round
  // body that flattens where it meets the ground, two dome feet with toe
  // lines (weight-bearing, never floating), and a sprout curl on top —
  // the Letter Garden signature. Local coordinate space: roughly ±R wide,
  // -R…+R tall around (0,0).
  const blobBody = (R, fill, rim, { feet = true, sw = 3.4 } = {}) => {
    const r = (n) => (n * R / 46).toFixed(1);
    return {
      body: `<path d="M0 ${-R} C ${-R * 0.62} ${-R} ${-R * 1.02} ${-R * 0.56} ${-R * 1.04} ${-R * 0.04}
        C ${-R * 1.06} ${R * 0.5} ${-R * 0.82} ${R * 0.94} ${-R * 0.42} ${R * 1.02}
        Q 0 ${R * 1.1} ${R * 0.42} ${R * 1.02}
        C ${R * 0.82} ${R * 0.94} ${R * 1.06} ${R * 0.5} ${R * 1.04} ${-R * 0.04}
        C ${R * 1.02} ${-R * 0.56} ${R * 0.62} ${-R} 0 ${-R} Z" fill="${fill}" stroke="${rim}" stroke-width="${sw}"/>`,
      gloss: `<path d="M${-R * 0.62} ${-R * 0.5} Q${-R * 0.34} ${-R * 0.82} ${R * 0.1} ${-R * 0.84}" fill="none" stroke="#fffdf7" stroke-width="${R * 0.13}" stroke-linecap="round" opacity="0.5"/>`,
      feet: feet
        ? [-1, 1].map((d) => `
          <g class="art-blob-foot" transform="translate(${d * R * 0.42} ${R * 1.02})">
            <path d="M${r(-12)} ${r(5)} C ${r(-13.5)} ${r(-2.5)} ${r(-9)} ${r(-8)} 0 ${r(-8)} C ${r(9)} ${r(-8)} ${r(13.5)} ${r(-2.5)} ${r(12)} ${r(5)} C ${r(5.5)} ${r(7.6)} ${r(-5.5)} ${r(7.6)} ${r(-12)} ${r(5)} Z"
              fill="${fill}" stroke="${rim}" stroke-width="${sw * 0.82}"/>
            <path d="M${r(-5)} ${r(0.5)} Q 0 ${r(4)} ${r(5)} ${r(0.5)}" fill="none" stroke="${rim}" stroke-width="${sw * 0.6}" stroke-linecap="round"/>
          </g>`).join("")
        : "",
    };
  };

  // The sprout: stem plus two leaves, drawn at the blob's crown. Hats render
  // after accessories, so a worn cap simply covers it — same rule as ears.
  const sproutArt = (scale = 1, leaf = "#7fce54", leafDark = "#4e9677") => `
    <g class="art-blob-sprout" transform="scale(${scale})">
      <path d="M0 4 Q-1 -3 1 -8" fill="none" stroke="${leafDark}" stroke-width="3" stroke-linecap="round"/>
      <path d="M1 -8 Q-9 -11 -11 -20 Q-1 -18 1 -8 Z" fill="${leaf}" stroke="${leafDark}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M1 -8 Q10 -14 13 -22 Q3 -20 1 -8 Z" fill="${leafDark}" stroke="${leafDark}" stroke-width="2.4" stroke-linejoin="round" opacity="0.85"/>
    </g>`;

  // The mascot: a round-headed golden key with a face. He hops on the map,
  // asks the questions from his speech bubble, and dances at every party.
  function keyMascot({ size = 120, mood = "happy" } = {}) {
    return `
    <svg class="art-mascot" viewBox="-60 -60 120 156" width="${size}" height="${size * 1.3}" aria-hidden="true">
      <g class="art-mascot-body">
        <ellipse cx="0" cy="86" rx="32" ry="7" fill="${SHADOW}"/>
        <path d="M-9 28H9V62H16Q23 62 23 68Q23 74 16 74H9V78H12Q20 78 20 84Q20 90 12 90H0Q-9 90 -9 81Z" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
        <circle r="40" fill="#f3c955" stroke="${INK}" stroke-width="4"/>
        <path d="M-30 -18 A35 35 0 0 1 -7 -34" fill="none" stroke="${GOLD.glow}" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
        <circle cy="-6" r="13" fill="#fffaf0"/>
        <circle cy="-6" r="13" fill="none" stroke="${GOLD.mid}" stroke-width="4"/>
        ${face(0, 16, 1.05, mood)}
      </g>
    </svg>`;
  }

  // The hero blob holding up a card — the universal "look at this" frame for
  // letters, syllables and words. Kids voted the blob back over the teddy:
  // one squishy silhouette, mascot eyes, sprout on top, feet peeking out
  // under the card so it stands instead of floats.
  function blobCard({ hue = 150, label = "", size = 230, latin = false } = {}) {
    const p = sprigPalette(hue);
    const b = blobBody(84, `hsl(${hue} 74% 60%)`, INK, { feet: false, sw: 7 });
    return `
    <svg class="art-blob" viewBox="0 0 250 280" width="${size}" height="${size * 1.12}" aria-hidden="true">
      <g class="art-blob-body">
        <ellipse cx="125" cy="267" rx="76" ry="10" fill="${SHADOW}"/>
        <g transform="translate(125 128)">
          ${b.body}
          ${b.gloss}
          <g transform="translate(2 -82)">${sproutArt(1.5, p.leaf, p.leafDark)}</g>
          ${[-1, 1].map((d) => `
            <g transform="translate(${d * 44} 122)">
              <path d="M-19 8 C -21.5 -4 -14.5 -13 0 -13 C 14.5 -13 21.5 -4 19 8 C 9 12.5 -9 12.5 -19 8 Z" fill="${p.body}" stroke="${INK}" stroke-width="6"/>
              <path d="M-8 1 Q0 6.5 8 1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
            </g>`).join("")}
        </g>
        ${face(125, 92, 1.75, "happy")}
      </g>
      <g class="art-blob-card">
        <path d="M65 169 Q39 174 42 199 Q44 216 64 216" fill="${p.body}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
        <path d="M185 169 Q211 174 208 199 Q206 216 186 216" fill="${p.body}" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
        <rect x="55" y="164" width="140" height="90" rx="18" fill="${p.clothDark}"/>
        <rect x="55" y="157" width="140" height="90" rx="18" fill="#fffaf0" stroke="${INK}" stroke-width="6"/>
        <path d="M70 171 H180" stroke="#fffdf7" stroke-width="6" stroke-linecap="round" opacity="0.7"/>
        ${cardGlyph(label, 125, 202, latin)}
        <circle cx="55" cy="190" r="11" fill="${p.inner}" stroke="${INK}" stroke-width="4"/>
        <circle cx="195" cy="190" r="11" fill="${p.inner}" stroke="${INK}" stroke-width="4"/>
      </g>
    </svg>`;
  }

  // The meet-screen letter sign (2026-10-01): the letter is the hero, on a
  // paper garden sign the size of the old presenter creature (same 250×280
  // box, so every layout that held the creature holds the sign). The ink sits
  // under a clip that the reveal wipes open in writing direction — right to
  // left for Arabic — with a little reed pen travelling the edge.
  function letterSign({ hue = 150, label = "", latin = false, size = 230 } = {}) {
    const id = gradId();
    const len = [...(label || "").replace(/[ً-ْٰٓ-ٟؐ-ؚۖ-ۭ]/g, "")].length;
    const fontSize = latin ? Math.min(70, 400 / Math.max(4, len)) : len <= 1 ? 158 : len <= 3 ? 116 : len <= 5 ? 78 : 50;
    const s = inkShift(label || "", fontSize, latin);
    const cx = 125, cy = 128;
    return `
    <svg class="art-blob art-sign" data-dir="${latin ? "ltr" : "rtl"}" viewBox="0 0 250 268" width="${size}" height="${size * 1.072}" aria-hidden="true">
      <!-- Storybook (2026-12-31): the letter's own picture frame, paper in
           honey wood. The letter is the only thing on it. -->
      <defs><clipPath id="${id}"><rect class="sign-wipe" x="22" y="22" width="206" height="212"/></clipPath></defs>
      <rect x="4" y="16" width="242" height="248" rx="38" fill="${INK}"/>
      <rect x="4" y="4" width="242" height="248" rx="38" fill="#c69434" stroke="${INK}" stroke-width="4"/>
      <path d="M34 10H216" stroke="#ffe49a" stroke-width="4" stroke-linecap="round"/>
      <rect x="17" y="18" width="216" height="220" rx="26" fill="#fffdf7" stroke="${INK}" stroke-width="3"/>
      <g clip-path="url(#${id})">
        <text class="sign-ink" data-fit-box="${cx},${cy},184,178,${fontSize}" x="${(cx + s.dx).toFixed(1)}" y="${(cy + s.dy).toFixed(1)}" text-anchor="middle"
          font-family="${latin ? LATIN_FONT : AMIRI}" font-size="${fontSize}" fill="${INK}" ${latin ? "" : `direction="rtl"`}>${label}</text>
      </g>
      ${(() => {
        // Writing Garden (v3): when the handwriting model knows this letter,
        // the reveal writes it stroke by stroke, in order, before the printed
        // letter settles in. pathLength=100 lets CSS time each stroke.
        const strokes = !latin && ns.LettersStrokes?.forItem?.({ display: label });
        if (!strokes) return "";
        let t = 0;
        const parts = strokes.map((st) => {
          const delay = t;
          t += st.dot ? 0.18 : 0.42;
          return st.dot
            ? `<circle cx="${st.dot[0]}" cy="${st.dot[1]}" r="4.6" fill="${INK}" style="--d:${delay.toFixed(2)}s"/>`
            : `<path d="${st.d}" pathLength="100" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" style="--d:${delay.toFixed(2)}s"/>`;
        }).join("");
        return `<g class="sign-strokes" style="--t:${t.toFixed(2)}s" transform="translate(33 36) scale(1.84)">${parts}</g>`;
      })()}
      <g class="sign-pen" transform="translate(${latin ? 30 : 220} 120)">
        <path d="M0 0L10-34L16-32L6 2Z" fill="#c69434" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M0 0L6 2L2 8Z" fill="${INK}"/>
      </g>
    </svg>`;
  }

  // Optically centered card text: the ink is measured (inkShift) and the
  // baseline placed so the visible glyph — not the em box — sits dead centre,
  // sized by skeleton length so long form-strings never spill off the card.
  function cardGlyph(label, cx, cy, latin) {
    const len = [...(label || "").replace(/[ً-ْٰٓ-ٟؐ-ؚۖ-ۭ]/g, "")].length;
    const size = latin
      ? Math.min(40, 240 / Math.max(4, len))
      : len <= 1 ? 64 : len <= 3 ? 52 : len <= 5 ? 40 : 26;
    const s = inkShift(label || "", size, latin);
    return `<text data-fit-box="${cx},${cy},108,62,${size}" x="${(cx + s.dx).toFixed(1)}" y="${(cy + s.dy).toFixed(1)}" text-anchor="middle"
      font-family="${latin ? LATIN_FONT : AMIRI}"
      font-size="${size}" fill="${INK}" ${latin ? "" : `direction="rtl"`}>${label}</text>`;
  }

  // The hungry creature for the feeding game — mouth wide open, pure appetite.
  function creature({ hue = 275, size = 210 } = {}) {
    return `
    <svg class="art-creature" viewBox="0 0 220 226" width="${size}" height="${size * 1.03}" aria-hidden="true">
      <g class="art-creature-body">
        <ellipse cx="110" cy="216" rx="72" ry="9" fill="${SHADOW}"/>
        <path d="M110 12 C176 12 206 62 204 118 C202 178 168 208 110 208 C52 208 18 178 16 118 C14 62 44 12 110 12 Z"
          fill="hsl(${hue} 72% 60%)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M52 20 L64 46 L40 44 Z" fill="hsl(${hue} 62% 40%)"/>
        <path d="M168 20 L156 46 L180 44 Z" fill="hsl(${hue} 62% 40%)"/>
        <ellipse cx="70" cy="42" rx="14" ry="10" fill="#fffdf7" opacity="0.35"/>
        ${face(110, 78, 2.05, "happy", `hsl(${hue} 72% 60%)`, false)}
        <g class="art-creature-mouth">
          <ellipse cx="110" cy="152" rx="44" ry="34" fill="#8a3a2d"/>
          <ellipse cx="110" cy="168" rx="26" ry="14" fill="#ffa798"/>
          <rect x="92" y="120" width="14" height="17" rx="5" fill="#fffdf7"/><rect x="114" y="120" width="14" height="17" rx="5" fill="#fffdf7"/>
        </g>
      </g>
    </svg>`;
  }

  // Icon-only controls. Every icon is drawn, never a glyph from a font, so
  // they look identical on every device a child might hold.
  // Interface icons share one 64-unit grid: live area 8–56, optical centre at
  // 32,32, every join and cap round. Two weights by role — action glyphs a
  // child taps to move on (next, check, arrow) at 8, all other linework at 6 —
  // and every solid carries a 4-unit stroke of its own colour so its corners
  // are as soft as the line icons'.
  const SOLID = `stroke="currentColor" stroke-width="4" stroke-linejoin="round"`;
  const ICONS = {
    speaker: `<path d="M10 24H20L34 12V52L20 40H10Z" fill="currentColor" ${SOLID}/>
      <path class="icon-waves" d="M42 24Q48 32 42 40M48 16Q59 32 48 48" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      <path class="icon-muted" display="none" d="M42 24L56 40M56 24L42 40" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>`,
    play: `<path d="M22 14L52 32L22 50Z" fill="currentColor" stroke="currentColor" stroke-width="6" stroke-linejoin="round"/>`,
    next: `<path d="M12 32H50M34 16L50 32L34 48" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    replay: `<path d="M50 32A18 18 0 1 1 41 16.4" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      <path d="M48 21L43 9L36 22Z" fill="currentColor" ${SOLID}/>`,
    // Undo is a U-turn back to the left — never the replay circle, which
    // means "hear it again" / "play again".
    undo: `<path d="M22 20H38A13 13 0 0 1 38 46H24" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      <path d="M10 20L23 10V30Z" fill="currentColor" ${SOLID}/>`,
    home: `<path d="M10 32L32 12L54 32H48V52H38V39H26V52H16V32Z" fill="currentColor" ${SOLID}/>`,
    star: `<path d="M32 8L39 24L56 25L43 37L47 54L32 45L17 54L21 37L8 25L25 24Z" fill="currentColor" ${SOLID}/>`,
    lock: `<rect x="16" y="28" width="32" height="26" rx="6" fill="currentColor" ${SOLID}/>
      <path d="M22 28V20a10 10 0 0 1 20 0V28" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>`,
    check: `<path d="M12 34L26 48L52 16" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    arrow: `<path d="M32 12V48M16 34L32 50L48 34" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
    sun: `<circle cx="32" cy="32" r="13" fill="currentColor"/>
      <g stroke="currentColor" stroke-width="6" stroke-linecap="round">
        <path d="M32 6V14M32 50V58M6 32H14M50 32H58M13 13L19 19M45 45L51 51M51 13L45 19M19 45L13 51"/>
      </g>`,
    flower: `<g>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-15" rx="9" ry="13" transform="translate(32 33) rotate(${a})" fill="currentColor"/>`).join("")}<circle cx="32" cy="33" r="8" fill="#fffdf7"/></g>`,
    calendar: `<rect x="8" y="14" width="48" height="42" rx="7" fill="none" stroke="currentColor" stroke-width="6"/>
      <path d="M8 26H56" stroke="currentColor" stroke-width="6"/>
      <path d="M20 8V18M44 8V18" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
      <circle cx="22" cy="38" r="4" fill="currentColor"/><circle cx="34" cy="38" r="4" fill="currentColor"/>
      <circle cx="46" cy="38" r="4" fill="currentColor"/><circle cx="22" cy="48" r="4" fill="currentColor"/>`,
    paw: `<ellipse cx="32" cy="41" rx="13" ry="11" fill="currentColor"/>
      <circle cx="15" cy="28" r="6" fill="currentColor"/><circle cx="26" cy="18" r="6" fill="currentColor"/>
      <circle cx="38" cy="18" r="6" fill="currentColor"/><circle cx="49" cy="28" r="6" fill="currentColor"/>`,
    book: `<path d="M32 14C26 9 16 8 8 10V50C16 48 26 49 32 54C38 49 48 48 56 50V10C48 8 38 9 32 14Z" fill="currentColor" opacity="0.25"/>
      <path d="M32 14C26 9 16 8 8 10V50C16 48 26 49 32 54M32 14C38 9 48 8 56 10V50C48 48 38 49 32 54M32 14V54" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  };

  function icon(name, size = 30) {
    return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${ICONS[name] || ""}</svg>`;
  }

  // v58: illustrated versions of the pictorial icons, in the cast's flat +
  // ink style (palette fills, one ink contour). icon() stays for button
  // glyphs (next, speaker, check…), which want one bold colour; these are for
  // places the icon is a PICTURE — the map's daily sun and check-up flower,
  // the rewards star, the album's book tab — where a one-colour glyph read as
  // a stock emoji beside the drawn walk and pet.
  const ART_ICONS = {
    // 2026-10-13: "not yet, but growing" — a seedling in a little pot. Used
    // where a place opens later, instead of fading the button (a faded
    // button reads as "not for you").
    sprout: `<ellipse cx="32" cy="59" rx="18" ry="3" fill="#2f5c46" opacity=".18"/>
      <path d="M32 40Q31 30 32 22" fill="none" stroke="#4e9677" stroke-width="4" stroke-linecap="round"/>
      <path d="M32 28Q20 26 15 14Q28 12 32 28Z" fill="#7fce54" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M32 24Q42 18 49 8Q36 6 32 24Z" fill="#b7e779" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M19 15Q23 19 29 24" fill="none" stroke="#4e9677" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M17 38H47L43 57H21Z" fill="#e8743c" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="14" y="34" width="36" height="8" rx="3" fill="#ffa06e" stroke="${INK}" stroke-width="3"/>
      <path d="M22 45L24 53" stroke="#ffa06e" stroke-width="2.4" stroke-linecap="round"/>`,
    // 2026-10-13: a wrapped present — "this one's free, for you" with no words
    // (the sticker stand's free visit, which a 16px flower never said).
    gift: `<ellipse cx="32" cy="59" rx="22" ry="3" fill="#2f5c46" opacity=".18"/>
      <rect x="11" y="28" width="42" height="29" rx="4" fill="#ee806f" stroke="${INK}" stroke-width="3"/>
      <rect x="7" y="20" width="50" height="11" rx="4" fill="#ffa798" stroke="${INK}" stroke-width="3"/>
      <path d="M32 20V57" stroke="${INK}" stroke-width="10"/><path d="M32 21.5V55.5" stroke="#f3c955" stroke-width="5"/>
      <path d="M31 19Q20 6 15 12Q12 19 31 19ZM33 19Q44 6 49 12Q52 19 33 19Z" fill="#f3c955" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="32" cy="19" r="4" fill="#c69434" stroke="${INK}" stroke-width="2.4"/>
      <path d="M15 35V48M12 24H22" stroke="#fffdf7" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>`,
    sun: `<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M32 3L37 13H27Z" fill="#f3c955" transform="rotate(${a} 32 32)"/>`).join("")}</g>
      <circle cx="32" cy="32" r="17" fill="#f3c955" stroke="${INK}" stroke-width="3"/>
      <path d="M21 27Q24 18 33 17" fill="none" stroke="#ffe49a" stroke-width="4" stroke-linecap="round"/>
      <circle cx="26" cy="31" r="2.2" fill="${INK}"/><circle cx="38" cy="31" r="2.2" fill="${INK}"/>
      <path d="M27 37Q32 41 37 37" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="22" cy="37" r="2.6" fill="#ffa798"/><circle cx="42" cy="37" r="2.6" fill="#ffa798"/>`,
    flower: `<path d="M32 40Q31 52 33 60" fill="none" stroke="#4e9677" stroke-width="4" stroke-linecap="round"/>
      <path d="M33 52Q44 44 50 50Q43 58 33 54Z" fill="#7fce54" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <g stroke="${INK}" stroke-width="2.4">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="32" cy="14" rx="8" ry="11" fill="#ffa798" transform="rotate(${a} 32 27)"/>`).join("")}</g>
      <circle cx="32" cy="27" r="7.5" fill="#f3c955" stroke="${INK}" stroke-width="2.4"/><circle cx="30" cy="25" r="2" fill="#ffe49a"/>`,
    star: `<path d="M32 5L39.5 22L58 23.5L44 36L48.5 54.5L32 45L15.5 54.5L20 36L6 23.5L24.5 22Z" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M22 26L28 25.5L31 18" fill="none" stroke="#ffe49a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M44 41L46 47" stroke="#c69434" stroke-width="2.4" stroke-linecap="round"/>`,
    book: `<path d="M6 16Q18 10 32 16Q46 10 58 16V52Q46 46 32 52Q18 46 6 52Z" fill="#ee806f" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(0 3)"/>
      <path d="M9 15Q20 10 32 15V49Q20 44 9 49Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M55 15Q44 10 32 15V49Q44 44 55 49Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M14 23Q21 20 27 23M14 31Q21 28 27 31M14 39Q19 37 23 39M37 23Q43 20 50 23M37 31Q43 28 50 31M37 39Q42 37 46 39" fill="none" stroke="#c9bda4" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M44 12V26L47.5 22.5L51 26V12" fill="#7fce54" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    paw: `<ellipse cx="32" cy="42" rx="14" ry="12" fill="#a89478" stroke="${INK}" stroke-width="3"/>
      ${[[15, 26], [25, 16], [39, 16], [49, 26]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="7.5" fill="#a89478" stroke="${INK}" stroke-width="2.4"/>`).join("")}
      <ellipse cx="32" cy="43" rx="7" ry="5.5" fill="#ffa798"/>`,
    calendar: `<rect x="8" y="12" width="48" height="44" rx="8" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>
      <path d="M8 20Q8 12 16 12H48Q56 12 56 20V25H8Z" fill="#ee806f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M20 7V17M44 7V17" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${[[19, 34], [32, 34], [45, 34], [19, 46], [32, 46]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${i === 4 ? "#7fce54" : "#c9bda4"}"/>`).join("")}`,
  };
  function artIcon(name, size = 30) {
    if (!ART_ICONS[name]) return icon(name, size);
    return `<svg class="art-icon" viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true">${ART_ICONS[name]}</svg>`;
  }

  // ---------- day/night ----------
  // The garden lives on the child's clock: golden mornings, blue days, peach
  // sunsets and a starry night. Each phase carries sky CSS variables (set on
  // the app root by the game) plus its own celestial art in the backdrop.

  const PHASES = {
    morning: { hi: "#ffe49a", lo: "#ccfbef", far: "#b7e779", mid: "#7fce54", near: "#7fce54", accent: "#f3c955" },
    day: { hi: "#96ecff", lo: "#ccfbef", far: "#b7e779", mid: "#7fce54", near: "#7fce54", accent: "#f3c955" },
    sunset: { hi: "#ffa798", lo: "#e5dcc8", far: "#b7e779", mid: "#7fce54", near: "#4e9677", accent: "#ee806f" },
    night: { hi: "#34375f", lo: "#6064a0", far: "#4e9677", mid: "#2f5c46", near: "#2f5c46", accent: "#f3c955" },
  };

  // 2026-12-31 (storybook): the garden is one sunny book at any hour. Following
  // the clock turned every page dark and muddy at bedtime, when children play.
  function dayPhase(hour = 12) {
    if (hour >= 5 && hour < 10) return "morning";
    if (hour >= 10 && hour < 16) return "day";
    if (hour >= 16 && hour < 19) return "sunset";
    return "night";
  }

  // ---------- ramps (ART.md §2, ban 3) ----------
  // Any mass wider than ~24px must be a ramp, not one flat colour. Derives the
  // light and shadow bands from a base so scenery gets depth without anybody
  // hand-picking new hexes.
  //
  // "Light shifts warmer, shadow shifts cooler" has to be done by ANCHOR, not by
  // a fixed hue offset: for a green (H≈140) a naive +4 goes toward cyan, i.e.
  // colder — the opposite of the rule. So light rotates toward the warm anchor
  // (45°, sunlight) and shadow toward the cool anchor (250°, skylight), each
  // along the shorter arc, and shadow is clamped so it can never arrive at the
  // cold navy this project bans.
  const WARM_ANCHOR = 45;
  const COOL_ANCHOR = 250;

  function hexToHsl(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    const l = (max + min) / 2;
    if (!d) return { h: 0, s: 0, l: l * 100 };
    const s = d / (1 - Math.abs(2 * l - 1));
    let h;
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
    return { h: (h + 360) % 360, s: s * 100, l: l * 100 };
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
    const seg = Math.floor(h / 60) % 6;
    const rgb = [[c,x,0],[x,c,0],[0,c,x],[0,x,c],[x,0,c],[c,0,x]][seg];
    return "#" + rgb.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
  }

  // Rotate `h` toward `anchor` by `deg`, along the shorter arc.
  function towardHue(h, anchor, deg) {
    let diff = ((anchor - h + 540) % 360) - 180;
    return h + Math.sign(diff) * Math.min(deg, Math.abs(diff));
  }

  function ramp(hex) {
    const { h, s, l } = hexToHsl(hex);
    return {
      base: hex,
      light: hslToHex(towardHue(h, WARM_ANCHOR, 8), s - 8, Math.min(94, l + 14)),
      // A flat −18 collapses already-dark bases to near-black: night's ground
      // (L≈31) became #0a1f1a, which read as a hole and made the trees vanish
      // against the hills. Floor it proportionally so dark phases stay legible.
      shadow: hslToHex(towardHue(h, COOL_ANCHOR, 6), s + 6, Math.max(l * 0.55, l - 18)),
    };
  }

  // Phase-aware storybook backdrop. Every layer uses the same navy contour
  // and flat paper-like color construction as the UI, so scenery and controls
  // feel like pieces from one physical playset.
  // Each chapter's land (LettersWorlds biomeOf) dresses the same three ground
  // bands, so an activity sits in the land the map promised: snowy peaks behind
  // the far hills, a lagoon or river between the bands, fruit trees, reeds or
  // lanterns at the edges. Everything stays in the outer fifth or below the
  // ridge line — the centre belongs to the cards.
  const BIOMES = ["meadow", "orchard", "lagoon", "night", "peaks", "river"];
  function biomeScenery(biome, night, ink) {
    const water = night ? { base: "#4a4d84", light: "#6064a0", deep: "#34375f" } : { base: "#96ecff", light: "#ccfbef", deep: "#62cdf4" };
    const reeds = (x, y, k = 1) => `<g class="art-reeds" transform="translate(${x} ${y}) scale(${k})" stroke-linecap="round">
        <path d="M0 0Q-4-30-12-52M6 0Q8-34 4-62M12 0Q18-26 28-44" fill="none" stroke="${night ? "#2f5c46" : "#4e9677"}" stroke-width="4"/>
        <path d="M4-62Q0-74 4-84Q9-74 4-62Z" fill="#70501b" stroke="${ink}" stroke-width="1.6"/>
        <path d="M-12-52Q-18-62-15-72Q-9-62-12-52Z" fill="#70501b" stroke="${ink}" stroke-width="1.6"/>
      </g>`;
    const ripples = (pts) => `<g fill="none" stroke="${water.light}" stroke-width="3" stroke-linecap="round" opacity="0.9">${pts.map(([x, y, w]) => `<path d="M${x} ${y}q${w / 2}-5 ${w} 0"/>`).join("")}</g>`;
    if (biome === "peaks") {
      const rock = night ? { base: "#4a4d84", light: "#6064a0" } : { base: "#c9bda4", light: "#e5dcc8" };
      return { far: `<g class="art-peaks">
        <path d="M-30 470L92 292L170 392L252 318L350 450Z" fill="${rock.base}"/>
        <path d="M92 292L120 470H-30ZM252 318L268 450H170Z" fill="${rock.light}"/>
        <path d="M480 452L602 306L668 372L744 280L840 452Z" fill="${rock.base}"/>
        <path d="M602 306L628 452H480ZM744 280L760 452H668Z" fill="${rock.light}"/>
        <path d="M92 292L114 324L100 318L88 330L76 322ZM252 318L268 342L254 338L242 346ZM602 306L622 330L608 326L596 336L586 328ZM744 280L764 308L750 302L738 314L728 306Z" fill="#fffdf7"/>
      </g>` };
    }
    if (biome === "lagoon") {
      return {
        water: `<g class="art-lagoon"><path d="M-10 498Q190 466 400 486Q610 506 812 474L812 572L-10 572Z" fill="${water.base}"/>
          <path d="M-10 498Q190 466 400 486Q610 506 812 474L812 486Q610 518 400 498Q190 478-10 510Z" fill="${water.light}" opacity="0.7"/>
          ${ripples([[150, 512, 34], [560, 520, 40], [330, 530, 26]])}
          <g fill="${night ? "#2f5c46" : "#4e9677"}"><path d="M612 538a18 7 0 1 0 6-7l-6 7Z"/><path d="M196 532a14 6 0 1 0 5-6l-5 6Z"/></g>
          <circle cx="618" cy="530" r="4" fill="#ffa798" stroke="${ink}" stroke-width="1.6"/></g>`,
        props: `${reeds(36, 560, 1)}${reeds(92, 574, 0.75)}${reeds(742, 574, 0.9)}`,
        noTrees: "both",
      };
    }
    if (biome === "river") {
      return {
        props: `<g class="art-river">
          <path d="M812 448Q640 468 540 496Q420 530 300 552Q170 576-10 578" fill="none" stroke="${night ? "#2f5c46" : "#e5dcc8"}" stroke-width="54" stroke-linecap="round" data-ribbon/>
          <path d="M812 448Q640 468 540 496Q420 530 300 552Q170 576-10 578" fill="none" stroke="${water.base}" stroke-width="40" stroke-linecap="round" data-ribbon/>
          <path d="M812 440Q640 460 540 488Q420 522 300 544Q170 568-10 570" fill="none" stroke="${water.light}" stroke-width="8" stroke-linecap="round" opacity="0.7" data-ribbon/>
          ${ripples([[600, 476, 30], [380, 530, 28], [120, 572, 30]])}
        </g>${reeds(232, 548, 0.7)}${reeds(700, 540, 0.8)}`,
        noTrees: "right",
      };
    }
    if (biome === "orchard") {
      // 2026-10-18: the constructed DetailKit tree when available.
      const fruit = (x, y, k) => ns.DetailKit ? `<g transform="translate(${x} ${y}) scale(${(k * 0.85).toFixed(2)})" class="art-fruit-tree">${ns.DetailKit.tree({ kind: "apple", seed: x, leaf: night ? ["#4e9677", "#2f5c46", "#23253f"] : ["#b7e779", "#7fce54", "#4e9677"] })}</g>` : fruitV1(x, y, k);
      const fruitV1 = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" class="art-fruit-tree">
          <ellipse cx="0" cy="4" rx="30" ry="6" fill="${night ? "#23253f" : "#4e9677"}" opacity="0.3"/>
          <path d="M0 2V-34" stroke="#70501b" stroke-width="8" stroke-linecap="round"/>
          <circle cx="0" cy="-58" r="36" fill="${night ? "#2f5c46" : "#4e9677"}"/>
          <path d="M-30-66Q-24-90 0-92Q22-90 30-70Q8-82-30-66Z" fill="${night ? "#4e9677" : "#7fce54"}"/>
          ${[[-16, -60, "#ee806f"], [12, -44, "#f3c955"], [18, -70, "#ee806f"], [-6, -38, "#ee806f"]].map(([fx, fy, c]) => `<circle cx="${fx}" cy="${fy}" r="6" fill="${c}" stroke="${ink}" stroke-width="1.6"/>`).join("")}
        </g>`;
      return {
        far: `<g class="art-orchard-row" fill="${night ? "#2f5c46" : "#4e9677"}" opacity="0.7">${[[150, 404], [196, 410], [240, 418], [652, 412], [700, 402]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 2 ? 15 : 19}"/>`).join("")}</g>`,
        props: `${fruit(104, 512, 1)}${fruit(712, 546, 1.08)}`,
        noTrees: "both",
      };
    }
    if (biome === "night") {
      const lantern = (x, y) => `<g class="art-lantern" transform="translate(${x} ${y}) scale(1.35)">
          <path d="M0 0V-58M0-58H16" fill="none" stroke="#70501b" stroke-width="4" stroke-linecap="round"/>
          ${night ? `<circle cx="16" cy="-38" r="22" fill="#ffe49a" opacity="0.32"/>` : ""}
          <path d="M16-58V-52" stroke="#70501b" stroke-width="2.4"/>
          <rect x="7" y="-52" width="18" height="24" rx="5" fill="${night ? "#ffe49a" : "#f3c955"}" stroke="${ink}" stroke-width="1.6"/>
          <path d="M5-52H27M5-28H27" stroke="#70501b" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
      return { props: `${lantern(160, 522)}${lantern(650, 548)}` };
    }
    return {};
  }

  // Living lands (2026-10-01): a few small creatures that belong to each land
  // move through the scenery — never over the cards (outer fifth, sky corners,
  // or water bands), never interactive, and gone entirely under reduced
  // motion (a frozen fish in mid-air is worse than no fish). Each creature is
  // an outer <g> that travels and an inner group that flaps or bobs.
  function landLife(biome, night, ink) {
    const butterfly = (cls, x, y, wing, delay) => `<g class="life-travel ${cls}" style="animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(1.5)">
        <g class="life-flap"><path d="M0 0C-9-12-17-4-11 3C-7 7-2 4 0 0ZM0 0C9-12 17-4 11 3C7 7 2 4 0 0Z" fill="${wing}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/></g>
        <path d="M0-5V5" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
    const bird = (cls, x, y, delay) => `<g class="life-travel ${cls}" style="animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(1.4)"><path class="life-glide" d="M-14 0Q-7-8 0 0Q7-8 14 0" fill="none" stroke="${night ? "#6064a0" : "#4a3620"}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
    if (night) {
      // Night: moths around the warm spots, and in the lagoon a moon-glint fish.
      const moth = (cls, x, y, delay) => `<g class="life-travel ${cls}" style="animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(1.4)"><g class="life-flap"><path d="M0 0C-6-8-11-2-7 2ZM0 0C6-8 11-2 7 2Z" fill="#e5dcc8" stroke="#6064a0" stroke-width="1.6"/></g></g></g>`;
      if (biome === "night") return `<g class="art-life" data-life="night">${moth("life-orbit-a", 182, 478, 0)}${moth("life-orbit-b", 672, 504, 1.4)}</g>`;
      if (biome !== "lagoon") return `<g class="art-life" data-life="${biome}">${[[96, 470, 0], [730, 492, 1.7], [150, 520, 3.1]].map(([x, y, d]) => `<g class="life-travel life-hover-${d > 1 ? "b" : "a"}" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="9" fill="#ffe49a" opacity="0.3"/><circle cx="${x}" cy="${y}" r="3.6" fill="#ffe49a"/></g>`).join("")}</g>`;
      if (biome === "lagoon") return `<g class="art-life" data-life="lagoon"><g class="life-jump"><g transform="translate(560 520)"><path d="M-10 0Q0-8 10 0Q0 8-10 0ZM10 0L16-5V5Z" fill="#6064a0" stroke="#34375f" stroke-width="1.6"/></g></g></g>`;
      return "";
    }
    if (biome === "orchard") {
      const petal = (x, delay) => `<g class="life-fall" style="animation-delay:${delay}s"><g transform="translate(${x} 380)"><path class="life-spin" d="M0-5C4-5 5 0 0 5C-5 0-4-5 0-5Z" fill="#ffa798" stroke="${ink}" stroke-width="1.6"/></g></g>`;
      return `<g class="art-life" data-life="orchard">${petal(88, 0)}${petal(126, 3.1)}${petal(700, 1.6)}${petal(742, 4.4)}
        <g class="life-travel life-hover-a"><g transform="translate(150 430) scale(1.3)"><g class="life-bob"><ellipse rx="6" ry="4.5" fill="#f3c955" stroke="${INK}" stroke-width="1.6"/><path d="M-1-4V4M2-4V4" stroke="${INK}" stroke-width="1.6"/><ellipse cx="-1" cy="-7" rx="4" ry="3" fill="#fffdf7" stroke="${ink}" stroke-width="1.6"/></g></g></g></g>`;
    }
    if (biome === "lagoon") {
      return `<g class="art-life" data-life="lagoon">
        <g class="life-jump"><g transform="translate(560 520)"><path d="M-10 0Q0-8 10 0Q0 8-10 0ZM10 0L16-5V5Z" fill="#ffa06e" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-5" cy="-1" r="1.2" fill="${INK}"/></g></g>
        <g class="life-ring"><ellipse cx="610" cy="526" rx="14" ry="4" fill="none" stroke="#ccfbef" stroke-width="2.4"/></g>
        <g class="life-travel life-hover-b"><g transform="translate(120 470) scale(1.3)"><g class="life-flap"><path d="M0 0L-14-4L-14 2ZM0 0L14-4L14 2Z" fill="#ccfbef" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/></g><path d="M-1 0H12" stroke="#3a8fc4" stroke-width="2.4" stroke-linecap="round"/></g></g></g>`;
    }
    if (biome === "peaks") return `<g class="art-life" data-life="peaks">${bird("life-glide-a", -40, 210, 0)}${bird("life-glide-b", -40, 250, 6)}</g>`;
    if (biome === "river") {
      return `<g class="art-life" data-life="river"><g class="life-drift"><g transform="translate(812 452) scale(1.3)"><g class="life-bob">
        <path d="M-12 0Q0 6 12 0L8-3H-8Z" fill="#7fce54" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0-3V-12" stroke="${INK}" stroke-width="1.6"/></g></g></g>
        ${butterfly("life-hover-a", 120, 470, "#b49fcf", 0)}</g>`;
    }
    return `<g class="art-life" data-life="meadow">${butterfly("life-hover-a", 140, 440, "#ffa798", 0)}${butterfly("life-hover-b", 680, 470, "#b49fcf", 2.2)}</g>`;
  }

  // Daily weather (2026-10-01): one weather per calendar day, from the date
  // alone so it is the same all day and on every screen — clear, breezy,
  // drizzle or (by day) a rainbow. Purely scenery: it never changes play.
  const WEATHERS = ["clear", "clear", "clear", "clear", "breezy", "breezy", "drizzle", "drizzle", "rainbow", "rainbow"];
  function weatherFor(date = new Date(), phase = dayPhase()) {
    const key = typeof date === "string" ? date : `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
    let h = 2166136261;
    for (const c of key) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    const pick = WEATHERS[(h >>> 0) % WEATHERS.length];
    return pick === "rainbow" && phase === "night" ? "clear" : pick;
  }
  function weatherLayer(weather, phase = dayPhase()) {
    if (weather === "breezy") {
      const leaf = (y, d, k, c) => `<svg class="wx-leaf" style="top:${y}%;animation-delay:${d}s;--k:${k}" viewBox="-12 -8 24 16" aria-hidden="true"><path d="M-10 0Q0-9 10 0Q0 9-10 0Z" fill="${c}" stroke="#4a3620" stroke-width="1.6"/><path d="M-8 0H8" stroke="#4e9677" stroke-width="1.6"/></svg>`;
      return `<div class="lg-weather" data-weather="breezy" aria-hidden="true">${leaf(18, 0, 1, "#7fce54")}${leaf(34, 3.4, .8, "#b7e779")}${leaf(52, 6.1, 1.1, "#f3c955")}${leaf(26, 8.8, .9, "#7fce54")}</div>`;
    }
    if (weather === "drizzle") {
      // Fixed, irregular anchors keep each short fall local to the scenery.
      // The outer eight remain in lessons; the map also gets the middle drops.
      const anchors = [[6, 10], [17, 38], [8, 72], [21, 14], [86, 21], [94, 54], [80, 66], [91, 84],
        [32, 9], [46, 32], [61, 12], [72, 48], [35, 66], [53, 82], [67, 70], [28, 47]];
      const drops = anchors.map(([x, y], i) => `<i class="wx-drop${i >= 8 ? " is-middle" : ""}" style="--wx-x:${x}%;--wx-y:${y}%;--wx-length:${i % 3 === 0 ? 16 : 11}px;--wx-duration:${3.2 + (i % 4) * .3}s;--wx-delay:-${(i * .73 % 4).toFixed(2)}s"></i>`).join("");
      return `<div class="lg-weather" data-weather="drizzle" data-phase="${phase === "night" ? "night" : "day"}" aria-hidden="true"><div class="wx-rain">${drops}</div></div>`;
    }
    if (weather === "rainbow" && phase !== "night") {
      const bands = ["#ee806f", "#f3c955", "#7fce54", "#62cdf4"].map((c, i) => `<path d="M${20 + i * 14} 200A${180 - i * 14} ${180 - i * 14} 0 0 1 ${380 - i * 14} 200" fill="none" stroke="${c}" stroke-width="14" data-ribbon/>`).join("");
      return `<div class="lg-weather" data-weather="rainbow" aria-hidden="true"><svg class="wx-rainbow" viewBox="0 0 400 210">${bands}<path d="M0 200Q20 176 48 186Q66 168 88 184Q100 196 96 206H0Z" fill="#fffdf7"/><path d="M304 206Q300 188 322 184Q338 168 360 184Q388 176 400 200V206Z" fill="#fffdf7"/></svg></div>`;
    }
    return "";
  }

  // Moon Calendar (v10, 2026-10-02): the garden keeps the Islamic calendar
  // (Umm al-Qura, via the browser) — Ramadan lanterns and a crescent moon, Eid
  // bunting. Decoration and gifts only; no counting, no pressure.
  function hijri(date = new Date()) {
    for (const cal of ["islamic-umalqura", "islamic"]) {
      try {
        const parts = new Intl.DateTimeFormat(`en-u-ca-${cal}`, { year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date);
        const get = (t) => Number(parts.find((p) => p.type === t)?.value);
        const out = { year: get("year"), month: get("month"), day: get("day") };
        if (out.month >= 1 && out.month <= 12) return out;
      } catch {}
    }
    return null;
  }
  function season(date = new Date()) {
    const h = hijri(date);
    if (!h) return null;
    if (h.month === 9) return "ramadan";
    if (h.month === 10 && h.day <= 3) return "eid-fitr";
    if (h.month === 12 && h.day >= 10 && h.day <= 13) return "eid-adha";
    return null;
  }
  // An Eid gift waits about a week for a child who was away. The names are
  // season()'s, because the once-a-year tag is made from them.
  function giftSeason(date = new Date()) {
    const h = hijri(date);
    if (h?.month === 10 && h.day <= 10) return "eid-fitr";
    if (h?.month === 12 && h.day >= 10 && h.day <= 20) return "eid-adha";
    return null;
  }
  // A whole garland, pinned at both ends, that fits between the buttons. Drawn
  // in three lengths; styles/letters-devices.css shows the one with room.
  function seasonLayer(kind, phase = dayPhase()) {
    if (!kind) return "";
    const ink = "#4a3620", ramadan = kind === "ramadan";
    const lamp = (x, y, i) => {
      const c = ["#ee806f", "#62cdf4", "#f3c955", "#b49fcf"][i % 4];
      return `<g transform="translate(${x} ${y})"><g class="season-lamp"><path d="M0 0V8" stroke="${ink}" stroke-width="2.4"/>${phase === "night" ? `<circle cy="24" r="20" fill="#ffe49a" opacity=".35"/>` : ""}<path d="M-9 14Q-8 7 0 7Q8 7 9 14Z" fill="#c69434" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-10 14H10L13 25L9 35H-9L-13 25Z" fill="${c}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M-4 16L-5 25L-4 33M4 16L5 25L4 33" fill="none" stroke="#fffaf0" stroke-width="1.6" opacity=".8"/><path d="M-10 35H10L7 41H-7Z" fill="#c69434" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/></g></g>`;
    };
    const flag = (x, y, i) => `<path d="M${x - 15} ${y - 1}H${x + 15}L${x} ${y + 27}Z" fill="${["#ee806f", "#f3c955", "#7fce54", "#62cdf4", "#b49fcf"][i % 5]}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    const crescent = (x, y) => `<g transform="translate(${x} ${y + 21})"><path d="M0-20V-14" stroke="${ink}" stroke-width="2.4"/><path d="M5-14A16 16 0 1 0 12 10A12 12 0 1 1 5-14Z" fill="#ffe49a" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/><path transform="translate(8 -1)" d="M0-7L2-2.5L7-2L3 1L4.5 6L0 3L-4.5 6L-3 1L-7-2L-2-2.5Z" fill="#f3c955" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
    const garland = (n) => {
      const w = n * 64 + 20, count = ramadan ? n : n * 2 - 1, end = 10, dip = 16;
      const hang = Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count, x = Math.round(end + t * (w - 2 * end)), y = Math.round(9 + 4 * t * (1 - t) * dip);
        return ramadan ? lamp(x, y, i) : i === (count - 1) / 2 ? crescent(x, y) : flag(x, y, i);
      }).join("");
      const pin = (x) => `<circle cx="${x}" cy="9" r="5" fill="#f3c955" stroke="${ink}" stroke-width="2.4"/>`;
      return `<svg class="season-${n}" viewBox="0 0 ${w} 72" preserveAspectRatio="xMidYMin meet"><path d="M${end} 9Q${w / 2} ${9 + dip * 2} ${w - end} 9" fill="none" stroke="#70501b" stroke-width="3"/>${hang}${pin(end)}${pin(w - end)}</svg>`;
    };
    return `<div class="lg-season" data-season="${kind}" aria-hidden="true">${[3, 5, 7].map(garland).join("")}</div>`;
  }

  // Seasons of the Year (v21, 2026-10-02): spring blossoms, autumn leaves,
  // winter snow, falling gently over every scene; summer is the garden as it
  // is. Months follow the household's hemisphere (a grown-up setting).
  function yearSeason(date = new Date(), south = false) {
    const m = (date.getMonth() + (south ? 6 : 0)) % 12;
    return m >= 2 && m <= 4 ? "spring" : m >= 5 && m <= 7 ? "summer" : m >= 8 && m <= 10 ? "autumn" : "winter";
  }
  function yearLayer(kind) {
    const fall = (n, art) => Array.from({ length: n }, (_, i) => `<span class="yr-fall" style="left:${(i * 53 + 7) % 100}%;animation-delay:${-(i * 1.7).toFixed(1)}s;animation-duration:${(9 + (i % 4) * 2.2).toFixed(1)}s">${art(i)}</span>`).join("");
    if (kind === "spring") return `<div class="lg-year" data-year="spring" aria-hidden="true">${fall(8, (i) => `<svg viewBox="-8 -8 16 16"><path d="M0-6C4-6 5 0 0 6C-5 0-4-6 0-6Z" fill="${i % 2 ? "#ffa798" : "#fffaf0"}" stroke="#c25a49" stroke-width="1.6"/></svg>`)}</div>`;
    if (kind === "autumn") return `<div class="lg-year" data-year="autumn" aria-hidden="true">${fall(7, (i) => `<svg viewBox="-10 -8 20 16"><path d="M-8 0Q0-8 8 0Q0 8-8 0Z" fill="${["#e8743c", "#f3c955", "#c25a49"][i % 3]}" stroke="#70501b" stroke-width="1.6"/><path d="M-6 0H6" stroke="#70501b" stroke-width="1.6"/></svg>`)}</div>`;
    if (kind === "winter") return `<div class="lg-year" data-year="winter" aria-hidden="true">${fall(12, () => `<svg viewBox="-6 -6 12 12"><circle r="4" fill="#fffdf7" stroke="#ccfbef" stroke-width="1.6"/></svg>`)}</div>`;
    return "";
  }

  // The storybook page behind every learning screen and menu: open sky, two
  // clouds and three quiet hills. Nothing here can be tapped, counted or read,
  // so the letter is always the most detailed thing on the page.
  function storybook(biome = "meadow") {
    const id = gradId(), land = BIOMES.includes(biome) ? biome : "meadow";
    // Far things are soft and carry no ink; only the near corners are inked.
    // Phones show x 262–538 of this drawing, so each side repeats its frame.
    const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M8 40Q-8 40 -8 26Q-6 12 12 14Q18 -4 38 0Q54 4 56 16Q74 12 78 26Q80 40 64 40Z" fill="#fffaf0"/><path d="M8 40Q-8 40 -8 26Q0 34 14 31Q30 38 44 31Q62 37 78 26Q80 40 64 40Z" fill="#ccfbef"/></g>`;
    const far = (x, y, k, fill = "#4e9677") => `<g transform="translate(${x} ${y}) scale(${k})" opacity=".46"><path d="M-2.4 0V-20H2.4V0Z" fill="#70501b" opacity=".6"/><path d="M0-52C13-52 19-41 18-32C24-22 13-12 0-13C-13-12-24-22-18-32C-19-41-13-52 0-52Z" fill="${fill}"/><path d="M-3-48C-12-47-15-39-13-33C-9-39-6-43 1-46Z" fill="#b7e779"/></g>`;
    const pine = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" opacity=".6"><path d="M-2.4 0V-10H2.4V0Z" fill="#70501b" opacity=".6"/><path d="M0-62L13-38H8L17-22H10L20-8H-20L-10-22H-17L-8-38H-13Z" fill="#4e9677"/></g>`;
    const blossom = (x, y, k) => far(x, y, k, "#ffa798");
    const tuft = (x, y, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-9 0Q-10-9-15-13M-3 0Q-4-14-6-20M3 0Q4-12 9-17M9 0Q10-7 15-9" fill="none" stroke="#4e9677" stroke-width="3" stroke-linecap="round"/>`;
    const flower = (x, y, k, fill) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 22Q-1 12 0 0M0 15Q8 14 10 7" fill="none" stroke="#4e9677" stroke-width="3" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map((r) => `<ellipse cy="-6.6" rx="4.6" ry="6" transform="rotate(${r})" fill="${fill}" stroke="${INK}" stroke-width="1.6"/>`).join("")}<circle r="4" fill="#fffaf0" stroke="${INK}" stroke-width="1.6"/></g>`;
    const bush = (x, y, k, flip = 1) => `<g transform="translate(${x} ${y}) scale(${k * flip} ${k})"><path d="M-46 34Q-54 6-30 4Q-28-18-6-14Q12-26 24-6Q46-6 44 34Z" fill="#7fce54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-46 34Q-48 22-40 16Q-22 30 0 24Q26 30 43 18Q45 26 44 34Z" fill="#4e9677" opacity=".5"/><path d="M-26 8Q-22-6-10-7M8-9Q16-12 20-2" fill="none" stroke="#b7e779" stroke-width="4" stroke-linecap="round"/></g>`;
    const tree = { orchard: blossom, peaks: pine, night: pine }[land] || far;
    const trees = [[-120, 356, 1.1], [40, 350, .9], [92, 356, 1.2], [272, 372, .74], [292, 375, .95], [512, 360, .9], [532, 356, 1.15], [690, 343, 1], [730, 342, 1.3], [930, 352, 1.1]];
    const mountains = land === "peaks" ? `<path d="M-400 400L-60 250L60 330L250 214L372 330L470 262L640 352L800 226L1200 400Z" fill="#62cdf4" opacity=".35"/><path d="M250 214L290 252L266 262L244 248L218 256ZM800 226L838 254L806 264L772 250ZM470 262L496 280L472 288L446 280Z" fill="#fffdf7" opacity=".8"/>` : "";
    const water = land === "lagoon" || land === "river";
    const middle = water
      ? `<path d="M-400 452Q-60 404 210 434Q470 462 800 420Q1000 398 1200 440V600H-400Z" fill="#96ecff"/><path d="M-400 462Q-60 414 210 444Q470 472 800 430Q1000 408 1200 450" fill="none" stroke="#fffdf7" stroke-width="4" opacity=".7"/><path d="M250 482h34M300 496h20M492 474h30M470 500h38M80 480h40M640 470h44M700 492h26" stroke="#fffdf7" stroke-width="4" stroke-linecap="round" opacity=".7"/>`
      : `<path d="M-400 470Q-60 400 210 446Q470 490 800 428Q1000 400 1200 452V600H-400Z" fill="#93ab6c" opacity=".28"/><path d="M-400 474Q-60 404 210 450Q470 494 800 432Q1000 404 1200 456V600H-400Z" fill="#b7e779"/><path d="M-400 474Q-60 404 210 450Q470 494 800 432Q1000 404 1200 456V600H-400Z" fill="#7fce54" opacity=".55"/>`;
    return `
    <svg class="art-backdrop art-storybook" data-biome="${land}" viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0.1" stop-color="#96ecff"/><stop offset="0.66" stop-color="#ccfbef"/><stop offset="1" stop-color="#ccfbef"/></linearGradient></defs>
      <rect x="-400" y="0" width="1600" height="600" fill="url(#${id})"/>
      <g class="art-clouds">${cloud(118, 96, 1.05)}${cloud(268, 182, .56)}${cloud(486, 214, .44)}${cloud(640, 118, 1.1)}</g>
      ${mountains}
      <path d="M-400 408Q-160 332 120 350Q330 372 520 338Q760 300 1200 372V600H-400Z" fill="#93ab6c" opacity=".32"/>
      ${trees.map(([x, y, k]) => tree(x, y + 6, k)).join("")}
      <path d="M-400 420Q-120 330 170 362Q400 388 560 350Q760 312 1200 380V600H-400Z" fill="#b7e779"/>
      ${middle}
      <path d="M-400 543Q0 481 330 523Q620 557 1200 495V600H-400Z" fill="#4e9677" opacity=".3"/>
      <path d="M-400 548Q0 486 330 528Q620 562 1200 500V600H-400Z" fill="#7fce54"/>
      <g class="art-near">${bush(60, 566, 1.3)}${bush(268, 576, .62)}${bush(536, 580, .7, -1)}${bush(742, 562, 1.4, -1)}
      ${tuft(140, 556)}${tuft(306, 592, .62)}${tuft(494, 594, .62)}${tuft(650, 566)}${tuft(400, 586, .5)}
      ${flower(124, 556, 1.1, "#ffa798")}${flower(296, 574, .62, "#ffa798")}${flower(507, 576, .66, "#ffe49a")}${flower(676, 556, 1.1, "#ffe49a")}</g>
    </svg>`;
  }

  function backdrop(phase = dayPhase(), biome = "meadow") {
    const p = PHASES[phase] || PHASES.day;
    const night = phase === "night";
    const sceneryInk = night ? "#4a4d84" : "#a89478";
    const land = biomeScenery(BIOMES.includes(biome) ? biome : "meadow", night, sceneryInk);
    const celestial = night
      ? `<g class="art-moon">
           <circle cx="620" cy="82" r="62" fill="#6064a0" opacity="0.4"/>
           <circle cx="620" cy="82" r="54" fill="#6064a0" opacity="0.55"/>
           ${season() === "ramadan"
             ? `<path d="M632 36A47 47 0 1 0 640 128A36 36 0 1 1 632 36Z" fill="#e5dcc8" stroke="${sceneryInk}" stroke-width="3"/>`
             : `<circle cx="620" cy="82" r="47" fill="#e5dcc8" stroke="${sceneryInk}" stroke-width="3"/>`}
           <circle cx="603" cy="72" r="9" fill="#e5dcc8" stroke="${sceneryInk}" stroke-width="1.6"/>
           <circle cx="636" cy="98" r="6" fill="#e5dcc8" stroke="${sceneryInk}" stroke-width="1.6"/>
           <circle cx="633" cy="65" r="4.4" fill="#e5dcc8"/>
         </g>
         <g fill="#fffaf0" class="art-stars">
           ${[[90, 60, 3], [220, 120, 2.4], [340, 50, 3.4], [470, 140, 2.2], [560, 40, 2.8], [150, 190, 2], [720, 200, 2.6], [400, 220, 2.2]]
             // Night stars are quiet four-point glints and dots — never the
             // five-point gold star, which means "you earned this".
             .map(([x, y, r], i) => i % 3 === 0
               ? `<path d="M${x} ${y - r * 2.4}Q${x} ${y} ${x + r * 2.4} ${y}Q${x} ${y} ${x} ${y + r * 2.4}Q${x} ${y} ${x - r * 2.4} ${y}Q${x} ${y} ${x} ${y - r * 2.4}Z" style="animation-delay:${i * 0.6}s"/>`
               : `<circle cx="${x}" cy="${y}" r="${r}" opacity="0.85" style="animation-delay:${i * 0.6}s"/>`)
             .join("")}
         </g>`
      : `<g class="art-sun-glow">
           <circle cx="620" cy="88" r="76" fill="#ffe49a" opacity="0.28"/>
           <circle cx="620" cy="88" r="63" fill="#ffe49a" opacity="0.45"/>
           <circle cx="620" cy="88" r="51" fill="${p.accent}" stroke="${sceneryInk}" stroke-width="3"/>
           <circle cx="604" cy="72" r="13" fill="#fffaf0" opacity="0.55"/>
         </g>`;
    const skyId = gradId();
    return `
    <svg class="art-backdrop" data-biome="${BIOMES.includes(biome) ? biome : "meadow"}" viewBox="0 0 800 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="${skyId}" x1="0" y1="0" x2="0" y2="1">
          <!-- Held FLAT through the top quarter on purpose. A seam kept showing
               where the promoted .map-scroll layer begins (~66px down) — chased
               it through the backdrop, the filter, the body gradient and layer
               promotion without pinning the compositor's reason. Holding both
               sides of that region at the same colour as the flat <body> makes
               the seam invisible regardless of the cause, which beats a fix that
               depends on knowing it. -->
          <stop offset="0" stop-color="${p.hi}"/>
          <stop offset="0.26" stop-color="${p.hi}"/>
          <stop offset="0.72" stop-color="${p.lo}"/>
          <stop offset="1" stop-color="${p.lo}"/>
        </linearGradient>
      </defs>
      <!-- The sky belongs to the scenery, not to <body>. It used to be a body
           gradient showing through this SVG; the SVG is anchored yMax with slice
           while the body gradient is sized to the viewport, so the two never
           agreed and left a flat band across the top of the map.
           Sized to the viewBox exactly, NOT over-sized: the gradient then starts
           at the top of the visible area, so it matches the flat body colour
           (also --lg-sky-hi) and any strip the compositor doesn't cover is
           indistinguishable instead of a visible bar. Widened horizontally only,
           since slice crops left/right on tall screens. -->
      <rect x="-400" y="0" width="1600" height="600" fill="url(#${skyId})"/>
      <g class="art-scenery-tint">
      ${celestial}
      ${(() => {
        // Clouds are far-layer masses: no contour (§3). A cooler underside
        // shows below a lit top, the same two-tone trick as the hill ridges.
        const top = night ? "#6064a0" : "#fffdf7";
        const under = night ? "#4a4d84" : phase === "sunset" ? "#ffa798" : "#e5dcc8";
        const cloud = d => `<path d="${d}" fill="${under}"/><path d="${d}" fill="${top}" transform="translate(0 -7)"/>`;
        return `<g opacity="${night ? 0.8 : 0.95}" class="art-clouds">
        <g class="art-cloud-a">${cloud("M78 122 Q83 92 112 98 Q124 64 160 84 Q181 70 201 92 Q229 91 236 119 Q205 133 156 130 Q111 134 78 122 Z")}</g>
        <g class="art-cloud-b">${cloud("M362 91 Q368 66 392 70 Q403 44 432 61 Q451 51 466 70 Q489 70 496 91 Q467 102 429 100 Q391 104 362 91 Z")}</g>
      </g>`;
      })()}
      ${land.far || ""}
      ${[
        { d: "M-10 445 Q145 370 305 429 Q462 480 625 417 Q727 380 812 425 L812 615 L-10 615 Z", c: p.far, crest: 13 },
        { d: "M-10 485 Q198 392 420 462 Q622 526 812 440 L812 615 L-10 615 Z", c: p.mid, crest: 15 },
        { d: "M-10 535 Q257 450 521 522 Q682 565 812 516 L812 615 L-10 615 Z", c: p.near, crest: 17 },
      ]
        .map(({ d, c, crest }, band) => {
          // Ramped ground plane (ban 3): the silhouette in the light tone, with
          // the base mass dropped over it so only a sunlit strip along the ridge
          // shows. Two tones per band, no contour — the ridge reads by value,
          // which is how Toca separates ground planes.
          const r = ramp(c);
          const hills = `<path d="${d}" fill="${r.light}"/><path d="${d}" fill="${r.base}" transform="translate(0 ${crest})"/>`;
          // Lagoon water lies between the middle and near bands.
          return band === 2 ? `${land.water || ""}${hills}` : hills;
        })
        .join("")}
      ${(() => {
        // Trees are the darkest scenery in every phase, which is what supplies
        // the dark tier §4 demands. Crown gets a light kiss so it ramps too.
        // The trunks are stroke-drawn, so the group must carry a stroke or they
        // vanish — they read as shade-on-shade here, not as a contour.
        const t = ramp(p.near);
        const left = land.noTrees !== "both", right = !land.noTrees;
        return `<g fill="${t.shadow}" stroke="${t.shadow}" stroke-width="4" stroke-linecap="round">
        ${left ? `<path d="M113 501V457M113 484L101 473M113 478L125 465" fill="none"/>
        <path d="M88 465Q73 449 88 437Q85 416 107 421Q126 410 135 430Q156 436 140 458Q130 477 113 467Q98 477 88 465Z"/>` : ""}
        ${right ? `<path d="M704 535V482M704 514L689 500M704 505L719 491" fill="none"/>
        <path d="M677 490Q659 474 676 457Q674 437 697 441Q717 427 729 451Q751 460 735 481Q727 503 704 493Q690 502 677 490Z"/>` : ""}
      </g>
      <g fill="${t.light}" opacity="0.45">
        ${left ? `<path d="M86 444Q88 425 106 427Q120 416 129 433Q105 427 94 450Z"/>` : ""}
        ${right ? `<path d="M675 464Q678 444 697 448Q713 435 723 454Q695 445 685 472Z"/>` : ""}
      </g>`;
      })()}
      ${land.props || ""}
      <g class="art-ground-flowers">
      ${[[246,526,1,'#ffa798'],[562,548,.9,'#b49fcf'],[386,566,.85,'#62cdf4']].map(([x,y,k,color])=>`<g transform="translate(${x} ${y}) scale(${k})">
        <ellipse cx="0" cy="23" rx="14" ry="3" fill="${night?'#3b2a19':'#4e9677'}" opacity=".22"/>
        <path d="M0 21Q3 10 0 0" fill="none" stroke="${night?'#4e9677':'#4e9677'}" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M1 17Q-10 16-10 8Q-2 8 1 17M2 13Q12 13 13 5Q5 5 2 13" fill="${night?'#4e9677':'#93ab6c'}"/>
        <g fill="${color}" stroke="${sceneryInk}" stroke-width="1.6" opacity="${night?.7:1}">${[0,72,144,216,288].map(angle=>`<ellipse cy="-5" rx="3.8" ry="6" transform="rotate(${angle})"/>`).join('')}
        <circle r="3.5" fill="#ffe49a"/><circle cx="-1" cy="-1.5" r="1" fill="#ffe49a" stroke="none"/></g>
      </g>`).join('')}
      </g>
      <g fill="#fffaf0" stroke="${sceneryInk}" stroke-width="1.6" opacity="0.8">
        <path d="M42 556 q14 -14 28 0 q-14 14 -28 0Z"/><path d="M744 560 q13 -13 26 0 q-13 13 -26 0Z"/>
      </g>
      ${landLife(BIOMES.includes(biome) ? biome : "meadow", night, sceneryInk)}
      ${night ? `<g class="art-fireflies" fill="#ffe49a">${[[210, 480], [470, 510], [650, 540]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" style="animation-delay:${i * 1.1}s"/>`).join("")}</g>` : ""}
      </g>
    </svg>`;
  }

  // One map stop: a circular badge with the same navy rim, warm face and
  // shallow physical lift as every interactive card.
  // v58: custom map-stop pictures for chapters whose mark isn't a letter. The
  // word chapters used 📖/📗, which the platform drew as stock emoji. Flat
  // fills, one ink contour, palette only; drawn to sit inside the r36 inset.
  const MAP_ART = {
    // An open book: reading whole words.
    book: `<g transform="translate(0 -2)">
      <path d="M-27 -12 Q-14 -18 0 -12 Q14 -18 27 -12 V16 Q14 10 0 16 Q-14 10 -27 16 Z" fill="#4e9677" stroke="${INK}" stroke-width="3" stroke-linejoin="round" transform="translate(0 4)"/>
      <path d="M-24 -14 Q-12 -20 0 -14 V14 Q-12 8 -24 14 Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M24 -14 Q12 -20 0 -14 V14 Q12 8 24 14 Z" fill="#fffaf0" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M-19 -8 Q-11 -11 -4 -8 M-19 -1 Q-11 -4 -4 -1 M-19 6 Q-13 4 -8 6 M4 -8 Q11 -11 19 -8 M4 -1 Q11 -4 19 -1 M4 6 Q10 4 15 6" fill="none" stroke="#c9bda4" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M14 -16 V-4 L17 -7 L20 -4 V-16" fill="#ee806f" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>
    </g>`,
    // Two stacked books with a leaf: the long words, the last stretch.
    books: `<g transform="translate(0 2)">
      <rect x="-24" y="4" width="48" height="12" rx="3" fill="#62cdf4" stroke="${INK}" stroke-width="3"/>
      <path d="M18 6 V14" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="-20" y="-9" width="42" height="13" rx="3" fill="#f3c955" stroke="${INK}" stroke-width="3" transform="rotate(-6 0 -2)"/>
      <path d="M-14 -6 V2" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" transform="rotate(-6 0 -2)"/>
      <path d="M4 -10 Q6 -24 18 -24 Q18 -12 4 -10 Z" fill="#7fce54" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M6 -12 Q11 -17 15 -21" fill="none" stroke="#4e9677" stroke-width="1.6" stroke-linecap="round"/>
    </g>`,
  };

  function mapStop({ hue, label, status, stars = 0, latin = false, partway = 0 }) {
    // 2026-10-16 (focal colour): the current stop — where the child goes
    // next — was a pale wash while finished stops wore bold gold, so the past
    // shouted louder than the next step. It now has the most saturated ring on
    // the map around a bright centre that makes its letter pop.
    const faceColor = status === "done" ? "#f3c955" : status === "current" ? `hsl(${hue} 68% 56%)` : "#e5dcc8";
    const insetColor = status === "done" ? "#fffaf0" : status === "current" ? "#fffdf7" : "#fffaf0";
    // Warm bronze coin-rim gives the whole path a sunlit, treasure-map feel —
    // no more cold navy drop under the stops.
    const rim = status === "done" ? "#c69434" : status === "current" ? "#c69434" : "#c9bda4";
    // Encouragement pass (v57): a played chapter shows only the stars it
    // earned, centred — never empty slots beside them, which read as "you
    // missed some". Three soft outlines remain only on a chapter not yet
    // played, as an invitation.
    // v58: a finished chapter always shows at least one earned star — progress
    // saved without a star count (older saves) showed three empty outlines on a
    // chapter the child had completed, which reads as "you got nothing".
    if (status === "done" && !(stars > 0)) stars = 1;
    const shown = stars > 0 ? Math.min(3, stars) : 3;
    const starRow = Array.from({ length: shown }, (_, i) =>
      `<g transform="translate(${(i - (shown - 1) / 2) * 24} 43) scale(0.32)" class="${stars > 0 ? "map-star-on" : "map-star-off"}"><g transform="translate(-32 -32)">${ICONS.star}</g></g>`,
    ).join("");
    // Locked stops are drawn RECESSIVE on purpose (2026-07-24). They used to
    // carry a cool-grey padlock at full contrast and full size, which made a
    // screen of not-yet-earned stops the loudest thing in the garden — a wall
    // of "you can't" for a child who can't read a tooltip explaining why. Now
    // they're soft warm outlines holding a seed: same information, but the
    // reading is "not grown yet", and the live stop is unambiguously the hero.
    // Recession comes from SIZE and muted warm colour, never from opacity: a
    // translucent cream disc over the night sky desaturates straight to grey,
    // which is how these ended up looking like dead slate coins.
    const locked = status === "locked";
    const contour = locked ? "#a89478" : INK;
    return `
    <svg viewBox="-60 -60 120 120" class="map-stop-art" aria-hidden="true">
      <ellipse class="map-stop-shadow" cx="5" cy="52" rx="${locked ? 34 : 42}" ry="6.5" fill="#3e5236" opacity="0.22"/>
      <circle cy="6" r="47" fill="${locked ? rim : "#70501b"}"/>
      <circle r="47" fill="${faceColor}" stroke="${contour}" stroke-width="${locked ? 3 : 6}"/>
      ${
        // v66 (art system): one light, top-left. A lit rim on the upper left
        // and a shade on the lower right make the stop a carved coin sitting
        // in the land, and the paper face reads as set INTO it (its own shade
        // falls on the upper left edge). Locked stops stay flat and quiet.
        locked ? "" : `<g class="map-stop-light" fill="none" stroke-width="4" stroke-linecap="round">
        <path d="M-41.4 -7.3A42 42 0 0 1 7.3 -41.4" stroke="${status === "done" ? "#ffe49a" : `hsl(${hue} 78% 74%)`}"/>
        <path d="M41.4 7.3A42 42 0 0 1 -7.3 41.4" stroke="${status === "done" ? "#c69434" : `hsl(${hue} 60% 42%)`}"/></g>`
      }
      <circle r="36" fill="${insetColor}" stroke="${contour}" stroke-width="${locked ? 1.6 : 3}"/>
      ${locked ? "" : `<path class="map-stop-inset-shade" d="M-32.5 -5.7A33 33 0 0 1 5.7 -32.5" fill="none" stroke="#e5dcc8" stroke-width="4" stroke-linecap="round"/>`}
      ${
        // 2026-10-13: a chapter left half-way shows how far the child got —
        // a gold arc filling the ring — so coming back reads "nearly there",
        // not "start again".
        !locked && partway > 0 && partway < 1
          ? (() => { const dash = `pathLength="100" stroke-dasharray="${Math.round(Math.max(0.12, partway) * 100)} 100" transform="rotate(-90)"`;
              return `<g class="map-stop-partway"><circle r="47" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" ${dash}/><circle r="47" fill="none" stroke="#f3c955" stroke-width="6" stroke-linecap="round" ${dash}/></g>`; })()
          : ""
      }
      ${
        locked
          ? `<g class="map-stop-seed" transform="translate(0 4)">
               <ellipse cx="0" cy="0" rx="10" ry="12.5" fill="#c9bda4" stroke="${INKS.faint}" stroke-width="2.4" transform="rotate(-14)"/>
               <path d="M0 -12 Q1 -19 0 -24" fill="none" stroke="${INKS.faint}" stroke-width="2.4" stroke-linecap="round"/>
               <path d="M0 -20 Q-7 -23 -9 -29 Q-1 -28 0 -20 Z" fill="#93ab6c" stroke="${INKS.soft}" stroke-width="1.6" stroke-linejoin="round"/>
             </g>`
          : String(label).startsWith("art:") ? (MAP_ART[String(label).slice(4)] || "")
          : (() => {
              const size = latin ? 24 : [...label.replace(/[ً-ْٰٓ-ٟؐ-ؚۖ-ۭ]/g, "")].length >= 3 ? 27 : 39;
              // Optical centre, nudged 3 up so the star row below reads as a
              // caption rather than crowding the glyph.
              const s = inkShift(label, size, latin);
              return `<text data-fit-box="0,-3,51,44,${size}" x="${s.dx.toFixed(1)}" y="${(s.dy - 3).toFixed(1)}" text-anchor="middle" font-family="${latin ? LATIN_FONT : AMIRI}" font-size="${size}" fill="${INK}" ${latin ? "" : `direction="rtl"`}>${label}</text>`;
            })()
      }
      ${status !== "locked" ? `<g class="map-star-plaque"><rect x="-39" y="31" width="78" height="29" rx="10" fill="#70501b"/><rect x="-39" y="29" width="78" height="29" rx="10" fill="#c69434" stroke="${INK}" stroke-width="2.4"/><path d="M-31 32.6H31" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round"/></g>${starRow}` : ""}
    </svg>`;
  }

  // A little flower-and-sprout cluster that blooms beside finished map stops:
  // the garden literally grows with the child's learning. Deterministic per
  // seed so a stop's garden doesn't reshuffle between visits.
  function bloomCluster({ seed = 0, size = 90 } = {}) {
    const rand = (n) => {
      const v = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    const flowers = [0, 1, 2].map((n) => {
      const x = -30 + rand(n) * 60;
      const hue = [335, 45, 205, 280][Math.floor(rand(n + 9) * 4)];
      const s = 0.7 + rand(n + 5) * 0.5;
      return `
      <g class="art-bloom" style="animation-delay:${(n * 0.35).toFixed(2)}s" transform="translate(${x.toFixed(1)} ${(6 - n * 3).toFixed(1)}) scale(${s.toFixed(2)})">
        <path d="M0 17 V1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse rx="4.8" ry="7.6" transform="rotate(${a}) translate(0 -7.4)" fill="hsl(${hue} 64% 70%)" stroke="${INK}" stroke-width="2.4"/>`).join("")}
        <circle r="4.6" fill="#f3c955" stroke="${INK}" stroke-width="2.4"/>
      </g>`;
    });
    return `
    <svg viewBox="-45 -28 90 52" width="${size}" height="${size * 0.58}" aria-hidden="true" class="art-bloom-cluster">
      <ellipse cy="20" rx="36" ry="6" fill="${SHADOW}"/>
      ${flowers.join("")}
    </svg>`;
  }

  // ---------- the Letter Pet ----------
  // The creature the child hatches and TEACHES. Species share one core body
  // circle so the face and every accessory fits all of them; each species
  // adds its own ears, tail and quirk. Bodies beyond the blob are unlocked
  // with earned stars — the pet room is the shop.

  ns.LETTERS_BODIES = [
    { id: "blob", cost: 0 },
    { id: "lumi", name: "Lumi · garden bird", cost: 0 },
    { id: "mina", name: "Mina · meadow rabbit", cost: 0 },
    { id: "rafi", name: "Rafi · bear cub", cost: 0 },
    { id: "bunny", cost: 20 },
    { id: "chick", cost: 20 },
    { id: "cat", cost: 25 },
    { id: "dragon", cost: 30 },
  ];

  // The animals (2026-12-31) are the round pet's own body, arms, feet and face
  // with their own parts, so all of them get the same finish. `back` sits
  // behind the body, `front` over the face. `arm`, `foot` and `mouth` replace
  // the shared ones. Ears are rig parts: they flick with the pet's head.
  const ink3 = `stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
  const wings = (draw) => `<g data-rig="wingL"><g transform="scale(-1 1)">${draw}</g></g><g data-rig="wingR">${draw}</g>`;
  const ears = (draw) => `<g data-rig="earL"><g transform="scale(-1 1)">${draw}</g></g><g data-rig="earR">${draw}</g>`;
  const snout = (belly, nose) => `<ellipse cx="-6.4" cy="14.5" rx="8.6" ry="7" fill="${belly}"/><ellipse cx="6.4" cy="14.5" rx="8.6" ry="7" fill="${belly}"/>${nose}`;
  const SPECIES = {
    bunny: ({ body, rim, belly }) => ({
      back: `
        <g data-rig="loose"><g ${ink3}><path d="M40 27C42 20 53 20 54 28C62 28 64 38 57 41C57 50 46 52 42 46C35 46 34 32 40 27Z" fill="#fffaf0"/></g>
        <path d="M44 42Q49 45 53 41" fill="none" stroke="#c9bda4" stroke-width="2.4" stroke-linecap="round"/></g>
        ${ears(`<path d="M7-36C3-56 8-79 20-80C33-80 34-56 25-33Z" fill="${body}" ${ink3}/><path d="M12-40C10-56 13-71 20-71C27-70 27-54 21-38Z" fill="#ffa798"/><path d="M25-70C30-62 29-48 25-38" fill="none" stroke="${rim}" stroke-opacity=".3" stroke-width="3" stroke-linecap="round"/>`)}`,
      muzzle: snout(belly, `<path d="M-4.4 7.6Q0 5.4 4.4 7.6Q3.6 11.6 0 12.2Q-3.6 11.6-4.4 7.6Z" fill="#ee806f" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`),
      front: `<path d="M-8-39Q-10-49-2-53Q-2-49 3-51Q9-50 8-39Q0-42-8-39Z" fill="${body}" ${ink3}/>`,
      drop: 3,
    }),
    cat: ({ body, rim, belly }) => ({
      back: `
        <g data-rig="loose"><path d="M34 42C54 44 62 30 58 14C56 5 60-1 64 1" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/>
        <path d="M34 42C54 44 62 30 58 14C56 5 60-1 64 1" fill="none" stroke="${body}" stroke-width="10" stroke-linecap="round"/>
        <path d="M54 27L63 30M53 14L62 13" stroke="${rim}" stroke-width="3" stroke-linecap="round"/></g>
        ${ears(`<path d="M10-38Q22-60 36-62Q43-44 40-20Z" fill="${body}" ${ink3}/><path d="M20-38Q26-50 33-52Q36-42 35-30Z" fill="#ffa798"/>`)}`,
      under: `<path d="M0-40V-30M-9-38L-7.4-31M9-38L7.4-31M-44 9L-36 10M-43 18L-35 17M44 9L36 10M43 18L35 17" fill="none" stroke="${rim}" stroke-width="4" stroke-linecap="round"/>`,
      muzzle: snout(belly, `<path d="M-4.4 7.8Q0 6.2 4.4 7.8Q2.4 11.8 0 12.2Q-2.4 11.8-4.4 7.8Z" fill="#ee806f" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`),
      front: `<path d="M-33 13L-51 10M-32 18L-49 21M33 13L51 10M32 18L49 21" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`,
      drop: 3,
    }),
    chick: ({ body, rim }, mood) => ({
      back: `
        <g data-rig="loose"><path d="M-3-38C-16-46-15-58-8-59C-5-56-4-52-2-49C-4-60 1-68 7-67C9-61 7-54 5-49C9-55 15-58 19-54C19-46 12-41 6-38Z" fill="${body}" ${ink3}/>
        <path d="M-9-53Q-7-47-2-43M6-61Q4-52 3-45M15-51Q10-47 6-43" fill="none" stroke="${rim}" stroke-opacity=".5" stroke-width="2.4" stroke-linecap="round"/></g>`,
      arm: (k) => `<path d="M${k * 36} 2C${k * 50} 2 ${k * 61} 13 ${k * 60} 27Q${k * 56} 29 ${k * 53} 26Q${k * 53} 33 ${k * 46} 32Q${k * 45} 37 ${k * 39} 34Q${k * 33} 20 ${k * 36} 2Z" fill="${body}" ${ink3}/><path d="M${k * 46} 13Q${k * 51} 17 ${k * 52} 22" fill="none" stroke="${rim}" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>`,
      foot: (k) => `<path d="M${k * 17} 47V52M${k * 17} 51L${k * 17 - 10} 58M${k * 17} 51V60M${k * 17} 51L${k * 17 + 10} 58" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${k * 17} 47V52M${k * 17} 51L${k * 17 - 10} 58M${k * 17} 51V60M${k * 17} 51L${k * 17 + 10} 58" fill="none" stroke="#e8743c" stroke-width="3" stroke-linecap="round"/>`,
      under: `<path d="M-16 30Q-11 35-6 30M-5 37Q0 42 5 37M6 30Q11 35 16 30" fill="none" stroke="${rim}" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round"/>`,
      // The beak is the mouth, so it opens with the voice and with a smile.
      front: `<g class="art-mouth">${/sleepy|thinking|curious|listening/.test(mood) ? "" : `<path d="M-7 13Q-6 25 0 25Q6 25 7 13Z" fill="#c25a49" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`}<path d="M-10 12Q-6 4 0 4Q6 4 10 12Q5 17 0 17Q-5 17-10 12Z" fill="#f3c955" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-4 8Q-1 6.6 2 7" fill="none" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round"/></g>`,
      mouth: false,
    }),
    dragon: ({ body, rim, belly }) => ({
      back: `
        ${wings(`<path d="M34-4C42-24 58-33 69-30C65-23 67-17 70-13C63-12 61-7 62-1C55-3 50 1 49 7Z" fill="${belly}" ${ink3}/><path d="M42-3Q52-18 64-25M44 0Q54-8 64-11" fill="none" stroke="${rim}" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>`)}
        <g data-rig="loose"><path d="M30 44C46 54 60 50 60 38" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M30 44C46 54 60 50 60 38" fill="none" stroke="${body}" stroke-width="8" stroke-linecap="round"/>
        <path d="M60 22C66 28 69 34 67 40Q60 36 53 40C51 34 54 28 60 22Z" fill="#ffa06e" ${ink3}/></g>
        <path d="M-9-38Q-8-51 0-58Q8-51 9-38Z" fill="#ffa06e" ${ink3}/>
        ${ears(`<path d="M14-37C15-50 22-59 32-62C34-50 33-39 28-31Z" fill="#fffaf0" ${ink3}/><path d="M18-44L29-41M22-52L31-50" stroke="#c9bda4" stroke-width="2.4" stroke-linecap="round"/>`)}`,
      under: `<path d="M-19 26Q0 33 19 26M-21 35Q0 42 21 35" fill="none" stroke="${rim}" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"/>`,
      muzzle: `<path d="M-3.4 8V9.4M3.4 8V9.4" stroke="${rim}" stroke-width="3" stroke-linecap="round"/>`,
      front: "",
      drop: 1,
    }),
  };

  // The child's own pet (2026-12-31). One body, drawn once: two short arms that
  // wave and reach (LettersPetRig pivots), a shaded side, a light, and feet that
  // sit on the ground. `look` picks the silhouette; the face system is shared.
  const PET_LOOKS = {
    // rounder and tidier: the pet children already know
    round: { shape: "M0-42C27-42 46-22 46 5C46 32 28 50 0 50C-28 50-46 32-46 5C-46-22-27-42 0-42Z", shade: "M38-18C52 14 34 50 0 50C-20 50-34 41-41 27C-18 46 34 38 38-18Z", belly: [0, 28, 25, 17],
      face: { y: -3, s: 1.12, cx: 14, rx: 10.4, ry: 12.6, r: 6.6, toe: 1.6, mouth: 1.35, cheek: 0.8 }, arm: 12, feet: 17 },
    // a seed: narrow crown, wide seat, solid shiny eyes
    seed: { shape: "M0-44C17-44 26-30 32-14C38 2 48 10 48 26C48 43 30 50 0 50C-30 50-48 43-48 26C-48 10-38 2-32-14C-26-30-17-44 0-44Z", shade: "M32-14C38 2 48 10 48 26C48 43 30 50 0 50C-22 50-38 46-45 36C-14 46 36 34 32-14Z", belly: [0, 31, 27, 15],
      face: { y: -2, s: 1.06, cx: 15, ring: false, mouth: 1.3, cheek: 1 }, arm: 18, feet: 20 },
    // a tall bean: long body, big open eyes high up
    bean: { shape: "M0-50C24-50 37-34 37-8V20C37 42 24 50 0 50C-24 50-37 42-37 20V-8C-37-34-24-50 0-50Z", shade: "M30-32C38-24 37-8 37 20C37 42 24 50 0 50C-16 50-28 46-34 34C-8 46 32 30 30-32Z", belly: [0, 28, 21, 17],
      face: { y: -10, s: 1.02, cx: 12.6, rx: 10.4, ry: 12.6, r: 6.4, toe: 1.4, mouth: 1.35, cheek: 0.8 }, arm: 10, feet: 14 },
    // a flower bud: round body in a leafy collar, solid shiny eyes
    bud: { shape: "M0-42C27-42 46-22 46 5C46 32 28 50 0 50C-28 50-46 32-46 5C-46-22-27-42 0-42Z", shade: "M38-18C52 14 34 50 0 50C-20 50-34 41-41 27C-18 46 34 38 38-18Z", belly: null, collar: true,
      face: { y: -6, s: 1.08, cx: 15, ring: false, mouth: 1.3, cheek: 1 }, arm: 18, feet: 17 },
  };
  const PET_LOOK = "round";
  function petBody(L, hue, mood, kind, dress = wornArt([])) {
    const body = `hsl(${hue} 72% 62%)`, rim = `hsl(${hue} 62% 40%)`, belly = `hsl(${hue} 78% 82%)`;
    const side = L.shape === PET_LOOKS.bean.shape ? 34 : L.shape === PET_LOOKS.seed.shape ? 41 : 42;
    const parts = SPECIES[kind]?.({ body, rim, belly }, mood) || {};
    const arm = (k) => `<g data-rig="arm${k < 0 ? "L" : "R"}">${parts.arm ? parts.arm(k) : `<path d="M${k * (side - 6)} ${L.arm - 5}Q${k * (side + 9)} ${L.arm - 3} ${k * (side + 14)} ${L.arm + 9}Q${k * (side + 15)} ${L.arm + 18} ${k * (side + 7)} ${L.arm + 17}Q${k * (side - 1)} ${L.arm + 15} ${k * (side - 7)} ${L.arm + 7}Z" fill="${body}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`}${dress.held(k) ? `<g transform="translate(${k * (side + 11)} ${L.arm + 12}) scale(${k} 1)">${dress.held(k)}</g>` : ""}</g>`;
    const foot = parts.foot || ((k) => `<path d="M${k * L.feet - 12} 57Q${k * L.feet - 12} 46 ${k * L.feet} 46Q${k * L.feet + 12} 46 ${k * L.feet + 12} 57Q${k * L.feet} 61 ${k * L.feet - 12} 57Z" fill="${rim}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`);
    const { y, s, ...look } = L.face;
    if (parts.drop) look.drop = parts.drop;
    return `${dress.back}${parts.back || dress.hat && `<g data-rig="loose"></g>` || `<g data-rig="loose"><g transform="translate(0 ${L.shape === PET_LOOKS.bean.shape ? -49 : -42})">${sproutArt(0.9)}</g></g>`}
        ${arm(-1)}${arm(1)}${foot(-1)}${foot(1)}
        <path d="${L.shape}" fill="${body}"/>
        <path d="${L.shade}" fill="${rim}" opacity=".26"/>
        ${L.belly ? `<ellipse cx="${L.belly[0]}" cy="${L.belly[1]}" rx="${L.belly[2]}" ry="${L.belly[3]}" fill="${belly}"/>` : ""}${parts.under || ""}
        <path d="${L.shape}" fill="none" stroke="${INK}" stroke-width="3"/>
        <path d="M${-side + 11} -10Q${-side + 14} -23 ${-side + 24} -29" fill="none" stroke="#fffdf7" stroke-opacity=".6" stroke-width="4" stroke-linecap="round"/>
        ${L.collar ? `<path d="M-45 16Q-36 12-28 22Q-18 14-9 26Q0 16 9 26Q18 14 28 22Q36 12 45 16Q45 34 30 43Q16 51 0 50Q-16 51-30 43Q-45 34-45 16Z" fill="#7fce54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-28 28Q-26 36-20 41M0 32V44M28 28Q26 36 20 41" fill="none" stroke="#4e9677" stroke-width="2.4" stroke-linecap="round"/>` : ""}
        <g data-rig="head">${parts.muzzle || ""}${face(0, y, s, mood, body, parts.mouth !== false, look)}${parts.front || ""}</g>`;
  }

  function pet({ hue = 200, species = "blob", stage = 1, worn = [], size = 140, mood = "happy", look = PET_LOOK } = {}) {
    if (ns.LettersAnimalArt?.characters[species]) return ns.LettersAnimalArt.render(species, {hue, items: worn, size, stage, mood});
    const scale = stage >= 3 ? 1.14 : stage >= 2 ? 1 : 0.86;
    const dress = wornArt(worn);
    return `
    <svg class="art-pet" viewBox="-70 -74 140 152" width="${size}" height="${size * 1.09}" aria-hidden="true" data-rig-species="blob"${SPECIES[species] ? ` data-rig-kind="${species}"` : ""}>
      <ellipse cy="66" rx="36" ry="7.5" fill="${SHADOW}" transform="scale(${scale})"/>
      <g data-rig="root"><g class="art-pet-body" transform="scale(${scale})">
        ${stage >= 3 ? `<g opacity="0.9">${[-46, 46].map((x) => `<circle cx="${x}" cy="-40" r="3.4" fill="#f3c955"/>`).join("")}<circle cx="0" cy="-58" r="4" fill="#f3c955"/></g>` : ""}
        ${petBody(PET_LOOKS[look] || PET_LOOKS.round, hue, mood, species, dress)}
        ${dress.front}
      </g></g>
    </svg>`;
  }

  // Costumes for the round pets (redrawn 2026-12-31). Each piece is cut to the
  // body it sits on: hats follow the crown, the scarf and the cape go right
  // round, and whatever is carried is in a hand. `back` is drawn behind the
  // pet, `hand` moves with that arm (drawn for the right hand, at 0,0), and
  // the plain drawing goes on top.
  const ACCESSORY_ART = {
    cap: `<path d="M-33-25C-33-52-18-66 0-66C18-66 33-52 33-25Q0-40-33-25Z" fill="#ffa06e" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M15-61C27-54 33-42 33-25Q27-29 19-31Q24-46 15-61Z" fill="#e8743c"/><path d="M-9-65Q-17-52-16-32M9-65Q17-52 16-32" fill="none" stroke="#c25a49" stroke-width="2.4" stroke-linecap="round"/><path d="M-26-37Q-25-49-18-56" fill="none" stroke="#ffe49a" stroke-width="4" stroke-linecap="round"/><path d="M-33-25C-33-52-18-66 0-66C18-66 33-52 33-25" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cy="-66" r="4.4" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-38-24Q-38-31-31-32Q0-44 31-32Q38-31 38-24Q0-38-38-24Z" fill="#ee806f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-27-30Q-14-35 0-35.4" fill="none" stroke="#ffa798" stroke-width="2.4" stroke-linecap="round"/>`,
    crown: `<path d="M-26-30L-31-58L-15-46L0-68L15-46L31-58L26-30Q0-42-26-30Z" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M17-46L31-58L26-30Q19-33.6 12-35Z" fill="#c69434" opacity=".7"/><path d="M-26-30L-31-58L-15-46L0-68L15-46L31-58L26-30Q0-42-26-30Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-25-52L-22-40M-1-60L-7-47" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/><g stroke="${INK}" stroke-width="2.4"><circle cx="-31" cy="-59" r="3.6" fill="#ee806f"/><circle cy="-69" r="3.8" fill="#62cdf4"/><circle cx="31" cy="-59" r="3.6" fill="#ee806f"/><path d="M0-50L5-44L0-38L-5-44Z" fill="#ee806f" stroke-linejoin="round"/></g><circle cx="-14" cy="-38" r="2.4" fill="#ffe49a"/><circle cx="14" cy="-38" r="2.4" fill="#ffe49a"/>`,
    bow: `<g transform="translate(25 -37) rotate(26)"><path d="M-3 0Q-12-15-20-12Q-24 0-20 12Q-12 14-3 0ZM3 0Q12-15 20-12Q24 0 20 12Q12 14 3 0Z" fill="#ffa798" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-20 5Q-20 9-19 11Q-12 12-4 1M20 5Q20 9 19 11Q12 12 4 1" fill="none" stroke="#ee806f" stroke-width="3" stroke-linecap="round"/><path d="M-15-6L-8-2M15-6L8-2" stroke="#c25a49" stroke-width="2.4" stroke-linecap="round"/><rect x="-5" y="-6" width="10" height="12" rx="4" fill="#ee806f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-1.6-2.4V1" stroke="#ffa798" stroke-width="2.4" stroke-linecap="round"/></g>`,
    glasses: `<g fill="none" stroke-linecap="round"><g stroke="${INK}" stroke-width="7"><ellipse cx="-15.6" cy="-3" rx="14.2" ry="16.6"/><ellipse cx="15.6" cy="-3" rx="14.2" ry="16.6"/><path d="M-31-6L-41-9M31-6L41-9"/></g><g stroke="#ee806f" stroke-width="2.6"><ellipse cx="-15.6" cy="-3" rx="14.2" ry="16.6"/><ellipse cx="15.6" cy="-3" rx="14.2" ry="16.6"/><path d="M-31-6L-41-9M31-6L41-9"/></g></g>`,
    scarf: `<path d="M17 32L30 27L37 50Q31 56 23 55Z" fill="#7fce54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M21 43L34 38M23 50L36 45" stroke="#4e9677" stroke-width="3" stroke-linecap="round"/><path d="M-43 13Q0 35 43 13Q47 19 43 27Q0 50-43 27Q-47 19-43 13Z" fill="#7fce54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-31 21L-33 30M-14 25.6L-15 36M14 25.6L15 36M31 21L33 30" stroke="#4e9677" stroke-width="4" stroke-linecap="round"/><path d="M-37 18.6Q-18 27 0 27" fill="none" stroke="#b7e779" stroke-width="2.4" stroke-linecap="round"/>`,
    flower: `<g transform="translate(-28 -33)"><path d="M6 8Q17 6 19 14Q10 18 6 8Z" fill="#7fce54" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>${[0,72,144,216,288].map(a=>`<ellipse cy="-8.4" rx="6.2" ry="7.6" transform="rotate(${a})" fill="#ffa798" stroke="${INK}" stroke-width="2.4"/>`).join('')}${[0,72,144,216,288].map(a=>`<path d="M0-6V-10" transform="rotate(${a})" stroke="#ee806f" stroke-width="2.4" stroke-linecap="round"/>`).join('')}<circle r="5.4" fill="#f3c955" stroke="${INK}" stroke-width="2.4"/><circle cx="-1.6" cy="-1.6" r="1.6" fill="#ffe49a"/></g>`,
    taqiyah: `<path d="M-32-27C-32-49-19-60 0-60C19-60 32-49 32-27Q0-41-32-27Z" fill="#fffaf0"/><path d="M14-57C26-51 32-42 32-27Q26-30 19-32Q22-46 14-57Z" fill="#e5dcc8"/><path d="M-18-52Q-9-46 0-52Q9-46 18-52" fill="none" stroke="#f3c955" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-32-27Q-32-34-30-39Q0-52 30-39Q32-34 32-27Q0-41-32-27Z" fill="#4e9677"/><path d="M-24-37L-20-32L-15-39L-10-34L-5-41L0-36L5-41L10-34L15-39L20-32L24-37" fill="none" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M-32-27C-32-49-19-60 0-60C19-60 32-49 32-27Q0-41-32-27Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
    medal: `<path d="M-41 16Q-17 31 0 31Q17 31 41 16" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M-41 16Q-17 31 0 31Q17 31 41 16" fill="none" stroke="#ee806f" stroke-width="4" stroke-linecap="round"/><circle cy="37" r="12" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M7.6 30A10 10 0 0 1-7 44" fill="none" stroke="#c69434" stroke-width="3" stroke-linecap="round"/><path d="M0 29.4L2.3 34.2L7.4 34.8L3.6 38.4L4.6 43.6L0 41L-4.6 43.6L-3.6 38.4L-7.4 34.8L-2.3 34.2Z" fill="#fffaf0" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
    sprout: `<path d="M-17-37Q-14-46-6-45Q0-50 6-45Q14-46 17-37Q0-43-17-37Z" fill="#70501b" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0-46Q-2-56 1-65" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M0-52Q-7-66-25-62Q-20-46 0-50Z" fill="#7fce54" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M1-54Q8-68 26-65Q22-48 1-51Z" fill="#b7e779" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-5-53Q-12-58-18-58.6M6-55Q13-60 19-61" fill="none" stroke="#4e9677" stroke-width="2.4" stroke-linecap="round"/><path d="M0-46Q-2-56 1-65" fill="none" stroke="#4e9677" stroke-width="3" stroke-linecap="round"/><path d="M1-63Q-7-66-5-74Q-1-73 1-77Q3-73 7-74Q9-66 1-63Z" fill="#ffa798" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`,
    moonpin: `<g transform="translate(-20 31) scale(.62)"><path d="M11-22C-7-27-24-11-21 7C-18 25 6 30 21 12C5 17-6 5-3-8C-1-14 4-19 11-22Z" fill="#ffe49a" stroke="${INK}" stroke-width="4.6" stroke-linejoin="round"/><path d="M-16 6Q-13 19 1 20" fill="none" stroke="#f3c955" stroke-width="5" stroke-linecap="round"/><path d="M17-17L20.6-9.4L29-8.4L22.8-2.6L24.4 5.6L17 1.6L9.6 5.6L11.2-2.6L5-8.4L13.4-9.4Z" fill="#f3c955" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/></g>`,
    cape: {
      back: `<path d="M-30-14C-54 0-63 30-61 56Q-48 63-40 57Q-30 63-20 58H20Q30 63 40 57Q48 63 61 56C63 30 54 0 30-14Z" fill="#ee806f" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M52 22Q58 40 58 55Q50 59 42 56Q50 40 52 22ZM-52 22Q-50 40-42 56" fill="#c25a49" opacity=".55"/><path d="M-50 18Q-56 34-56 48" fill="none" stroke="#ffa798" stroke-width="3" stroke-linecap="round"/>`,
      front: `<path d="M-42 15Q-17 31 0 31Q17 31 42 15" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M-42 15Q-17 31 0 31Q17 31 42 15" fill="none" stroke="#ee806f" stroke-width="5" stroke-linecap="round"/><circle cy="31" r="6.6" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-2" cy="29" r="1.8" fill="#fffaf0"/>`,
    },
    balloon: { hand: `<path d="M0 0Q12-18 4-36" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(5 0)"><path d="M-1-42L-6-33H4Z" fill="#c25a49" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-1-76C10-76 16-68 16-59C16-49 7-40-1-40C-9-40-18-49-18-59C-18-68-12-76-1-76Z" fill="#ee806f"/><path d="M10-71C20-58 11-41-1-41C-6-41-10-43-13-47C2-43 12-54 10-71Z" fill="#c25a49" opacity=".6"/><path d="M-1-76C10-76 16-68 16-59C16-49 7-40-1-40C-9-40-18-49-18-59C-18-68-12-76-1-76Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-12-58Q-12-66-6-70" fill="none" stroke="#fffaf0" stroke-width="3.4" stroke-linecap="round"/></g>` },
    kite: { hand: `<path d="M0 0Q-8-14 1-28" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(1 -52) rotate(12)"><path d="M0-25L17-4L0 23L-17-4Z" fill="#62cdf4"/><path d="M0-25L17-4H0Z" fill="#ffe49a"/><path d="M0-4H17L0 23Z" fill="#ee806f"/><path d="M0-4H-17L0 23Z" fill="#7fce54"/><path d="M0-25V23M-17-4H17" stroke="${INK}" stroke-width="2.4"/><path d="M0-25L17-4L0 23L-17-4Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g><path d="M-3-22L-12-27V-15L-3-20L5-14V-26Z" fill="#ffa798" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` },
    wand: { side: -1, hand: `<path d="M-3 10L4-26" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M-3 10L4-26" stroke="#c69434" stroke-width="3" stroke-linecap="round"/><path d="M5-50L10.4-38.6L23-37L14-28.2L16-16L5-22L-6-16L-4-28.2L-13-37L-.4-38.6Z" fill="#f3c955" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M-5-34.4L2-35.6L4.6-41" fill="none" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` },
  };
  // A pet's own leaf gives way to a hat, or to the sprout it bought.
  const HATS = ["cap", "taqiyah", "crown", "sprout"];
  function wornArt(worn) {
    const list = worn.filter((id) => ACCESSORY_ART[id]);
    const parts = (key) => list.map((id) => (typeof ACCESSORY_ART[id] === "string" ? (key === "front" ? ACCESSORY_ART[id] : "") : ACCESSORY_ART[id][key] || "")).join("");
    const held = (k) => list.filter((id) => ACCESSORY_ART[id].hand && (ACCESSORY_ART[id].side || 1) === k).map((id) => ACCESSORY_ART[id].hand).join("");
    return { back: parts("back"), front: parts("front"), held, hat: list.some((id) => HATS.includes(id)) };
  }

  ns.LETTERS_ACCESSORIES = [
    { id: "cap", cost: 8 },
    { id: "taqiyah", cost: 8 },
    { id: "bow", cost: 8 },
    { id: "glasses", cost: 8 },
    { id: "scarf", cost: 8 },
    { id: "flower", cost: 8 },
    { id: "balloon", cost: 8 },
    { id: "crown", cost: 8 },
    { id: "wand", cost: 8 },
    { id: "cape", cost: 10 },
    { id: "medal", cost: 10 },
    { id: "kite", cost: 10 },
    { id: "sprout", cost: 10 },
    { id: "moonpin", cost: 10 },
  ];

  // Flat egg with the cast's ink contour, sitting IN a woven nest (update:
  // open art items, 2026-10-01). Each tap escalates: a fissure, then the top
  // lifts and the pet peeks out. The shell wobbles; the nest stays put.
  // v58: `shell` = [fill, shade] lets siblings' unhatched eggs differ on the
  // who's-playing screen (identical eggs left a toddler unable to find theirs).
  function egg({ size = 150, cracks = 0, shell = ["#fffdf7", "#e5dcc8"] } = {}) {
    const ink = "#4a3620";
    const open = cracks >= 2;
    const whole = "M0 -52 C30 -52 42 -18 42 8 C42 36 24 52 0 52 C-24 52 -42 36 -42 8 C-42 -18 -30 -52 0 -52 Z";
    return `
    <svg class="art-egg" viewBox="-62 -60 124 124" width="${size}" height="${size}" aria-hidden="true">
      <ellipse cy="58" rx="54" ry="5" fill="#2f5c46" opacity=".2"/>
      <g class="art-egg-nest-back"><ellipse cy="32" rx="54" ry="13" fill="#a89478" stroke="${ink}" stroke-width="3"/><ellipse cy="33" rx="44" ry="8" fill="#70501b"/></g>
      <g class="art-egg-tap"><g class="art-egg-body">
        ${open ? openShell(shell, ink) : `<path d="${whole}" fill="${shell[0]}"/>
        <path d="M18 -40 C34 -26 40 -4 40 10 C40 34 24 50 2 52 C22 44 32 26 30 6 C29 -12 26 -28 18 -40 Z" fill="${shell[1]}"/>
        <g><circle cx="14" cy="-4" r="6" fill="#ffa798"/><circle cx="-18" cy="12" r="5" fill="#96ecff"/><circle cx="-6" cy="-30" r="4" fill="#f3c955"/><circle cx="22" cy="24" r="4" fill="#b7e779"/></g>
        <path d="${whole}" fill="none" stroke="${ink}" stroke-width="3"/>
        ${cracks >= 1 ? `<path d="M-32 -12 L-19 -3 L-28 8 L-15 15" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-19 -3 L-8 -10" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>` : ""}`}
      </g></g>
      <g class="art-egg-nest">
        <path d="M-58 33Q0 50 58 33L51 50Q0 66-51 50Z" fill="#c69434" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-48 41Q-10 53 30 45M-42 48Q0 58 44 47M-32 38L-22 55M6 44L2 59M34 40L28 55" fill="none" stroke="#70501b" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-52 37Q-22 46 8 46" fill="none" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>
        <path d="M46 36Q61 25 61 41Q53 47 46 36Z" fill="#7fce54" stroke="#4e9677" stroke-width="1.6"/><path d="M-46 38Q-62 30-60 44Q-52 48-46 38Z" fill="#7fce54" stroke="#4e9677" stroke-width="1.6"/>
      </g>
    </svg>`;
  }

  // After the second tap the new pet peeks over the broken edge with the top of
  // the shell still on its head (AM's pick of four, 2027-01-01; before, two dots
  // looked out of a black hole). It is the blue pet every child hatches.
  function openShell(shell, ink) {
    const cup = "M-42 2L-32 -8L-22 2L-11 -9L0 1L11 -9L22 1L32 -8L42 2L42 8C42 36 24 52 0 52C-24 52-42 36-42 8Z";
    const cap = "M-27 12L-18 3L-9 12L0 3L9 12L18 3L27 12C25 -6 14 -17 0 -17C-14 -17-25 -6-27 12Z";
    const peeker = pet({ hue: 200, stage: 2, size: 98 })
      .replace(/<ellipse cy="66"[^>]*>/, "")
      .replace(/<svg [^>]*>/, '<svg x="-49" y="-62" width="98" height="106.4" viewBox="-70 -74 140 152" overflow="visible">');
    const id = gradId();
    return `<defs><clipPath id="${id}"><rect x="-60" y="-100" width="120" height="136"/></clipPath></defs>
        <g clip-path="url(#${id})"><g class="art-egg-peek">${peeker}
          <g transform="translate(3 -47) rotate(10)"><path d="${cap}" fill="${shell[0]}"/><path d="M12 -14C21 -9 26 0 27 12L18 3L13 8C15 0 15 -7 12 -14Z" fill="${shell[1]}"/><circle cx="-6" cy="-5" r="4" fill="#f3c955"/><path d="${cap}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/></g></g></g>
        <path d="${cup}" fill="${shell[0]}"/><path d="M32 -8L42 2L42 8C42 36 24 52 2 52C22 44 32 26 30 -6Z" fill="${shell[1]}"/>
        <circle cx="-18" cy="18" r="5" fill="#96ecff"/><circle cx="20" cy="26" r="4" fill="#b7e779"/><circle cx="2" cy="12" r="4" fill="#ffa798"/>
        <path d="${cup}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`;
  }

  // The hatched egg (2026-10-13): the egg used to vanish the moment it
  // hatched. Now the new pet sits in the bottom half of its own shell (same
  // shell colours and spots), the top lies tipped on the grass beside it, and
  // two flecks fall nearby, so the egg the child tapped clearly became this pet.
  function eggShells({ shell = ["#fffdf7", "#e5dcc8"] } = {}) {
    const ink = "#4a3620";
    const rim = "M-46 -8L-37 -18L-28 -8L-18 -20L-8 -9L2 -19L12 -8L22 -18L31 -7L40 -16L46 -6";
    return {
      cup: `<svg class="art-shell-cup" viewBox="-52 -24 104 50" aria-hidden="true">
        <path d="${rim}C46 10 26 22 0 22C-26 22-46 10-46-8Z" fill="${shell[0]}"/>
        <path d="M31 -7L40 -16L46 -6C46 10 26 22 0 22C20 16 32 6 31-7Z" fill="${shell[1]}"/>
        <circle cx="-22" cy="6" r="5" fill="#96ecff"/><circle cx="14" cy="10" r="4" fill="#ffa798"/><circle cx="-2" cy="2" r="3" fill="#f3c955"/>
        <path d="${rim}C46 10 26 22 0 22C-26 22-46 10-46-8Z" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-38 4Q-30 14-16 17" fill="none" stroke="#fffdf7" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
      </svg>`,
      cap: `<svg class="art-shell-cap" viewBox="-34 -30 68 52" aria-hidden="true">
        <ellipse cy="18" rx="24" ry="3.6" fill="#2f5c46" opacity=".2"/>
        <g transform="rotate(-22)">
          <path d="M-26 6C-26-14-12-24 0-24C12-24 26-14 26 6L18-3L10 7L2-3L-6 7L-14-3L-20 6Z" fill="${shell[0]}"/>
          <path d="M12-22C22-16 26-6 26 6L18-3L14 2C16-8 15-16 12-22Z" fill="${shell[1]}"/>
          <circle cx="-4" cy="-10" r="4" fill="#f3c955"/>
          <path d="M-26 6C-26-14-12-24 0-24C12-24 26-14 26 6L18-3L10 7L2-3L-6 7L-14-3L-20 6Z" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M-18-6Q-16-14-8-18" fill="none" stroke="#fffdf7" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>
        </g>
      </svg>`,
      flecks: `<svg class="art-shell-flecks" viewBox="-30 -10 60 20" aria-hidden="true">
        <path d="M-24 2L-16-4L-12 4Z" fill="${shell[0]}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M14 4L20-3L26 3L20 6Z" fill="${shell[1]}" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>`,
    };
  }


  // ---------- the skill flower ----------
  // The check-up's wordless report card: five petals, one per skill
  // (identify / memorize / visualize / blend / write), each growing with the
  // child's latest check-up score. Buds mean "not tested yet".

  ns.LETTERS_SKILLS = [
    { id: "identify", hue: 205 },
    { id: "memorize", hue: 338 },
    { id: "visualize", hue: 272 },
    { id: "blend", hue: 158 },
    { id: "write", hue: 38 },
  ];

  const PETAL_ICONS = {
    identify: `<circle r="5.5" fill="none" stroke="#fffdf7" stroke-width="2.4"/><circle r="1.8" fill="#fffdf7"/>`,
    memorize: `<rect x="-7" y="-5" width="8" height="10" rx="2" fill="none" stroke="#fffdf7" stroke-width="2.4"/><rect x="-1" y="-5" width="8" height="10" rx="2" fill="none" stroke="#fffdf7" stroke-width="2.4"/>`,
    visualize: `<text y="5" text-anchor="middle" font-family="'Amiri Quran', serif" font-size="15" fill="#fffdf7">ﺑ</text>`,
    blend: `<circle cx="-4" cy="0" r="4.5" fill="none" stroke="#fffdf7" stroke-width="2.4"/><circle cx="4" cy="0" r="4.5" fill="none" stroke="#fffdf7" stroke-width="2.4"/>`,
    write: `<path d="M-5 6 L3 -6 L6 -3 L-2 8 Z M-5 6 L-6 9 L-3 8 Z" fill="#fffdf7"/>`,
  };

  function skillFlower({ scores = {}, size = 170 } = {}) {
    const petals = ns.LETTERS_SKILLS.map((skill, i) => {
      const angle = i * 72 - 90;
      // A petal never shrinks in front of a child: it shows the best check-up
      // (the latest stays stored for grown-ups). v58.
      const score = scores[skill.id] ? Math.max(Number(scores[skill.id].score) || 0, Number(scores[skill.id].best) || 0) : 0;
      const len = [13, 22, 30, 38][Math.max(0, Math.min(3, score))];
      const fill = score > 0 ? `hsl(${skill.hue} 76% 62%)` : "rgba(186, 176, 202, 0.5)";
      const rim = score > 0 ? `hsl(${skill.hue} 66% 42%)` : "rgba(130, 118, 148, 0.5)";
      return `
        <g transform="rotate(${angle})">
          <ellipse cx="${16 + len / 2}" cy="0" rx="${len / 2 + 8}" ry="${Math.max(9, len * 0.42)}"
            fill="${fill}" stroke="${rim}" stroke-width="3"/>
          ${score > 0 ? `<g transform="translate(${16 + len / 2} 0) rotate(${-angle})">${PETAL_ICONS[skill.id] || ""}</g>` : ""}
        </g>`;
    }).join("");
    return `
    <svg class="art-flower" viewBox="-70 -70 140 140" width="${size}" height="${size}" aria-hidden="true">
      ${petals}
      <circle r="17" fill="#f3c955" stroke="${GOLD.mid}" stroke-width="3"/>
      ${face(0, -1, 0.55)}
    </svg>`;
  }

  // ---------- sticker collection ----------
  // Die-cut stickers, like the sheets kids peel: each drawing sits on a white
  // wobbly-round backing with a soft shadow and a peeling shine. Owned ones
  // tilt playfully in the album; unowned slots are grey question blanks.

  const STICKER_ART = {
    sun: `<g fill="none" stroke="#c69434" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M0-22V-27" transform="rotate(${a})"/>`).join('')}</g><circle r="17" fill="#f3c955" stroke="#4a3620" stroke-width="2.4"/><path d="M-14 7Q0 20 14 7Q9 20-3 17Z" fill="#c69434"/><path d="M-11-6Q-8-13-1-13" fill="none" stroke="#ffe49a" stroke-width="3"/><g fill="#4a3620"><circle cx="-6" cy="-1" r="2"/><circle cx="6" cy="-1" r="2"/></g><path d="M-4 6Q0 10 4 6" fill="none" stroke="#4a3620" stroke-width="2.4"/>`,
    moon: `<path d="M11-22C-7-27-24-11-21 7C-18 25 6 30 21 12C5 17-6 5-3-8C-1-14 4-19 11-22Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4"/><path d="M-17 2Q-18 17-4 21" fill="none" stroke="#c9bda4" stroke-width="4"/><path d="M-17-7Q-13-17-5-19" fill="none" stroke="#fffaf0" stroke-width="3"/><circle cx="-12" cy="8" r="3" fill="#c9bda4"/><circle cx="-7" cy="16" r="1.7" fill="#c9bda4"/>`,
    star: `<path d="M0-24Q2-24 4-19L9-8L22-6Q28-5 23 0L13 9L16 22Q17 28 11 24L0 17L-12 24Q-18 27-16 20L-13 9L-23 0Q-28-5-22-6L-9-8L-4-19Q-2-24 0-24Z" fill="#f3c955" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-15 1L-8 7L-10 17L0 11L10 17L8 6L16-1L7 0L0 7Z" fill="#c69434" opacity=".55"/><path d="M-15-3L-6-4L0-17" fill="none" stroke="#ffe49a" stroke-width="3" stroke-linecap="round"/>`,
    rainbow: `<path d="M-26 14A26 26 0 0 1 26 14H8A8 8 0 0 0-8 14Z" fill="#4a3620" stroke="#4a3620" stroke-width="2.4"/><g fill="none" stroke-width="6"><path d="M-23 13A23 23 0 0 1 23 13" stroke="#ee806f"/><path d="M-17 13A17 17 0 0 1 17 13" stroke="#f3c955"/><path d="M-11 13A11 11 0 0 1 11 13" stroke="#4e9677"/></g><g fill="#fffaf0" stroke="#4a3620" stroke-width="1.6"><path d="M-28 14Q-30 7-24 7Q-20 0-15 8Q-7 9-11 16Q-18 20-28 17Z"/><path d="M11 16Q7 9 15 8Q20 0 24 7Q30 7 28 14L28 17Q18 20 11 16Z"/></g>`,
    palm: `<path d="M-6 24Q-1 8-4-8L3-10Q8 8 2 24Z" fill="#c69434" stroke="#4a3620" stroke-width="2.4"/><path d="M-3 4L3 7M-3 13L2 16" stroke="#70501b" stroke-width="2.4"/><g stroke="#4a3620" stroke-width="2" stroke-linejoin="round"><path d="M0-10Q-23-19-26 0Q-14-9 0-10Z" fill="#4e9677"/><path d="M0-10Q-14-31-26-17Q-12-19 0-10Z" fill="#7fce54"/><path d="M0-10Q-7-31 5-28Q11-19 0-10Z" fill="#4e9677"/><path d="M0-10Q13-32 26-17Q12-20 0-10Z" fill="#7fce54"/><path d="M0-10Q24-15 27 4Q12-7 0-10Z" fill="#4e9677"/></g><circle cx="-4" cy="-7" r="4" fill="#c25a49" stroke="#4a3620" stroke-width="2.4"/><circle cx="3" cy="-6" r="4" fill="#c69434" stroke="#4a3620" stroke-width="2.4"/>`,
    flower: `<path d="M1 3Q-3 15 0 26" fill="none" stroke="#4e9677" stroke-width="3"/><path d="M0 21Q-17 19-16 9Q-5 7 0 21M0 17Q13 4 18 9Q17 21 0 23" fill="#7fce54" stroke="#4a3620" stroke-width="2.4"/><g transform="translate(0 -8)">${[0,72,144,216,288].map(a=>`<ellipse cy="-8" rx="6" ry="10" transform="rotate(${a})" fill="#ffa798" stroke="#4a3620" stroke-width="2.4"/>`).join('')}<circle r="7" fill="#f3c955" stroke="#4a3620" stroke-width="2.4"/><circle cx="-2" cy="-2" r="2" fill="#ffe49a"/></g>`,
    butterfly: `<g stroke="#4a3620" stroke-width="2.4"><path d="M-2-8C-29-37-31-2-9 3C-28 8-13 30-2 11Z" fill="#62cdf4"/><path d="M2-8C29-37 31-2 9 3C28 8 13 30 2 11Z" fill="#62cdf4"/><path d="M-3 2Q-22 3-15 15Q-7 24-2 10M3 2Q22 3 15 15Q7 24 2 10" fill="#ffa798"/></g><g fill="#ccfbef"><ellipse cx="-15" cy="-10" rx="4" ry="6" transform="rotate(-28 -15 -10)"/><ellipse cx="15" cy="-10" rx="4" ry="6" transform="rotate(28 15 -10)"/></g><path d="M-2-13L-7-21M2-13L7-21" fill="none" stroke="#70501b" stroke-width="2.4"/><rect x="-3" y="-14" width="6" height="30" rx="3" fill="#70501b"/>`,
    bee: `<g fill="#ccfbef" stroke="#4a3620" stroke-width="1.6"><path d="M-3-7C-24-34-27-7-3-3Z"/><path d="M0-7C10-31 23-13 5-2Z"/></g><path d="M-21 2L-27 6L-20 10Z" fill="#70501b"/><ellipse cx="-3" cy="6" rx="19" ry="13" fill="#f3c955" stroke="#4a3620" stroke-width="2.4"/><path d="M-11-5Q-16 7-10 18M-1-7Q-6 6-1 19" fill="none" stroke="#70501b" stroke-width="4"/><path d="M-17-1Q-12-6-7-5" fill="none" stroke="#ffe49a" stroke-width="2.4"/><circle cx="15" cy="3" r="9" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4"/><circle cx="17" cy="1" r="1.8" fill="#4a3620"/><path d="M14-5L13-13M18 8Q21 9 22 6" fill="none" stroke="#4a3620" stroke-width="1.6"/>`,
    dove: `<path d="M-13 8L-26 4L-22 17L-12 14" fill="#e5dcc8" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-17 7Q-12-2 0-2Q2-16 13-14Q23-13 21-2Q22 12 9 17Q-10 23-17 7Z" fill="#fffaf0" stroke="#4a3620" stroke-width="2.4"/><path d="M-10 4Q-16-5-13-15Q-2-10 5 4Q-2 15-10 4Z" fill="#e5dcc8" stroke="#4a3620" stroke-width="2.4"/><path d="M21-6L28-2L21 1" fill="#f3c955" stroke="#4a3620" stroke-width="2.4"/><circle cx="15" cy="-7" r="1.8" fill="#2f5c46"/><path d="M4 17L2 22M10 17L9 22" stroke="#a89478" stroke-width="2.4" stroke-linecap="round"/>`,
    fish: `<path d="M-13 0Q-24-12-27-10L-24 0L-27 11Q-20 12-13 3" fill="#f3c955" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-2-10Q1-22 12-16L10-9M0 10L5 19L12 10" fill="#62cdf4" stroke="#4a3620" stroke-width="2.4"/><path d="M-17 0Q-8-15 9-12Q25-10 26 0Q25 11 9 13Q-8 15-17 0Z" fill="#96ecff" stroke="#4a3620" stroke-width="2.4"/><path d="M-10 5Q5 15 20 5" fill="none" stroke="#4e9677" stroke-width="4" stroke-linecap="round"/><path d="M0-6Q-5 0 0 6L7 0Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4"/><circle cx="17" cy="-3" r="2.3" fill="#2f5c46"/><circle cx="17.5" cy="-3.8" r=".7" fill="#fffdf7"/><path d="M24 4L26 3M1-9Q6-11 10-9" fill="none" stroke="#ccfbef" stroke-width="2.4" stroke-linecap="round"/>`,
    boat: `<path d="M3 11V-27" fill="none" stroke="#4a3620" stroke-width="4" stroke-linecap="round"/><path d="M0-24Q-3-6-20 5H0Z" fill="#fffaf0" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-4 1Q-2-9-1-17V5Z" fill="#e5dcc8"/><path d="M7-17Q19-9 23 5H7Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M3-27L13-24L3-20Z" fill="#62cdf4" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-27 9H28Q25 24 12 24H-12Q-24 24-27 9Z" fill="#ee806f" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-19 21Q-16 23-12 23H12Q22 23 26 13Q12 21-19 21Z" fill="#c25a49"/><path d="M-22 13H-6" fill="none" stroke="#ffa798" stroke-width="2.4" stroke-linecap="round"/><path d="M-29 26Q-23 21-17 26Q-11 30-5 26Q1 21 7 26Q13 30 19 26Q24 22 29 26" fill="none" stroke="#62cdf4" stroke-width="3" stroke-linecap="round"/>`,
    lantern: `<path d="M-6-20V-23Q0-31 6-23V-20" fill="none" stroke="#4a3620" stroke-width="2.4"/><path d="M-12-13L12-13L16-7L13 17L-13 17L-16-7Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M9-12L12-6L9 16H13L16-7L12-13Z" fill="#f3c955"/><path d="M0-6Q-10 4-4 11Q1 16 6 10Q8 3 0-6Z" fill="#e8743c"/><path d="M0 3Q-4 8 0 12Q4 8 0 3Z" fill="#fffaf0"/><path d="M-6-13L-8 17M6-13L8 17" fill="none" stroke="#c69434" stroke-width="1.6"/><path d="M-16-10Q-13-19 0-21Q13-19 16-10Z" fill="#e8743c" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-10-13Q-7-17-1-18" fill="none" stroke="#ffa06e" stroke-width="2.4" stroke-linecap="round"/><path d="M-15 16H15V22H-15Z" fill="#c69434" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-11 18.4H4" stroke="#ffe49a" stroke-width="1.6" stroke-linecap="round"/>`,
    key: `<g transform="rotate(28)"><path d="M-4-5H4V8H12V14H4V19H10V25H-4Z" fill="#f3c955" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-1 0V20" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round"/><circle cy="-13" r="12" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4"/><circle cy="-13" r="6" fill="#e5dcc8" stroke="#4a3620" stroke-width="2.4"/><path d="M-8-17Q-6-22-1-22" fill="none" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round"/></g>`,
    egg: `<path d="M0-26C9-26 21-8 21 7C21 22 12 28 0 28C-12 28-21 22-21 7C-21-8-9-26 0-26Z" fill="#fffdf7"/><path d="M10-19C17-10 21-1 21 7C21 22 12 28 0 28C-6 28-11 26-15 23C4 27 17 12 10-19Z" fill="#e5dcc8"/><circle cx="-9" cy="6" r="4.4" fill="#96ecff"/><circle cx="7" cy="-3" r="4.4" fill="#ffa798"/><circle cx="-4" cy="-12" r="3" fill="#f3c955"/><circle cx="5" cy="16" r="3.4" fill="#b7e779"/><path d="M0-26C9-26 21-8 21 7C21 22 12 28 0 28C-12 28-21 22-21 7C-21-8-9-26 0-26Z" fill="none" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/>`,
    cat: `<path d="M-19-5L-20-23Q-12-22-7-15Q0-17 7-15Q12-22 20-23L19-5Q27 4 21 13Q14 23 0 23Q-14 23-21 13Q-27 4-19-5Z" fill="#ffa06e" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M17 15Q12 22 0 22Q-10 22-17 17Q4 20 21 2Q24 8 17 15Z" fill="#e8743c" opacity=".55"/><path d="M-15-9L-16-17L-9-12M15-9L16-17L9-12" fill="#ffa798" stroke="#ffa798" stroke-width="1.6" stroke-linejoin="round"/><path d="M0-14V-7M-6-13L-5-8M6-13L5-8" stroke="#e8743c" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-4.6" cy="11" rx="6" ry="5" fill="#fffaf0"/><ellipse cx="4.6" cy="11" rx="6" ry="5" fill="#fffaf0"/><g fill="#4a3620"><ellipse cx="-10" cy="1" rx="3.2" ry="4"/><ellipse cx="10" cy="1" rx="3.2" ry="4"/></g><g fill="#fffdf7"><circle cx="-11" cy="-.6" r="1.2"/><circle cx="9" cy="-.6" r="1.2"/></g><path d="M-3 6.4H3L0 9.6Z" fill="#ee806f" stroke="#4a3620" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 9.6V11Q-3 14-6 12M0 11Q3 14 6 12" fill="none" stroke="#4a3620" stroke-width="1.6" stroke-linecap="round"/><path d="M-17 8L-29 5M-17 12L-28 15M17 8L29 5M17 12L28 15" fill="none" stroke="#4a3620" stroke-width="1.6" stroke-linecap="round"/><g fill="#ee806f" opacity=".6"><ellipse cx="-15" cy="7" rx="3" ry="2"/><ellipse cx="15" cy="7" rx="3" ry="2"/></g>`,
    cloud: `<path d="M-20 13Q-31 12-28 1Q-26-7-18-7Q-20-21-5-22Q6-25 12-12Q27-16 29-3Q35 7 25 13Q13 18 2 14Q-11 18-20 13Z" fill="#fffaf0" stroke="#4a3620" stroke-width="2.4"/><path d="M-25 6Q-19 11-11 8Q0 15 10 8Q22 12 28 4Q29 14 17 14L-16 15Q-23 14-25 6Z" fill="#e5dcc8"/><path d="M-13-12Q-12-18-5-18Q2-21 6-15" fill="none" stroke="#fffdf7" stroke-width="3" stroke-linecap="round"/><circle cx="-6" cy="1" r="1.8" fill="#4a3620"/><circle cx="8" cy="1" r="1.8" fill="#4a3620"/><path d="M-2 5Q1 8 4 5" fill="none" stroke="#4a3620" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="-11" cy="5" rx="3" ry="1.8" fill="#ffa798" opacity=".7"/><ellipse cx="13" cy="5" rx="3" ry="1.8" fill="#ffa798" opacity=".7"/>`,
    // The Quranic animals — the island's cast, sticker-sized.
    camel: `<path d="M-21 4Q-26 7-24 14" fill="none" stroke="#70501b" stroke-width="2.4" stroke-linecap="round"/><g fill="#c69434" stroke="#4a3620" stroke-width="1.6"><rect x="-17" y="8" width="5" height="17" rx="2"/><rect x="-9" y="9" width="5" height="16" rx="2"/><rect x="2" y="9" width="5" height="16" rx="2"/><rect x="9" y="8" width="5" height="17" rx="2"/></g><path d="M-21 8Q-23-3-14-6Q-8-20 0-8Q5-4 9-5Q11-13 14-17Q17-22 23-20Q27-18 26-14Q25-11 21-12Q18-6 16 4Q15 13 6 13H-15Q-21 13-21 8Z" fill="#f3c955" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-17 10Q-4 13 12 9" fill="none" stroke="#c69434" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M-11-6Q-7-14-2-8" fill="none" stroke="#ffe49a" stroke-width="3" stroke-linecap="round"/><path d="M18-20L17-25L21-21Z" fill="#c69434" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><circle cx="21" cy="-17" r="2" fill="#4a3620"/><circle cx="21.7" cy="-17.7" r=".7" fill="#fffdf7"/><path d="M23-13Q24.5-12 26-13.5" fill="none" stroke="#70501b" stroke-width="1.6" stroke-linecap="round"/>`,
    elephant: `<path d="M19 1Q26 3 25 10" fill="none" stroke="#70501b" stroke-width="2.4" stroke-linecap="round"/><g fill="#c9bda4" stroke="#4a3620" stroke-width="2.4"><rect x="-12" y="7" width="8" height="17" rx="3"/><rect x="8" y="7" width="8" height="17" rx="3"/></g><path d="M-12-10Q4-17 16-8Q22-2 20 8Q18 15 8 14H-10Q-16 14-16 6Z" fill="#c9bda4" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-23-2Q-27 8-24 15Q-22 20-17 17" fill="none" stroke="#70501b" stroke-width="8" stroke-linecap="round"/><path d="M-23-2Q-27 8-24 15Q-22 20-17 17" fill="none" stroke="#c9bda4" stroke-width="4" stroke-linecap="round"/><circle cx="-15" cy="-6" r="11" fill="#c9bda4" stroke="#4a3620" stroke-width="2.4"/><path d="M-9-13Q4-17 4-2Q4 9-7 7Q-12 2-9-13Z" fill="#e5dcc8" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-6-9Q0-11 0-3Q-1 3-5 2Z" fill="#ffa798"/><path d="M2-9Q10-13 15-8" fill="none" stroke="#e5dcc8" stroke-width="3" stroke-linecap="round"/><circle cx="-18" cy="-8" r="2" fill="#4a3620"/><circle cx="-17.3" cy="-8.7" r=".7" fill="#fffdf7"/><circle cx="-21" cy="-2" r="2.4" fill="#ffa798" opacity=".75"/>`,
    ant: `<g fill="none" stroke="#8a3a2d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M-3 7L-9 14L-14 15M0 8L0 16L-3 21M3 7L9 14L14 16"/><path d="M14-6Q15-15 21-17M10-7Q8-16 2-18"/></g><ellipse cx="-14" cy="3" rx="10" ry="8" fill="#ee806f" stroke="#4a3620" stroke-width="2.4"/><ellipse cx="0" cy="4" rx="6" ry="5" fill="#ee806f" stroke="#4a3620" stroke-width="2.4"/><circle cx="12" cy="1" r="8" fill="#ee806f" stroke="#4a3620" stroke-width="2.4"/><path d="M-19-1Q-15-4-10-3M7-4Q10-6 13-5" fill="none" stroke="#ffa798" stroke-width="2.4" stroke-linecap="round"/><circle cx="14" cy="0" r="2" fill="#4a3620"/><circle cx="14.7" cy="-0.7" r=".7" fill="#fffdf7"/><path d="M13 4.5Q15 6 17 4.5" fill="none" stroke="#8a3a2d" stroke-width="1.6" stroke-linecap="round"/>`,
    spider: `<g fill="none" stroke="#6064a0" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${[-1,1].map(k=>`<g transform="scale(${k} 1)"><path d="M6-3L18-16L19-24M9 0L25-8L29-17M10 4L26 4L31-2M8 7L22 15L26 23"/></g>`).join('')}</g><ellipse cy="9" rx="14" ry="16" fill="#b49fcf" stroke="#4a3620" stroke-width="2.4"/><path d="M-8 4Q-9 15 0 19" fill="none" stroke="#e6d6f0" stroke-width="3" stroke-linecap="round"/><circle cy="-7" r="11" fill="#b49fcf" stroke="#4a3620" stroke-width="2.4"/><g fill="#fffaf0"><ellipse cx="-4" cy="-9" rx="3.5" ry="4.5"/><ellipse cx="4" cy="-9" rx="3.5" ry="4.5"/></g><g fill="#4a4d84"><circle cx="-3" cy="-8" r="2"/><circle cx="5" cy="-8" r="2"/></g><path d="M-3-2Q0 1 3-2" fill="none" stroke="#6064a0" stroke-width="1.6" stroke-linecap="round"/>`,
    crow: `<path d="M-14 7L-29 7L-26 13L-28 18L-9 17" fill="#4a4d84" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-1 17V24M8 17V24" stroke="#4a3620" stroke-width="4" stroke-linecap="round"/><path d="M-1 17V24M8 17V24" stroke="#c69434" stroke-width="1.6" stroke-linecap="round"/><path d="M-18 7Q-16-6-1-7Q0-23 12-23Q26-22 23-7Q22 13 7 18Q-13 22-18 7Z" fill="#6064a0" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M22-3Q20 12 7 17Q-6 20-13 14Q12 15 22-3Z" fill="#4a4d84"/><path d="M-15 1Q-4-6 8 2Q4 15-9 13Q-15 10-15 1Z" fill="#4a4d84" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-10 5Q-3 1 3 4" fill="none" stroke="#b49fcf" stroke-width="2.4" stroke-linecap="round"/><path d="M5-16Q7-20 12-20" fill="none" stroke="#b49fcf" stroke-width="2.4" stroke-linecap="round"/><path d="M22-15L33-9L22-6Z" fill="#c69434" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><circle cx="15" cy="-12" r="4.4" fill="#fffdf7" stroke="#4a3620" stroke-width="1.6"/><circle cx="16.4" cy="-12" r="2.2" fill="#4a3620"/><circle cx="17" cy="-13" r=".8" fill="#fffdf7"/>`,
    hoopoe: `<path d="M-12 6L-26 11L-22 18L-10 12Z" fill="#4a3620"/><path d="M-21 11L-19 16" stroke="#fffdf7" stroke-width="2.4" stroke-linecap="round"/><path d="M-2 14V23M4 14V23" stroke="#70501b" stroke-width="2.4" stroke-linecap="round"/><g transform="translate(8 -13) rotate(-62)"><ellipse cy="-7" rx="3" ry="7" fill="#e8743c" stroke="#4a3620" stroke-width="2.4"/><circle cy="-13" r="2.4" fill="#4a3620"/></g><g transform="translate(8 -13) rotate(-36)"><ellipse cy="-7" rx="3" ry="7" fill="#e8743c" stroke="#4a3620" stroke-width="2.4"/><circle cy="-13" r="2.4" fill="#4a3620"/></g><g transform="translate(8 -13) rotate(-10)"><ellipse cy="-7" rx="3" ry="7" fill="#e8743c" stroke="#4a3620" stroke-width="2.4"/><circle cy="-13" r="2.4" fill="#4a3620"/></g><g transform="translate(8 -13) rotate(16)"><ellipse cy="-7" rx="3" ry="7" fill="#e8743c" stroke="#4a3620" stroke-width="2.4"/><circle cy="-13" r="2.4" fill="#4a3620"/></g><path d="M-14 6Q-12-8 2-8Q14-8 14 4Q14 16 0 16Q-12 16-14 6Z" fill="#ffa06e" stroke="#4a3620" stroke-width="2.4"/><path d="M-12 4Q-2-2 8 6Q2 14-8 12Z" fill="#fffdf7" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8 4L-6 12M-3 2L-1 13M3 3L4 11" stroke="#4a3620" stroke-width="2.4" stroke-linecap="round"/><circle cx="10" cy="-8" r="7" fill="#ffa06e" stroke="#4a3620" stroke-width="2.4"/><path d="M16-8Q22-6 27-1" fill="none" stroke="#4a3620" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="-9" r="2" fill="#4a3620"/><circle cx="12.7" cy="-9.7" r=".7" fill="#fffdf7"/><circle cx="8" cy="-4" r="2" fill="#ffa798" opacity=".8"/>`,
    whale: `<path d="M-14 4Q-22 2-26-8Q-18-10-15-3Q-15-12-8-13Q-8-4-12 4" fill="#62cdf4" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-16 4Q-14-12 4-12Q24-12 24 4Q24 18 4 18Q-14 18-16 4Z" fill="#62cdf4" stroke="#4a3620" stroke-width="2.4"/><path d="M-11 10Q4 18 21 9Q17 17 4 17Q-6 17-11 10Z" fill="#ccfbef"/><path d="M-6-7Q2-11 10-10" fill="none" stroke="#96ecff" stroke-width="3" stroke-linecap="round"/><path d="M1 7Q5 14 10 8Z" fill="#3a8fc4" opacity=".55"/><circle cx="14" cy="0" r="2" fill="#4a3620"/><circle cx="14.7" cy="-0.7" r=".7" fill="#fffdf7"/><circle cx="18" cy="5" r="2.4" fill="#ffa798" opacity=".75"/><path d="M16 9Q19 10.5 22 8" fill="none" stroke="#3a8fc4" stroke-width="1.6" stroke-linecap="round"/><path d="M6-13Q3-20-1-22M6-13Q9-20 13-22M6-13V-24" fill="none" stroke="#96ecff" stroke-width="3" stroke-linecap="round"/>`,
    fig: `<path d="M-6-12Q-5-20 0-24" fill="none" stroke="#70501b" stroke-width="3" stroke-linecap="round"/><path d="M-5-15Q-23-15-20-25Q-8-28-5-15Z" fill="#4e9677" stroke="#4a3620" stroke-width="2.4"/><path d="M-8-14C-8-3-24 1-21 14Q-19 25-5 24Q9 24 12 12C15-1-2-4-2-14Z" fill="#b49fcf" stroke="#4a3620" stroke-width="2.4"/><path d="M-18 8Q-21 19-8 21" fill="none" stroke="#6064a0" stroke-width="4" stroke-linecap="round"/><path d="M-12 0L-15 5" stroke="#e6d6f0" stroke-width="3" stroke-linecap="round"/><path d="M13-10Q11-5 5 3Q-4 18 13 23Q30 18 22 3Q15-5 16-10Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4"/><path d="M14-2Q12 2 9 7Q3 17 14 18Q24 16 19 7Z" fill="#ffa798"/><g fill="#ffe49a"><ellipse cx="12" cy="7" rx="1" ry="1.5"/><ellipse cx="17" cy="10" rx="1" ry="1.5"/><ellipse cx="10" cy="13" rx="1" ry="1.5"/><ellipse cx="15" cy="15" rx="1" ry="1.5"/></g>`,
    olive: `<path d="M-9 25Q9 5 8-23M7-5L-6-11M3 6L16 1" fill="none" stroke="#70501b" stroke-width="3" stroke-linecap="round"/><g fill="#7fce54" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"><path d="M7-13Q-7-16-11-26Q5-26 7-13Z"/><path d="M8-14Q9-26 24-28Q23-15 8-14Z"/><path d="M2 5Q-11 9-22-1Q-8-6 2 5Z"/><path d="M0 13Q11 5 25 12Q14 22 0 13Z"/></g><path d="M5-15Q-2-18-5-22M11-17Q16-20 19-24M-2 4Q-9 3-15 0M5 13Q12 11 19 12.5" fill="none" stroke="#4e9677" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="-9" cy="-8" rx="8" ry="10" transform="rotate(-22 -9 -8)" fill="#93ab6c" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="17" cy="0" rx="7.6" ry="9.6" transform="rotate(24 17 0)" fill="#6064a0" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><ellipse cx="-7" cy="18" rx="8" ry="10" transform="rotate(28 -7 18)" fill="#93ab6c" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><g fill="none" stroke-width="2.4" stroke-linecap="round"><path d="M-13-12L-13.6-7M-9 12L-12 17" stroke="#b7e779"/><path d="M15-5L13-1" stroke="#b49fcf"/></g>`,
    dates: `<path d="M1-27Q3-14-1-2M1-18Q-14-15-17-4M1-18Q14-14 16-4" fill="none" stroke="#4a3620" stroke-width="5" stroke-linecap="round"/><path d="M1-27Q3-14-1-2M1-18Q-14-15-17-4M1-18Q14-14 16-4" fill="none" stroke="#c69434" stroke-width="2.4" stroke-linecap="round"/><g fill="#c25a49" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"><rect x="-25" y="-9" width="16" height="29" rx="8" transform="rotate(20 -17 5)"/><rect x="9" y="-8" width="16" height="29" rx="8" transform="rotate(-18 17 6)"/></g><path d="M-14 16Q-21 20-25 14M24 17Q17 21 14 14" fill="none" stroke="#8a3a2d" stroke-width="2.4" stroke-linecap="round"/><rect x="-9" y="-3" width="18" height="31" rx="9" fill="#c25a49" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M5 5Q7 18 1 25" fill="none" stroke="#8a3a2d" stroke-width="3" stroke-linecap="round"/><path d="M-18-3Q-22 3-21 9M15-2Q13 3 15 8M-4 4Q-6 10-5 16" fill="none" stroke="#ffa798" stroke-width="2.4" stroke-linecap="round"/><g fill="#c69434" stroke="#4a3620" stroke-width="1.6"><ellipse cx="-14" cy="-6" rx="5" ry="3" transform="rotate(20 -14 -6)"/><ellipse cx="13" cy="-6" rx="5" ry="3" transform="rotate(-18 13 -6)"/><ellipse cy="-2" rx="5.4" ry="3"/></g>`,
    pomegranate: `<path d="M-7-15L-11-25L-3-20L1-28L5-20L12-25L8-15Z" fill="#f3c955" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M0-17C-14-20-25-9-24 6C-23 22-10 28 1 25C17 29 28 16 25 1C23-12 13-18 0-17Z" fill="#ee806f" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-22 10Q-17 24 0 24Q8 25 14 22Q-4 24-22 10Z" fill="#c25a49"/><path d="M-19 0Q-18-9-10-12" fill="none" stroke="#ffa798" stroke-width="3" stroke-linecap="round"/><path d="M-7-5Q10-15 19-1Q25 15 8 19Q-11 18-7-5Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><g fill="#c25a49" stroke="#8a3a2d" stroke-width="1.2"><path d="M-1-5q4-1 4 3t-5 3q-4-3 1-6Z"/><path d="M8-6q5 0 5 4t-5 3q-4-4 0-7Z"/><path d="M-2 5q5-1 5 3t-4 4q-5-4-1-7Z"/><path d="M9 4q5 0 5 4t-5 4q-5-4 0-8Z"/><path d="M4 12q4 0 3 3-3 2-5 0-1-2 2-3Z"/></g><g fill="#ffa798"><circle cx="0" cy="-2" r="1"/><circle cx="9" cy="-3" r="1"/><circle cx="0" cy="8" r="1"/><circle cx="10" cy="7" r="1"/></g>`,
    grapes: `<path d="M0-10Q-3-21 6-27" fill="none" stroke="#a89478" stroke-width="2.4" stroke-linecap="round"/><path d="M0-17L-6-25L-12-22L-22-25L-20-16L-25-10L-16-7L-13 0L-5-7L1-8Z" fill="#7fce54" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-2-14L-17-19" stroke="#4e9677" stroke-width="1.6"/><path d="M2-18Q21-29 20-15Q17-10 13-14" fill="none" stroke="#93ab6c" stroke-width="1.6" stroke-linecap="round"/><g stroke="#4a3620" stroke-width="2"><circle cx="-5" cy="-5" r="7" fill="#b49fcf"/><circle cx="8" cy="-5" r="7" fill="#b49fcf"/><circle cx="-12" cy="6" r="7" fill="#b49fcf"/><circle cx="1" cy="7" r="7" fill="#b49fcf"/><circle cx="14" cy="6" r="7" fill="#b49fcf"/><circle cx="-5" cy="17" r="7" fill="#b49fcf"/><circle cx="8" cy="17" r="7" fill="#b49fcf"/><circle cx="1" cy="27" r="6" fill="#b49fcf"/></g><g fill="none" stroke="#e6d6f0" stroke-width="2.4" stroke-linecap="round"><path d="M-7-8L-8-6M-14 3L-15 5M-1 4L-2 6M6 14L5 16M-1 24L-2 26"/></g>`,
    honeycomb: `<g stroke="#4a3620" stroke-width="2" stroke-linejoin="round">${[[0,0],[-17.32,0],[17.32,0],[-8.66,-15],[8.66,-15],[-8.66,15],[8.66,15]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path d="M0-10L8.66-5V5L0 10L-8.66 5V-5Z" fill="${i%2?'#f3c955':'#ffe49a'}"/><path d="M0-6L5.2-3V3L0 6L-5.2 3V-3Z" fill="#c69434" stroke="#70501b" stroke-width="2.4"/><path d="M-5-3L0-6L5-3" fill="none" stroke="#ffe49a" stroke-width="1.6"/></g>`).join('')}</g>`,
    waterdrop: `<path d="M0-28C-4-17-21-6-21 9C-21 24-9 29 0 29C12 29 21 21 21 9C21-6 5-18 0-28Z" fill="#96ecff" stroke="#4a3620" stroke-width="2.4"/><path d="M16 2Q22 20 4 25Q-8 28-16 16Q1 25 11 12Q15 7 16 2Z" fill="#62cdf4"/><path d="M-9-6Q-16 3-15 10" fill="none" stroke="#fffdf7" stroke-width="4" stroke-linecap="round"/><circle cx="-12" cy="16" r="2" fill="#ccfbef"/>`,
    mountain: `<path d="M-30 21L-13-11Q-10-15-7-11L10 21Z" fill="#6064a0" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8-12L10 21H-2Q-1 4-8-12Z" fill="#4a4d84"/><path d="M-19 0L-13-11Q-10-15-7-11L-1 0L-6 3L-10-1L-14 4Z" fill="#fffaf0" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-9 23L8-23Q12-29 16-23L33 23Z" fill="#b49fcf" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M13-26Q15-25 16-23L33 23H18Q21-4 13-26Z" fill="#6064a0"/><path d="M0-3L8-23Q12-29 16-23L24-3L18 3L13-3L7 4Z" fill="#fffaf0" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M14-22Q19-10 18 1L23-3L16-22Z" fill="#e6d6f0"/><path d="M-31 25Q-21 15-8 21Q9 13 33 25Q12 30-13 28Q-26 28-31 25Z" fill="#7fce54" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-21 23Q-14 20-8 23M8 21Q14 19 20 22" fill="none" stroke="#b7e779" stroke-width="2.4" stroke-linecap="round"/>`,
    nest: `<ellipse cy="5" rx="28" ry="10" fill="#70501b" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><g stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"><path d="M-14-16C-6-16-3-3-6 4Q-14 9-20 3C-23-5-20-16-14-16Z" fill="#96ecff"/><path d="M17-13C24-13 27 0 24 5Q18 9 12 4C9-2 11-13 17-13Z" fill="#ffa798"/><path d="M2-21C10-21 15-7 12 2Q4 9-5 3C-8-6-5-21 2-21Z" fill="#fffdf7"/></g><path d="M-16-10Q-18-6-18-2M-1-14Q-3-9-3-4M15-7Q14-4 14-1" fill="none" stroke="#fffdf7" stroke-width="2.4" stroke-linecap="round"/><path d="M8-12Q11-4 9 3" fill="none" stroke="#e5dcc8" stroke-width="3" stroke-linecap="round"/><path d="M-29 4Q-21 28 0 28Q21 28 29 4Q0 18-29 4Z" fill="#c69434" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-22 14Q-3 23 22 13M-15 21Q3 26 16 20M-9 12L-2 25M10 12L4 24M-20 10L-13 20M20 10L13 19" fill="none" stroke="#70501b" stroke-width="2.4" stroke-linecap="round"/><path d="M-24 9Q-13 15-2 15" fill="none" stroke="#ffe49a" stroke-width="2.4" stroke-linecap="round"/><path d="M23 9Q34 0 35 12Q29 17 23 9Z" fill="#7fce54" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/>`,
    feather: `<path d="M-15 19C-25 0-4-28 14-27C28-24 24-6 11 7Q-1 19-15 19Z" fill="#62cdf4" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M16-26C27-22 24-6 11 7Q-1 18-14 18Q8 2 16-26Z" fill="#3a8fc4"/><path d="M13-22Q0-2-22 27" fill="none" stroke="#4a3620" stroke-width="4" stroke-linecap="round"/><path d="M13-22Q0-2-22 27" fill="none" stroke="#ffe49a" stroke-width="1.6" stroke-linecap="round"/><path d="M-3-12L-4-5M4-19L3-12M-9-5L-9 2" fill="none" stroke="#96ecff" stroke-width="2.4" stroke-linecap="round"/><path d="M8-9L16-12M1 1L11-1" fill="none" stroke="#62cdf4" stroke-width="2.4" stroke-linecap="round"/>`,
    shell: `<path d="M-9 19Q-31 0-27-13Q-26-20-19-17Q-17-27-9-22Q0-33 9-22Q18-27 20-17Q28-20 28-11Q32 2 10 19Z" fill="#ffa798" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M22-15Q27-16 27-10Q30 2 10 18H0Q22 4 22-15Z" fill="#ee806f"/><path d="M-19-15Q-16 2-6 18M-9-20Q-7 0-2 18M9-20Q8 0 3 18M20-15Q17 2 7 18" fill="none" stroke="#c25a49" stroke-width="1.6" stroke-linecap="round"/><path d="M-23-11Q-23-5-17 3M-13-18Q-13-10-11-4M-1-24Q-2-16-1-9" fill="none" stroke="#fffaf0" stroke-width="2.4" stroke-linecap="round"/><path d="M-12 17Q0 22 13 17L10 26Q0 28-9 26Z" fill="#ffe49a" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/>`,
    turtle: `<g transform="translate(-2 3)"><path d="M-21 5L-26 9L-20 10Z" fill="#b7e779" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><g fill="#b7e779" stroke="#4a3620" stroke-width="2.4"><rect x="-17" y="2" width="8" height="13" rx="4"/><rect x="7" y="2" width="8" height="13" rx="4"/></g><circle cx="20" cy="-2" r="7" fill="#b7e779" stroke="#4a3620" stroke-width="2.4"/><circle cx="22" cy="-4" r="2" fill="#4a3620"/><circle cx="22.7" cy="-4.7" r=".7" fill="#fffdf7"/><path d="M21 1Q23 2.5 25 1" fill="none" stroke="#4e9677" stroke-width="1.6" stroke-linecap="round"/><path d="M-22 6Q-22-19 0-19Q20-19 20 6Z" fill="#7fce54" stroke="#4a3620" stroke-width="2.4" stroke-linejoin="round"/><path d="M-8-18Q-12-6-8 5M8-18Q12-6 8 5M-21-4Q0-1 20-4" fill="none" stroke="#4e9677" stroke-width="2.4"/><path d="M-14-11Q-8-16 0-16" fill="none" stroke="#b7e779" stroke-width="3" stroke-linecap="round"/><path d="M-23 6Q-1 11 21 6" fill="none" stroke="#4e9677" stroke-width="4" stroke-linecap="round"/></g>`,
    snake: `<path d="M-25 20Q-14 12-2 19Q21 29 24 13Q26 3 12-1Q0-6 2-17" fill="none" stroke="#4a3620" stroke-width="12" data-ribbon stroke-linecap="round"/><path d="M-25 20Q-14 12-2 19Q21 29 24 13Q26 3 12-1Q0-6 2-17" fill="none" stroke="#7fce54" stroke-width="8" stroke-linecap="round"/><path d="M-10 16L-8 22M3 17L3 24M16 13L22 16M10-4L8 2" stroke="#b7e779" stroke-width="3" stroke-linecap="round"/><ellipse cx="0" cy="-19" rx="11" ry="9" fill="#7fce54" stroke="#4a3620" stroke-width="2.4"/><circle cx="-4" cy="-21" r="2" fill="#4a3620"/><circle cx="4" cy="-21" r="2" fill="#4a3620"/><path d="M-4-15Q0-12 4-15" fill="none" stroke="#b7e779" stroke-width="1.6" stroke-linecap="round"/>`,
  };

  ns.LETTERS_STICKERS = Object.keys(STICKER_ART).map((id) => ({ id }));

  // The die-cut backing: a wobbly circle (hand-cut, not perfect — Toca's
  // "dirt in the corners") with the classic white sticker rim.
  const DIECUT = "M0 -30 Q14 -31 22 -21 Q31 -13 30 1 Q30 15 20 22 Q11 30 -2 30 Q-15 30 -23 21 Q-31 12 -30 -2 Q-30 -15 -21 -22 Q-13 -30 0 -30 Z";

  function sticker({ id, size = 84, owned = true } = {}) {
    const art = STICKER_ART[id] || "";
    // Deterministic playful tilt per sticker id.
    const tilt = ((id || "").split("").reduce((n, c) => n + c.charCodeAt(0), 0) % 13) - 6;
    return `
    <svg class="art-sticker" viewBox="-38 -38 76 76" width="${size}" height="${size}" aria-hidden="true">
      <g transform="rotate(${owned ? tilt : 0})">
        <path d="${DIECUT}" transform="translate(1.5 3)" fill="${SHADOW}"/>
        <path d="${DIECUT}" fill="${owned ? "#fffdf7" : "#e5dcc8"}" stroke="${owned ? '#c9bda4' : '#c9bda4'}" stroke-width="1.6"/>
        ${owned ? '<circle r="25" fill="#e5dcc8"/>' : ''}
        ${owned
          ? `<g data-sticker-art="${id}" stroke-linecap="round" stroke-linejoin="round">${art}</g>
             <path d="M-24 -14 Q-16 -26 -2 -28" fill="none" stroke="#fffdf7" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`
          // Missing: the motif's own pale silhouette, like a collector's book —
          // a wall of identical "?" told a child nothing about what to find.
          : `<g class="art-sticker-ghost" data-sticker-ghost="${id}" stroke-linecap="round" stroke-linejoin="round" transform="scale(.9)">${art}</g>`}
      </g>
    </svg>`;
  }

  // Just the motif, no die-cut paper — for sticker friends who visit the garden (v12).
  function stickerMotif(id, size = 56) {
    const art = STICKER_ART[id] || "";
    return `<svg class="art-motif" viewBox="-36 -36 72 72" width="${size}" height="${size}" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${art}</g></svg>`;
  }

  function stickerPack({ size = 120 } = {}) {
    return `
    <svg viewBox="-44 -52 88 104" width="${size}" height="${size * 1.18}" aria-hidden="true">
      <g class="art-pack">
        <rect x="-34" y="-38" width="68" height="84" rx="14" fill="#70501b"/>
        <rect x="-34" y="-42" width="68" height="84" rx="14" fill="#b49fcf" stroke="#4a3620" stroke-width="3"/>
        <path d="M-34 -18Q0 -4 34 -18V-28Q34 -42 20 -42H-20Q-34 -42 -34 -28Z" fill="#e6d6f0"/><path d="M-34 -18Q0 -4 34 -18" fill="none" stroke="${INK}" stroke-width="2.4"/><rect x="-34" y="-42" width="68" height="84" rx="14" fill="none" stroke="${INK}" stroke-width="3"/>
        <g transform="scale(0.7) translate(0 8)" fill="#f3c955"><path d="M0 -22 L6 -6 L23 -5 L9 6 L14 22 L0 13 L-14 22 L-9 6 L-23 -5 L-6 -6 Z" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>
        <path d="M-24 -29H24M-23 32H23" fill="none" stroke="#fffdf7" stroke-width="2.4" stroke-dasharray="3 5" opacity=".65"/>
        <path d="M-27 -15V23Q-27 31 -21 32" fill="none" stroke="#fffdf7" stroke-width="4" stroke-linecap="round" opacity=".3"/>
        <path d="M21 42L34 29L34 33Q34 42 21 42" fill="#e6d6f0"/>
      </g>
    </svg>`;
  }

  // Confetti burst — appended to body, cleans itself up.
  // Material bursts (2026-10-01): a right answer answers in the activity's own
  // material — pond water, wood chips, seeds, glass glints or garden petals —
  // instead of one generic confetti. Golden (reward) bursts stay the party.
  const BURSTS = {
    petals: { colors: ["#62cdf4", "#b7e779", "#ee806f", "#f3c955"], shape: (i) => (i % 3 === 0 ? "is-round" : ""), count: 14, fall: 0 },
    water: { colors: ["#3a8fc4", "#62cdf4", "#fffdf7", "#3a8fc4"], shape: () => "is-drop", count: 12, fall: 30, ring: true },
    wood: { colors: ["#c69434", "#a89478", "#70501b", "#ffe49a"], shape: () => "is-chip", count: 12, fall: 70 },
    seeds: { colors: ["#c69434", "#70501b", "#7fce54", "#ee806f"], shape: () => "is-seed", count: 12, fall: 60 },
    glints: { colors: ["#ffe49a", "#fffdf7", "#f3c955"], shape: () => "is-glint", count: 12, fall: -10 },
  };
  function confetti(x, y, golden, material = "petals") {
    // One small response at the action, then rest. Repeated taps cannot stack showers.
    if (document.querySelectorAll(".lg-confetti-layer").length >= 1) return;
    const layer = document.createElement("div");
    layer.className = "lg-confetti-layer";
    layer.style.left = `${x}px`;
    layer.style.top = `${y}px`;
    const kind = golden ? null : BURSTS[material] || BURSTS.petals;
    const colors = golden
      ? ["#f3c955", "#ffe49a", "#ee806f", "#62cdf4", "#fffdf7"]
      : kind.colors;
    const count = golden ? 14 : Math.min(8, kind.count);
    if (kind?.ring) {
      const ring = document.createElement("b");
      ring.className = "lg-burst-ring";
      layer.appendChild(ring);
    }
    for (let i = 0; i < count; i += 1) {
      const p = document.createElement("i");
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.7;
      const dist = golden ? 36 + Math.random() * 54 : 22 + Math.random() * 32;
      p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(angle) * dist * (golden ? 1 : 0.7) - (golden ? 40 : 0) + (golden ? 0 : kind.fall)}px`);
      p.style.setProperty("--rot", `${Math.random() * 120 - 60}deg`);
      p.style.background = colors[i % colors.length];
      const shape = golden ? (i % 3 === 0 ? "is-round" : "") : kind.shape(i);
      if (shape) p.classList.add(shape);
      p.style.animationDelay = `${Math.random() * 80}ms`;
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
    setTimeout(() => layer.remove(), 1300);
  }

  ns.LettersArt = {
    keyMascot, blobCard, letterSign, stickerMotif, yearSeason, yearLayer, creature, icon, artIcon, backdrop, storybook, landLife, weatherFor, weatherLayer, hijri, giftSeason, season, seasonLayer, dayPhase, PHASES, mapStop,
    bloomCluster, confetti, ICONS, pet, egg, eggShells, sticker, stickerPack, skillFlower,
    inkShift, inkBox, warmInk, fitGlyphs, fitInlineGlyphs, watchGlyphs,
  };

  /* Browsers without container units (iOS 15 and older): measure each toy's box
     and hand its size down as --cqw and --cqh. Newer ones never run this. */
  function boxUnits() {
    if (typeof CSS === "undefined" || !CSS.supports || CSS.supports("width", "1cqw") || typeof ResizeObserver === "undefined" || typeof MutationObserver === "undefined") return;
    const BOXES = ".bk-scene,.fb-friend,.lb-art,.lab-workshop,.together-playmat,.tb-pond,.balloons,.sg-scene," +
      ["friend", "hunt", "sand", "studio", "water"].map(a => `.lg-play[data-activity="${a}"] .practice-stage`).join();
    const known = new WeakSet();
    const measure = (el, w, h) => { if (w && h) { el.style.setProperty("--cqw", `${w / 100}px`); el.style.setProperty("--cqh", `${h / 100}px`); } };
    const sizes = new ResizeObserver(all => all.forEach(e => measure(e.target, e.contentRect.width, e.contentRect.height)));
    const find = () => document.querySelectorAll(BOXES).forEach(el => {
      if (known.has(el)) return;
      known.add(el);
      // Like the real thing, the box never grows with what stands in it.
      if (!el.matches(".sg-scene,.lab-workshop")) el.style.contain = "size layout style";
      const c = getComputedStyle(el), pad = (a, b) => (parseFloat(c[a]) || 0) + (parseFloat(c[b]) || 0);
      measure(el, el.clientWidth - pad("paddingLeft", "paddingRight"), el.clientHeight - pad("paddingTop", "paddingBottom"));
      sizes.observe(el);
    });
    new MutationObserver(find).observe(document.documentElement, { childList: true, subtree: true });
    find();
  }
  boxUnits();
})(window.MiftahGame || (window.MiftahGame = {}));
