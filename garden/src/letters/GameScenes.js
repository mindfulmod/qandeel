// The weakest game scenes, redrawn to the village's level (2026-12-31).
// Loaded last, it replaces drawings in ToyStudioArt, DeliveryPlayArt and
// WaterPlayArt. Shapes the games rely on (planting spots, water lanes, the
// letter card's place) stay where they were.
(function (ns) {
  const K = ns.VillageKit;
  if (!K) return;
  const { INK, ink, line, shade, light, many, tuft, bloom, leaf, foliage, PINK, LILAC, SUN } = K;

  // Dots and nests: a real tree, whose strong branch holds the letter card.
  if (ns.ToyStudioArt) ns.ToyStudioArt.countPerch = () => `<svg viewBox="0 0 360 240" aria-hidden="true" focusable="false" style="overflow:visible">
    <ellipse cx="80" cy="232" rx="92" ry="7" fill="#2f5c46" opacity=".2"/>
    ${foliage([[8, 82, 30], [96, 26, 34], [50, 34, 40], [318, 158, 19], [342, 172, 16]])}
    <path d="M34 232Q46 196 41 150Q36 104 30 78L49 72Q56 96 66 108Q74 84 92 62L106 72Q84 104 80 134Q78 158 86 172Q190 186 336 168Q345 168 345 175Q345 182 337 184Q210 206 88 200Q90 218 104 232Q70 240 34 232Z" fill="#c69434" ${ink()}/>
    ${shade("M70 106Q76 86 92 64L104 72Q82 104 78 134Q76 158 84 172Q190 188 342 172Q344 182 337 182Q210 204 86 198Q88 218 100 231H76Q66 206 68 170Q68 130 70 106Z", 0.32, "#70501b")}
    <path d="M52 220Q58 196 54 168M50 150Q50 128 46 112M120 187Q160 191 200 189M236 187Q262 185 284 181" ${line("#70501b", 2.4)}/>
    <ellipse cx="60" cy="146" rx="7" ry="10" fill="#70501b" ${ink(2.4)}/>${light("M44 206Q51 184 49 166", 3, 0.55)}
    ${foliage([[-2, 46, 24], [24, 14, 27], [70, 6, 26], [124, 52, 18], [4, 108, 18]])}
    ${bloom(2, 60, ...PINK, 4)}${bloom(62, 22, ...PINK, 4)}${bloom(122, 40, ...PINK, 3.4)}${bloom(26, 100, ...PINK, 3.4)}${bloom(338, 160, ...PINK, 3.4)}
    ${leaf(130, 182, -20, 1.1)}${leaf(276, 176, 26, 1.1)}${leaf(290, 178, 60, 0.9)}
    ${tuft(26, 234, 1.1)}${tuft(112, 235, 1)}${bloom(132, 230, ...SUN)}
  </svg>`;

  // Letter delivery: one honey wood planter full of soil, and paper packets
  // that say "seeds" by their picture.
  const D = ns.DeliveryPlayArt;
  if (D) {
    const oldGarden = D.garden;
    const cut = (svg, a, b) => { const i = svg.indexOf(a), j = b ? svg.indexOf(b, i) : svg.length; return i < 0 || j < 0 ? "" : svg.slice(i, j); };
    D.garden = (item, revealed, growth = 0, glyph = "") => {
      const old = oldGarden(item, revealed, growth, glyph);
      // The living parts (what is planted, the sign) come from the old drawing.
      const pockets = cut(old, "<!-- Four distinct", "<!-- Small sign"), sign = cut(old, '<g class="delivery-destination-mark"', '<path d="M6 224');
      if (!pockets || !sign) return old;
      const plank = (y, h, c) => `<rect x="20" y="${y}" width="270" height="${h}" rx="7" fill="${c}" ${ink(3)}/>`;
      return `<svg class="delivery-garden-art" viewBox="0 0 310 250" aria-hidden="true" focusable="false">
        <ellipse cx="155" cy="232" rx="146" ry="11" fill="#2f5c46" opacity=".22"/>
        ${sign}
        <path d="M26 150V126Q26 116 38 116H272Q284 116 284 126V150Z" fill="#c69434" ${ink()}/>
        <path d="M36 150V134Q36 126 48 126H262Q274 126 274 134V150Z" fill="#70501b" ${ink(2.4)}/>
        <path d="M50 131H120M150 131H214" ${line("#a89478", 2.4)}/>
        ${pockets.replace(/<ellipse cx="(\d+)" cy="139"[^>]*>/g, "").replace(/rx="18" ry="5"/g, 'rx="19" ry="7"')}
        ${plank(146, 28, "#f3c955")}${plank(172, 27, "#c69434")}${plank(197, 27, "#c69434")}
        <path d="M46 153H222" ${line("#ffe49a", 4)}/>
        <path d="M60 164H132M176 165H236M52 184H98M140 188H214M70 210H156M190 213H244" ${line("#70501b", 2.4)}/>
        ${shade("M254 148H288V222H254Z", 0.16, "#70501b")}
        ${many([14, 272], (x) => `<rect x="${x}" y="138" width="24" height="94" rx="8" fill="#c69434" ${ink()}/><path d="M${x + 7} 147V220" ${line("#ffe49a", 3)}/><path d="M${x + 16} 160V182M${x + 15} 196V216" ${line("#70501b", 1.6)}/>`)}
        ${tuft(56, 236, 1.3)}${tuft(262, 238, 1.2)}${tuft(158, 238, 1)}${bloom(78, 234, ...PINK, 3.6)}${bloom(236, 236, ...LILAC, 3.6)}
      </svg>`;
    };
    D.packet = (item, glyph = "") => `<svg class="delivery-packet-art" viewBox="0 0 120 126" aria-hidden="true" focusable="false">
      <ellipse cx="60" cy="121" rx="44" ry="4.5" fill="#2f5c46" opacity=".2"/>
      <path d="M14 14L22 8L30 14L38 8L46 14L54 8L62 14L70 8L78 14L86 8L94 14L102 8L107 14V108Q107 117 98 117H22Q13 117 13 108Z" fill="#fffaf0" ${ink()}/>
      <path d="M15 15L22 10L30 16L38 10L46 16L54 10L62 16L70 10L78 16L86 10L94 16L102 10L105 15V32Q60 40 15 32Z" fill="#7fce54"/>
      <path d="M15 32Q60 40 105 32" ${line(INK, 2.4)}/>
      ${shade("M97 35Q101 34 105 33V108Q105 115 98 115H89Q97 78 97 35Z", 1, "#e5dcc8")}
      ${bloom(60, 26, ...PINK, 4)}${leaf(50, 28, -70, 0.8, "#b7e779")}${leaf(70, 28, 70, 0.8, "#b7e779")}${light("M21 22V100", 3, 0.9)}
      <g transform="translate(58 77) scale(.84)">${glyph}</g>
    </svg>`;
  }

  // Water garden: brass pipes instead of grey ones; stones stay stone.
  const W = ns.WaterPlayArt;
  if (W?.scene) {
    const old = W.scene, BRASS = { "#a89478": "#c69434", "#c9bda4": "#f3c955" };
    W.scene = () => {
      const svg = old(), a = svg.indexOf('<rect x="43" y="58"'), b = svg.lastIndexOf('<g fill="#c9bda4"');
      if (a < 0 || b < a) return svg;
      return svg.slice(0, a) + svg.slice(a, b).replace(/#a89478|#c9bda4/g, (c) => BRASS[c]) + svg.slice(b);
    };
  }
})(window.MiftahGame || (window.MiftahGame = {}));
