// Where every game lives (2027-01-02). AM picked "a building per kind of play":
// the toy chest was unpacked along the street, so a child who can't read finds a
// game by what it is for, in two taps, and a game is never in two places.
//
// To add a game, put its name in one place below and a name in LABELS. When it
// opens is decided in LettersGame.toyKinds(); the building's drawing is in
// VillagePlaces.js. Two games in brackets are near twins: they share one picture
// and take turns.
//
// A place with nothing to do in it yet isn't on the street. When it opens, the
// village shows it once. A child who played before the move sees the old toy
// chest give each building its toys, once.
(function (ns) {
  const Game = ns.LettersGame, V = ns.VillageArt;
  if (!Game || !V) return;
  const PLACES = [
    { id: "friends", label: "The bench: play with the letter friends", toys: ["meadow", "Feed", "BathTime", "LetterBalloons", ["FriendFind", "FriendShapes"], "FriendPairs", "GardenTogether"] },
    { id: "listen", label: "The birdhouse: listening games", toys: ["LetterFishing", "BeatDrum", ["SameStart", "OddSound"], "EchoParade", ["ThingMatch", "SoundSort"]] },
    { id: "draw", label: "The paint pot: drawing and making", toys: [["GardenPaths", "SandTable"], ["DotGarden", "DotsLast", "BuildLetter"], "ColourFriend", "LetterStudio"] },
    { id: "pet", label: "Your pet's house: clothes, stickers and treasures", toys: [] },
    { id: "daily", label: "The sun: today's practice", toys: ["today", "checkup", "Burst"] },
    { id: "puzzle", label: "The puzzle house: looking and thinking", toys: ["SpotChange", "SameLetter", "DotNests", "FamilyBuses", "LetterShadows", "LetterTrain", "FriendJigsaw"] },
    { id: "books", label: "The house of books", toys: ["shelf", "FriendBook", "LivingBooks", "PeekFlaps", "HoopoeTrip", "BusyMarket", "FillGap"] },
    { id: "words", label: "The letter blocks: building words", toys: ["Disguise", "CostumeRail", "ShapeTrain", "Workshop", "HatShop", "SoundLab", "ListenFind", "WordGap", "TwinCrown", "tree"] },
    { id: "garden", label: "The garden: water, deliver, find and decorate", toys: ["decorate", "WaterGarden", "LetterDelivery", ["LetterHunt", "LanternHunt"], "adventure"] },
  ];
  const LABELS = {
    BeatDrum: "Beat drum: tap a beat for each part of the word",
    SameStart: "Same start: which picture begins with the same sound?",
    OddSound: "Odd sound out: which picture begins differently?",
    Feed: "Feed a friend",
    DotGarden: "Dot Garden: place the dots",
    GardenPaths: "Garden Paths: draw letters",
    WaterGarden: "Thirsty flowers: water the letter you hear",
    LetterDelivery: "Letter Delivery: familiar letters",
    Workshop: "Word Workshop: build familiar sounds",
    Burst: "Optional timed letter challenge",
    LetterHunt: "Letter Hunt: find the letter in the picture",
    SoundLab: "Sound Lab: join a letter and a mark",
    LetterStudio: "Letter Studio: make a picture",
    GardenTogether: "Garden Together: play with a brother or sister",
    LetterBalloons: "Letter Balloons: pop and hear the letters",
    FriendFind: "Find my friend",
    FriendBook: "The Letter Friends book",
    SandTable: "The Sand Table: write in the sand",
    HatShop: "The hat shop: dress a friend in its vowel",
    ListenFind: "Listen and find the Quran word",
    WordGap: "Fill the gap in a Quran word",
    TwinCrown: "Twin crown: is the letter said twice?",
    FriendPairs: "Friend pairs: match each friend to its letter",
    DotNests: "Dot nests: count the dots",
    FriendJigsaw: "Friend jigsaw",
    BathTime: "Bath time: scrub the muddy friend",
    LetterFishing: "Letter fishing: catch the letter you hear",
    ColourFriend: "Colour a friend",
    SpotChange: "Spot the change",
    FamilyBuses: "Family buses: same shape, different dots",
    EchoParade: "Echo parade: hear the friends, tap them in order",
    DotsLast: "Dots last: which letter is it?",
    LetterTrain: "Letter train: pop the balloons in alphabet order",
    SameLetter: "Same letter: find the one that tumbled",
    LanternHunt: "Lantern hunt: find the letters in the dark",
    LetterShadows: "Letter shadows: whose shadow is it?",
    BuildLetter: "Build the letter: a body and its dots",
    FillGap: "Fill the gap: which letter starts the word?",
    PeekFlaps: "Peekaboo flaps",
    SoundSort: "Sort the pictures",
    ThingMatch: "Match the things to their letters",
    FriendShapes: "Friend shapes",
    HoopoeTrip: "The hoopoe's trip",
    BusyMarket: "Busy market",
    LivingBooks: "Living books: picture books that read with you",
    Disguise: "Friend in disguise: find the friend inside the word",
    CostumeRail: "Costume rail: which shape fits the gap?",
    ShapeTrain: "Shape train: start, middle and end shapes",
    meadow: "The friends' garden",
    today: "Today’s letter practice",
    checkup: "Letter check-up",
    shelf: "Quran words and surahs",
    tree: "The word tree",
    decorate: "Decorate your garden",
    adventure: "Garden adventures"
  };
  const SEEN = "quran-trainer:letters:places", TURNS = "quran-trainer:letters:twin-turns", TRIED = "quran-trainer:letters:tried";
  const PER = 6; // as many pictures as a phone shows without scrolling
  const list = (v) => (Array.isArray(v) ? v : []);
  const scene = (body, box) => `<svg viewBox="${box}" aria-hidden="true">${body}</svg>`;

  // Everything that is not a game: when it is there, its picture, where it goes.
  const PAGES = {
    meadow: { on: () => true, go: (g) => g.renderFriendsGarden(), art: (g) => scene(V.friendsBed((g.homeFriends?.() || []).slice(-3), (c) => ns.LetterFriends.art(c, { size: 70 })), "-118 -96 236 196") },
    today: { on: (g) => !!g.worlds.dailySession(g.progress.done), go: (g) => g.startDaily(), art: (g) => scene(V.daily(g.stampedToday()), "-112 -106 224 212") },
    checkup: { on: (g) => !!g.worlds.dailySession(g.progress.done), go: (g) => g.startCheckup(), art: () => scene(V.flowerBed(), "-62 -50 124 100") },
    shelf: { on: (g) => g.shelfWords().length > 0, go: (g) => g.renderWordShelf(), art: () => ns.CollectionArt.words },
    tree: { on: (g) => !!ns.WordTree && g.ayahGardenOpen() && g.treeFamilies().length > 1, go: (g) => g.renderWordTree(), art: () => ns.CollectionArt.tree },
    decorate: { on: () => true, go: (g) => g.renderDecoratingGarden(), art: () => scene(V.yard(), "-82 -62 164 124") },
    adventure: { on: (g) => !!(ns.GardenAdventure ? new ns.GardenAdventure(g).status() : g.todaysWalk?.()), go: (g) => g.renderWalk(), art: (g) => scene(ns.GardenAdventureArt?.visitor(g.grownProject() || "butterfly") || V.stones(0, 3), "-50 -50 100 100") },
  };
  // Doors that lead to a page of their own before the game.
  const DOORS = {
    Burst: (g) => g.startDaily(true), Workshop: (g) => g.renderWorkshop(), GardenTogether: (g) => g.startTogether(),
    FriendBook: (g) => g.renderLetterBook(), LivingBooks: (g) => g.renderBookShelf(),
  };
  // These draw on words and letters as the lessons hold them, the rest on the
  // letters the pet knows.
  const KNOWN = new Set(["EchoParade", "DotsLast", "LetterTrain", "SameLetter", "LanternHunt", "LetterShadows", "BuildLetter", "FillGap", "FriendFind", "PeekFlaps", "SoundSort", "FriendShapes", "HoopoeTrip", "BusyMarket"]);

  // The pictures a place shows this child: [[a game, or twins that take turns]]
  const toysIn = (game, place, kinds = game.toyKinds()) => place.toys.map((t) => [].concat(t).filter((k) => (PAGES[k] ? PAGES[k].on(game) : kinds.has(k)))).filter((t) => t.length);
  const find = (id) => PLACES.find((p) => p.id === id);
  function open(game) {
    const kinds = game.toyKinds();
    return PLACES.filter((p) => p.id === "pet" || toysIn(game, p, kinds).length).map((p) => ({ id: p.id, label: p.label,
      art: p.id === "friends" ? V.bench(game.homeFriends?.() || [], (c) => ns.LetterFriends.art(c, { size: 70 })) : p.id === "daily" ? V.daily(game.stampedToday()) : V[p.id]() }));
  }
  // No width or height of its own: Safari would keep that size and leave the
  // picture tiny on its card.
  const picture = (game, kind) => String(PAGES[kind] ? PAGES[kind].art(game) : kind === "LetterDelivery" ? ns.LetterDelivery.icon(120) : ns.LettersGardenArt.practicePicture(kind, { petArt: kind === "Feed" ? game.petSVG(100) : "" })).replace(/^\s*<svg[^>]*>/, (tag) => tag.replace(/ (?:width|height)="[^"]*"/g, ""));
  // Even pages, so the last one is never a single lonely picture.
  function pagesOf(toys) {
    if (toys.length <= PER) return [toys];
    const size = Math.min(PER, 2 * Math.ceil(toys.length / Math.ceil(toys.length / PER) / 2)), out = [];
    for (let i = 0; i < toys.length; i += size) out.push(toys.slice(i, i + size));
    return out;
  }
  // Twins: the one after the one played last.
  const turnOf = (game, twins) => { const last = (game.loadJSON(TURNS, {}) || {})[twins[0]]; return twins[(twins.indexOf(last) + 1) % twins.length]; };

  Object.assign(Game.prototype, {
    grownProject() { const all = ns.GardenAdventureState?.normalize(this.loadJSON("quran-trainer:letters:garden-adventure", null)).projects; return all && Object.keys(all).find((id) => all[id].complete); },
    // Out of a game or a page: back into the place it was opened from.
    leavePlace() {
      const place = find(this.place);
      if (place?.id === "pet") return this.renderPet();
      return place && toysIn(this, place).length > 1 ? this.renderPlace(place.id) : this.renderVillage();
    },
    renderPlace(id) {
      const place = find(id);
      if (!place) return this.renderVillage();
      this.place = id; this.session = null;
      if (id === "pet") return this.renderPet();
      const toys = toysIn(this, place);
      if (!toys.length) return this.renderVillage();
      if (toys.length === 1) return this.openToy(toys[0]);
      const pages = pagesOf(toys), at = Math.min((this.placePages ||= {})[id] || 0, pages.length - 1);
      const tried = list(this.loadJSON(TRIED, [])), untried = (k) => !PAGES[k] && !["Workshop", "GardenTogether", "Burst"].includes(k) && !tried.includes(k) && !tried.includes(k.replace(/s$/, ""));
      // At most three twinkle at a time, so it invites rather than shouts.
      const fresh = new Set(toys.map((t) => turnOf(this, t)).filter(untried).slice(0, 3));
      const tile = (t) => `<button type="button" data-kind="${t[0]}" class="${t.length > 1 ? "gp-twins" : ""}" aria-label="${LABELS[t[0]]}">${picture(this, t[0])}${fresh.has(turnOf(this, t)) ? '<span class="pg-new" aria-hidden="true"></span>' : ""}</button>`;
      const arrow = (dir) => `<button type="button" class="stb-turn gp-turn${at + dir < 0 || at + dir >= pages.length ? " is-off" : ""}" data-turn="${dir}"${at + dir < 0 || at + dir >= pages.length ? " disabled" : ""} aria-label="${dir > 0 ? "More games" : "Games before"}"><svg viewBox="-14 -14 28 28" aria-hidden="true"><path ${dir < 0 ? 'transform="scale(-1 1)"' : ""} d="M-10 0H9M2-8L10 0L2 8" fill="none" stroke="#4a3620" stroke-width="4.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
      const el = this.screen("lg-meet lg-place", `${this.topBar()}<div class="practice-garden-hub gp-room" data-place="${id}"><svg class="gp-sign" viewBox="-130 -124 260 222" aria-hidden="true">${open(this).find((p) => p.id === id).art}</svg><div class="practice-garden-choices">${pages[at].map(tile).join("")}</div>${pages.length > 1 ? `<div class="gp-turns">${arrow(-1)}<span class="gp-dots" aria-hidden="true">${pages.map((_, i) => `<i class="${i === at ? "is-on" : ""}"></i>`).join("")}</span>${arrow(1)}</div>` : ""}</div>`);
      this.wireTopBar(el);
      ns.LettersArt.fitGlyphs?.(el);
      el.querySelectorAll("[data-kind]").forEach((b) => { b.onclick = () => { if (!el.isConnected) return; this.sound.play("page"); this.openToy(toys.find((t) => t[0] === b.dataset.kind), el); }; });
      el.querySelectorAll("[data-turn]").forEach((b) => { b.onclick = () => { if (!el.isConnected) return; this.sound.play("page"); this.placePages[id] = at + Number(b.dataset.turn); this.renderPlace(id); }; });
      return el;
    },
    openToy(twins, el = null) {
      const kind = turnOf(this, twins), id = this.place;
      if (twins.length > 1) this.saveJSON(TURNS, { ...(this.loadJSON(TURNS, {}) || {}), [twins[0]]: kind });
      if (PAGES[kind]) return PAGES[kind].go(this);
      const world = this.worlds.worlds.find((w) => w.id === "pack-boat"), familiar = this.petKnowledge().map((l) => ({ id: l.char, display: l.char, speak: l.arName, objective: "letter-name" }));
      this.session = { world, items: KNOWN.has(kind) ? this.knownItems() : familiar.length ? familiar : world.items() };
      if (DOORS[kind]) return DOORS[kind](this);
      const back = () => (find(id) ? (this.place = id, this.leavePlace()) : this.renderVillage());
      return this.startPractice(kind, el ? this.practiceReturn(el, twins[0], back) : back);
    },
  });

  // ---------- once: a building that is new to this child ----------
  async function show(game, el, fresh, moved) {
    const s = el.street, stage = el.querySelector(".vg-stage");
    if (!s?.street.look || game.prefersReducedMotion()) return;
    const spots = s.spots.filter((p) => fresh.includes(p.id));
    let over = false; const live = () => !over && el.isConnected, rest = (ms) => new Promise((ok) => setTimeout(ok, ms));
    // Any touch ends it and is then an ordinary touch: nobody has to wait.
    const stop = () => { if (over) return; over = true; chest?.remove(); el.querySelectorAll(".gp-gift").forEach((n) => n.remove()); spots.forEach((p) => p.g.classList.remove("is-coming")); s.street.look(null); };
    let chest = null;
    stage.addEventListener("pointerdown", stop, { capture: true, once: true });
    if (!moved) spots.forEach((p) => p.g.classList.add("is-coming"));
    await rest(700); if (!live()) return stop();
    if (moved) { chest = document.createElement("div"); chest.className = "gp-chest"; chest.innerHTML = scene(V.toyChest(true), "-84 -74 168 150"); stage.append(chest); game.sound.play("pop"); await rest(900); }
    for (const p of spots) {
      if (!live()) return stop();
      await s.street.look(p.x, moved ? 620 : 900); if (!live()) return stop();
      const inner = p.g.querySelector(".vg-spot-in"), toy = toysIn(game, find(p.id)).flat().find((k) => !PAGES[k]);
      if (moved && toy) {
        const gift = document.createElement("div"), a = chest.getBoundingClientRect(), b = inner.getBoundingClientRect();
        gift.className = "gp-gift"; gift.innerHTML = picture(game, toy); stage.append(gift);
        const g = gift.getBoundingClientRect(), from = `translate(${a.x + a.width / 2 - g.x - g.width / 2}px,${a.y - g.y}px) scale(.3)`, to = `translate(${b.x + b.width / 2 - g.x - g.width / 2}px,${b.y + b.height * 0.55 - g.y - g.height / 2}px)`;
        game.sound.play("whoosh");
        await gift.animate([{ transform: from }, { transform: `${to} translateY(-90px) scale(1)`, offset: 0.6 }, { transform: `${to} scale(.35)`, opacity: 0.5 }], { duration: 720, easing: "cubic-bezier(.4,.1,.3,1)" }).finished.catch(() => {});
        gift.remove(); if (!live()) return stop();
      }
      p.g.classList.remove("is-coming"); game.sound.play("pop");
      inner.animate([{ transform: moved ? "none" : "translateY(40px) scale(.2)" }, { transform: "translateY(-9px) scale(1.07)", offset: 0.6 }, { transform: "none" }], { duration: moved ? 320 : 620, easing: "cubic-bezier(.3,1.4,.5,1)" });
      await rest(moved ? 260 : 900);
    }
    stop();
  }
  const render = Game.prototype.renderVillage;
  Game.prototype.renderVillage = function (...args) {
    const el = render.apply(this, args), now = open(this).map((p) => p.id), seen = this.loadJSON(SEEN, null);
    const fresh = now.filter((id) => !list(seen).includes(id)), moved = !seen && this.toyKinds().size > 0;
    if (!fresh.length || !el?.isConnected) return el;
    this.saveJSON(SEEN, [...new Set([...list(seen), ...now])]);
    if (seen || moved) { el.showing = show(this, el, moved ? fresh.filter((id) => id !== "pet") : fresh, moved).catch((e) => console.error("Letter Garden: the new buildings", e)); }
    return el;
  };

  ns.GamePlaces = { PLACES, LABELS, PAGES, open, toysIn, pagesOf, find };
})(window.MiftahGame || (window.MiftahGame = {}));
