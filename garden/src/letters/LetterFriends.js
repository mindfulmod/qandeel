// Letter Friends (v26, 2026-10-02): every letter has a friend whose Arabic
// name starts with it, and whose body IS the letter. The duck بَطَّة floats on
// the bowl of ب; the cat قِطَّة wears the two dots of ق as ears. This is the
// embedded picture mnemonic from the reading research (Ehri; Letterland): a
// letter drawn as a familiar thing is learned faster and remembered longer
// than the same letter beside an unrelated picture.
//
// Arabic names are taught as names. A child who doesn't speak Arabic doesn't
// need to know بَطَّة means duck — Batta is simply who she is, and her name
// starts with ب. The friend has the face; the letter never does.
//
// The body is drawn FROM the handwriting model (LettersStrokes), so the letter
// a child traces and the friend they love are the same shape. Three looks:
//   full  — the dressed friend
//   soft  — the friend fading (the Brain has seen the letter is known)
//   plain — just the letter, in ink
// The scaffold is meant to fade: once a child knows the letter, the picture
// steps back until the bare letter is enough.
(function (ns) {
  const INK = "#4a3620";
  const ink = (w) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line = (d, color, w) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // Eyes carry a class so friends can blink (v38, Living Friends).
  const eye = (x, y, r = 1.8) => `<g class="lf-eye"><circle cx="${x}" cy="${y}" r="${(r + 0.5).toFixed(1)}" fill="${INK}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.4).toFixed(1)}" r="${(r * 0.42).toFixed(1)}" fill="#fffdf7"/></g>`;
  const cheek = (x, y, r = 2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffa798"/>`;
  // The one face every friend wears (2026-12-31): two bright eyes, a small
  // smile and warm cheeks. Things (a key, a book, a lemon) are friends too.
  const face = (x, y, { gap = 4, r = 1.6, blush = "#ffa798" } = {}) => `${blush ? `<circle cx="${x - gap - 2.4}" cy="${y + 3.4}" r="1.8" fill="${blush}"/><circle cx="${x + gap + 2.4}" cy="${y + 3.4}" r="1.8" fill="${blush}"/>` : ""}${eye(x - gap, y, r)}${eye(x + gap, y, r)}${line(`M${x - 2.2} ${y + 3.4}Q${x} ${y + 5.6} ${x + 2.2} ${y + 3.4}`, INK, 1.6)}`;
  const legs = (pts) => pts.map(([x, y, x2, y2]) => line(`M${x} ${y}L${x2} ${y2}`, INK, 3)).join("");

  // word: the friend's Arabic name, fully vowelled. en: grown-up gloss only.
  // call: the friend's sound (LettersSound cue). fill/dot: body and dot paint.
  // The animals' coats (colour, head, tail, feet) live with their whole drawings.
  const coat = (char) => ns.GardenAnimals?.letter?.(char) || { fill: "#e5dcc8" };
  const FRIENDS = {
    "ا": { id: "rabbit", word: "أَرْنَب", en: "rabbit", call: "friend-rabbit", ...coat("ا") },
    "ب": { id: "duck", word: "بَطَّة", en: "duck", call: "friend-duck", ...coat("ب") },
    "ت": { id: "crocodile", word: "تِمْسَاح", en: "crocodile", call: "friend-crocodile", ...coat("ت") },
    "ث": { id: "fox", word: "ثَعْلَب", en: "fox", call: "friend-fox", ...coat("ث") },
    "ج": { id: "camel", word: "جَمَل", en: "camel", call: "friend-camel", ...coat("ج") },
    "ح": { id: "horse", word: "حِصَان", en: "horse", call: "friend-horse", ...coat("ح") },
    "خ": { id: "sheep", word: "خَرُوف", en: "sheep", call: "friend-sheep", ...coat("خ") },
    "د": { id: "bear", word: "دُبّ", en: "bear", call: "friend-bear", ...coat("د") },
    "ذ": { id: "corn", word: "ذُرَة", en: "corn", call: "pop", fill: "#7fce54", dot: "#f3c955",
      back: `<g transform="rotate(-30 46 44)"><ellipse cx="40" cy="45" rx="13" ry="21" fill="#f3c955" ${ink(3)}/>${line("M31 34H49M36 27V34M44 27V34M29 56H51M35 56V62", "#c69434", 1.6)}</g>${eye(31.4, 44, 1.6)}${eye(38.6, 40.6, 1.6)}${cheek(30.4, 48.6, 1.7)}${line("M34.4 47.4q2.4.8 3.4-1.4", INK, 1.6)}`,
      front: `<path d="M64 62Q80 56 86 40Q74 46 62 56Z" fill="#4e9677" ${ink(2.4)}/>` },
    "ر": { id: "pomegranate", word: "رُمَّان", en: "pomegranate", call: "rustle", fill: "#4e9677",
      front: `<circle cx="60" cy="26" r="13" fill="#ee806f" ${ink(3)}/><path d="M55 14l2-5 3 4 3-4 2 5Z" fill="#c25a49" ${ink(2.4)}/>${line("M51 22q2-5 6-6", "#ffa798", 2.4)}${face(60, 27, { blush: "#c25a49" })}<path d="M50 72Q44 62 54 58Q56 66 50 72Z" fill="#7fce54" ${ink(2.4)}/>` },
    "ز": { id: "giraffe", word: "زَرَافَة", en: "giraffe", call: "friend-giraffe", ...coat("ز") },
    "س": { id: "fish", word: "سَمَكَة", en: "fish", call: "friend-fish", ...coat("س") },
    "ش": { id: "sun", word: "شَمْس", en: "sun", call: "glow", fill: "#7fce54", dot: "#fffdf7",
      // The sun's eyes are two of ش's dots; the third twinkles on its brow.
      back: `${line("M76 4V-1M98 28h5M54 28h-5M92 12l4-4M60 12l-4-4M94 44l4 3M58 44l-4 3", "#c69434", 3)}<circle cx="76" cy="28" r="18" fill="#f3c955" ${ink(3)}/><circle cx="64" cy="37" r="3" fill="#ffa798"/><circle cx="88" cy="37" r="3" fill="#ffa798"/>`,
      front: `${eye(68, 33, 2)}${eye(84, 33, 2)}<path d="M76 16l1.4 2.6 2.6 1.4-2.6 1.4-1.4 2.6-1.4-2.6-2.6-1.4 2.6-1.4Z" fill="#f3c955"/>${line("M71 40Q76 44 81 40", INK, 2.4)}` },
    "ص": { id: "shell", word: "صَدَفَة", en: "seashell", call: "ripple", fill: "#ee806f",
      back: `<path d="M2 88Q50 76 98 88Q94 97 50 97Q6 97 2 88Z" fill="#e5dcc8"/><path d="M56 60Q54 20 80 22Q106 26 102 60Z" fill="#ffa798" ${ink(3)}/>${line("M62 30L64 24M74 26V20M86 26L88 20M97 34L101 30", "#c25a49", 2.4)}`,
      front: `${eye(73, 29.4, 1.5)}${eye(84, 29.4, 1.5)}<circle cx="68.6" cy="32" r="1.7" fill="#ee806f"/><circle cx="88.4" cy="32" r="1.7" fill="#ee806f"/>${line("M76.4 31.6q2 1.6 4 0", INK, 1.6)}` },
    "ض": { id: "frog", word: "ضِفْدَع", en: "frog", call: "friend-frog", ...coat("ض") },
    "ط": { id: "peacock", word: "طَاوُوس", en: "peacock", call: "friend-peacock", ...coat("ط") },
    "ظ": { id: "envelope", word: "ظَرْف", en: "envelope", call: "page", fill: "#ee806f", dot: "#c25a49",
      back: `<path d="M22 30H86V70H22Z" fill="#fffaf0" ${ink(3)}/>${line("M22 30L54 52L86 30", INK, 2.4)}`,
      front: `${eye(56, 61.4, 1.5)}${eye(66, 61.4, 1.5)}${line("M59.4 63q1.6 1.4 3.2 0", INK, 1.6)}` },
    "ع": { id: "grapes", word: "عِنَب", en: "grapes", call: "pop", fill: "#4e9677",
      back: [[47, 62], [73, 63], [46, 73], [74, 74], [60, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5.2" fill="#b49fcf" ${ink(1.6)}/><circle cx="${x - 1.6}" cy="${y - 1.6}" r="1.4" fill="#e6d6f0"/>`).join("") + `<circle cx="60" cy="71" r="10" fill="#b49fcf" ${ink(2.4)}/>`,
      front: `${face(60, 69, { gap: 3.6 })}<path d="M70 26Q84 14 92 26Q84 36 70 30Z" fill="#7fce54" ${ink(2.4)}/>` },
    "غ": { id: "gazelle", word: "غَزَال", en: "gazelle", call: "friend-gazelle", ...coat("غ") },
    "ف": { id: "elephant", word: "فِيل", en: "elephant", call: "friend-elephant", ...coat("ف") },
    "ق": { id: "cat", word: "قِطَّة", en: "cat", call: "friend-cat", ...coat("ق") },
    "ك": { id: "book", word: "كِتَاب", en: "book", call: "page", fill: "#3a8fc4",
      back: `<path d="M24 22H80V64H24Z" fill="#fffaf0" ${ink(3)}/>${line("M62 32H74M62 40H74M62 48H74M28 54H42M28 28H42", "#c9bda4", 2.4)}`,
      front: `${line("M56 34Q46 38 54 42Q46 46 54 50", "#ee806f", 4)}${face(34, 38, { gap: 3.6, r: 1.4 })}` },
    "ل": { id: "lemon", word: "لَيْمُون", en: "lemon", call: "drip", fill: "#4e9677",
      back: `<path d="M26 66Q24 63 28 62Q32 54 42 54Q52 54 56 62Q60 63 58 66Q60 69 56 70Q52 78 42 78Q32 78 28 70Q24 69 26 66Z" fill="#f3c955" ${ink(3)}/>${line("M33 60q4-3 9-3", "#fffdf7", 3)}`,
      front: `<path d="M64 18Q76 8 86 16Q76 24 64 20Z" fill="#7fce54" ${ink(2.4)}/>${face(42, 64.6, { gap: 4.6 })}` },
    // Meem's friend is the key — مِفْتَاح, the word this whole app is named for.
    "م": { id: "key", word: "مِفْتَاح", en: "key", call: "clink", fill: "#f3c955",
      front: `<ellipse cx="57" cy="43.4" rx="8.6" ry="8" fill="#f3c955"/>${face(57, 42, { gap: 3.4, r: 1.4 })}<path d="M43 71h-9v5h9Z" fill="#f3c955" ${ink(2.4)}/><path d="M43 79h-9v5h9Z" fill="#f3c955" ${ink(2.4)}/>` },
    "ن": { id: "bee", word: "نَحْلَة", en: "bee", call: "friend-bee", ...coat("ن") },
    "ه": { id: "hoopoe", word: "هُدْهُد", en: "hoopoe", call: "friend-hoopoe", ...coat("ه") },
    "و": { id: "rose", word: "وَرْدَة", en: "rose", call: "chime", fill: "#ee806f",
      back: `<g transform="translate(51 57) scale(1.16)"><path d="M-20-14Q-22-25-11-25Q-6-32 2-28Q12-32 15-23Q24-19 19-8Q18 5 1 6Q-17 6-20-14Z" fill="#ee806f" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M15-22Q22-18 18-8Q16 4 1 4.500Q-10 4-15-3Q12 2 15-22Z" fill="#c25a49"/>${line("M-15-18Q-14-21-11-21", "#ffa798", 3)}</g>`,
      front: `${line("M58 57Q64 66 52 76Q40 84 26 80", "#4e9677", 8)}<path d="M45 74Q32 60 24 68Q31 80 45 74Z" fill="#7fce54" ${ink(2.4)}/><path d="M57 72Q62 58 75 62Q73 76 57 72Z" fill="#7fce54" ${ink(2.4)}/><circle cx="51" cy="48" r="8.4" fill="#ffa798"/>${face(51, 46, { gap: 3.4, r: 1.5, blush: "#c25a49" })}` },
    "ي": { id: "dove", word: "يَمَامَة", en: "dove", call: "friend-dove", ...coat("ي") },
  };

  const CHARS = Object.keys(FRIENDS);

  function art(char, { size = 120, mode = "full", label = false } = {}) {
    const f = FRIENDS[char];
    const strokes = ns.LettersStrokes?.LETTERS?.[char];
    if (!f || !strokes) return "";
    const paths = strokes.filter((s) => typeof s === "string");
    const dots = strokes.filter((s) => s && s.dot).map((s) => s.dot);
    const body = paths.map((d) => `<path class="lf-ink" d="${d}" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" data-ribbon/>`).join("")
      + paths.map((d) => `<path class="lf-fill" d="${d}" fill="none" stroke="${f.fill}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" data-ribbon/>`).join("")
      + paths.map((d) => `<path class="lf-lit" d="${d}" transform="translate(-1 -1.3)" fill="none" stroke="#fffdf7" stroke-opacity=".3" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join("")
      + dots.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.4" fill="${INK}"/><circle class="lf-fill-dot" cx="${x}" cy="${y}" r="3.6" fill="${f.dot || f.fill}"/>`).join("");
    // One letter shape (2026-12-31): the bare letter is the Quran's own script,
    // the same as on the meeting sign. The thick body is only ever a friend.
    const shift = ns.LettersArt?.inkShift?.(char, 74) || { dx: 0, dy: 24 };
    const type = `<text class="lf-type" data-fit-box="50,50,88,84,78" x="${(50 + shift.dx).toFixed(1)}" y="${(50 + shift.dy).toFixed(1)}" text-anchor="middle" font-family="'Amiri Quran', serif" font-size="74" fill="${INK}" direction="rtl">${char}</text>`;
    const cls = mode === "full" ? "" : ` is-${mode}`;
    return `<svg class="lf${cls}" data-friend="${char}" viewBox="-6 -6 112 112" width="${size}" height="${size}" ${label ? `role="img" aria-label="${f.en}"` : 'aria-hidden="true"'}><g class="lf-dress lf-back">${f.back || ""}</g><g class="lf-body">${body}</g><g class="lf-dress lf-front">${f.front || ""}</g>${type}</svg>`;
  }

  // How much of the friend a letter still needs, from the Brain's friend skill:
  // full while the association is new, soft as it takes hold, plain once the
  // bare letter is enough. Never a gate — any look can always be tapped.
  function look(knowledge) {
    if (!(knowledge > 0)) return "full";
    return knowledge >= 0.85 ? "plain" : knowledge >= 0.5 ? "soft" : "full";
  }

  // The friend as a speakable item: says the friend's name (taught as a name).
  const item = (char) => FRIENDS[char] ? { id: `friend:${char}`, display: FRIENDS[char].word, speak: FRIENDS[char].word, friendOf: char } : null;

  // Just the friend's dress in the handwriting box (0–100), for laying over a
  // letter the child has drawn — the Sand Table's friend rising from the sand.
  function dress(char) {
    const f = FRIENDS[char];
    return f ? `<g class="lf-dress lf-back">${f.back || ""}</g><g class="lf-dress lf-front">${f.front || ""}</g>` : "";
  }

  ns.LetterFriends = { FRIENDS, CHARS, art, look, item, dress, get: (char) => FRIENDS[char] || null };
})(window.MiftahGame || (window.MiftahGame = {}));
