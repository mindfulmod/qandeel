// Thing to letter (v456, 2027-01-02). AM picked it from four drawn ways of
// linking letters to real things. When a child meets a letter, the real thing
// comes first and says its name, turns into the letter friend (whose body is
// the letter), and the friend becomes the plain letter. A picture built into
// the letter's shape helps more than one beside it, and showing the plain
// letter as well helped most, so the story always ends on the plain letter.
//
// Animals come from GardenAnimals, other things from the sticker pictures, and
// the five below are drawn here, in the same box (-36..36).
(function (ns) {
  const I='#4a3620',k=(w=2.4)=>`stroke="${I}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`,l=(d,c,w=2.4)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,p=(d,f,e='')=>`<path d="${d}" fill="${f}" ${e}/>`;
  const OWN = {
    corn: `${p('M0-29Q13-25 12-2Q12 17 0 22Q-12 17-12-2Q-13-25 0-29Z','#f3c955',k())}${p('M5-26Q11-20 10.800-2Q10.800 15 1 20Q8 0 5-26Z','#c69434')}<g stroke="#c69434" stroke-width="1.600" fill="none"><path d="M-4-26V18M4-25V18M-11-15H11M-12-7H12M-12 1H12M-11 9H11"/></g>${l('M-7-15V-7','#ffe49a',3)}${p('M-1 28Q-25 24-24-7Q-9 1-1 28Z','#7fce54',k())}${p('M1 28Q25 24 24-7Q9 1 1 28Z','#4e9677',k())}${l('M-18 4Q-12 13-6 20','#b7e779',2.4)}${l('M0 26V31',I,4)}`,
    envelope: `<rect x="-29" y="-19" width="58" height="39" rx="4" fill="#fffaf0" ${k()}/>${p('M28 16V-15L8 3L-26 19H25Q28 19 28 16Z','#e5dcc8')}${l('M-27 18L-7 1M27 18L7 1','#a89478',2.4)}${p('M-28-17L-4 5Q0 8 4 5L28-17Q27-19 25-19H-25Q-27-19-28-17Z','#fffdf7',k())}<path d="M0 12Q-11 5-6-1Q-2-4 0 0Q2-4 6-1Q11 5 0 12Z" fill="#ee806f" ${k()}/>`,
    book: `${p('M-31-15Q-16-21 0-13Q16-21 31-15V20Q16 15 0 23Q-16 15-31 20Z','#3a8fc4',k())}${p('M-27-18Q-13-22 0-14V18Q-13 11-27 15Z','#fffaf0',k())}${p('M27-18Q13-22 0-14V18Q13 11 27 15Z','#fffaf0',k())}${p('M0-13Q5-16 9-17.500V13Q4 15 0 17Z','#e5dcc8')}${l('M-22-10Q-13-13-5-8M-22-2Q-13-5-5 0M-22 6Q-13 3-5 8M22-10Q17-12 13-11M22-2Q17-4 13-3M22 6Q17 4 13 5','#c9bda4',2.4)}`,
    lemon: `${p('M-29 7Q-27 1-22-1Q-16-15 0-15Q16-15 22-1Q28 1 29 7Q27 12 22 13Q15 26 0 26Q-16 26-22 13Q-27 12-29 7Z','#f3c955',k())}${p('M10-12Q18-9 21 0Q27 2 27.500 7Q26 11 21 12Q14 24.500 0 24.500Q-10 24.500-17 18Q14 18 10-12Z','#c69434',' opacity=".75"')}${l('M-16 1Q-12-8-3-9','#fffdf7',4)}<g fill="#c69434"><circle cx="-7" cy="6" r="1.200"/><circle cx="2" cy="1" r="1.200"/><circle cx="-1" cy="13" r="1.200"/><circle cx="-13" cy="11" r="1.200"/></g>${l('M1-15Q0-21 4-25',I,4)}${p('M3-20Q9-31 23-28Q19-16 3-20Z','#7fce54',k())}${l('M7-21L17-26','#4e9677',1.6)}`,
    rose: `${l('M0 2Q3 16-1 30',I,6.4)}${l('M0 2Q3 16-1 30','#4e9677',3)}${p('M1 20Q5 8 20 10Q17 23 1 22Z','#7fce54',k())}${p('M0 24Q-5 13-19 16Q-16 27 0 26Z','#7fce54',k())}${p('M-20-14Q-22-25-11-25Q-6-32 2-28Q12-32 15-23Q24-19 19-8Q18 5 1 6Q-17 6-20-14Z','#ee806f',k())}${p('M15-22Q22-18 18-8Q16 4 1 4.500Q-10 4-15-3Q12 2 15-22Z','#c25a49')}${l('M-19-13Q-8-6-3 5M17-15Q10-5-1-4M-10-23Q-13-9 2-8Q13-9 10-20Q2-25-3-19Q-4-13 3-13',I,1.8)}${l('M-15-18Q-14-21-11-21','#ffa798',3)}`,
  };
  // The frog's recording says another word (AM's voice check, 2027-01-01), so
  // the frog only croaks until it is recorded again. Then empty this list.
  const QUIET = ["ض"];

  const friend = (char) => ns.LetterFriends?.FRIENDS?.[char] || null;
  const name = (char) => QUIET.includes(char) ? null : ns.LetterFriends?.item?.(char) || null;
  function art(char, size = 120) {
    const id = friend(char)?.id;
    if (!id) return "";
    if (OWN[id]) return `<svg class="rt" viewBox="-36 -36 72 72" width="${size}" height="${size}" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${OWN[id]}</g></svg>`;
    if (ns.GardenAnimals?.has?.(id)) return ns.GardenAnimals.art(id, { size });
    const motif = ns.LettersArt?.stickerMotif?.(id, size) || "";
    return /<path|<circle|<ellipse/.test(motif) ? motif : "";
  }
  const has = (char) => !!art(char, 40);

  // The friend lies exactly where the sign writes the letter (see letterSign:
  // translate(33 36) scale(1.84)), so its body turns into the written strokes.
  const place = (svg, x, y, w) => svg.replace(/<svg /, `<svg x="${x}" y="${y}" `).replace(/width="[^"]*" height="[^"]*"/, `width="${w}" height="${w}"`);
  function picture(char) {
    const w = friend(char).id === "peacock" ? 160 : 186; // its tail fans out to the edges
    return `<svg class="tt-pic" viewBox="0 0 250 268" aria-hidden="true"><g class="tt-thing">${place(art(char), 125 - w / 2, 130 - w / 2, w)}</g><g class="tt-friend">${place(ns.LetterFriends.art(char, { size: 120 }), 21.96, 24.96, 206.08)}</g></svg>`;
  }

  // Plays the story over the letter's sign. A tap moves it along, so nobody
  // has to wait; with sound off or a clip that never ends, it moves by itself.
  function play({ host, char, sfx, say, quiet = false, still = false, then }) {
    const layer = document.createElement("button");
    layer.type = "button";
    layer.className = `tt-show${still ? " is-still" : ""}`;
    layer.dataset.step = "thing";
    layer.setAttribute("aria-label", friend(char).en);
    layer.innerHTML = (ns.LettersArt.letterSign?.({ label: "" }) || "") + picture(char);
    host.appendChild(layer);
    let timer = 0, over = false, spoken = false;
    const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(() => { if (layer.isConnected && !over) fn(); }, ms); };
    const toLetter = () => {
      over = true; clearTimeout(timer);
      layer.dataset.step = "letter";
      layer.disabled = true;
      then?.();
      setTimeout(() => layer.remove(), still ? 0 : 480);
    };
    const toFriend = () => {
      layer.dataset.step = "friend";
      sfx?.("seed");
      later(toLetter, 1500);
    };
    layer.addEventListener("click", () => { if (over || !layer.isConnected) return; if (layer.dataset.step === "thing") toFriend(); else toLetter(); });
    sfx?.(friend(char).call);
    const item = name(char);
    later(() => {
      if (!item || quiet) return later(toFriend, 1300);
      later(toFriend, 3200);
      say(item, () => { if (spoken || over || layer.dataset.step !== "thing") return; spoken = true; later(toFriend, 380); });
    }, 460);
    return layer;
  }

  ns.ThingToLetter = { OWN, QUIET, art, has, name, play };
})(window.MiftahGame || (window.MiftahGame = {}));
