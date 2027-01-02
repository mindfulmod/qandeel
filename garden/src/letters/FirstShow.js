// First show (2026-12-31): every game shows its move once, with the same hand,
// before it asks a child for anything. Games with a cue of their own keep it;
// this table covers the rest. Each entry only points at the live pieces on
// screen. It never presses them, and what it shows counts as help given.
(function (ns) {
  const all = (stage, selector) => [...stage.querySelectorAll(selector)];
  const labelled = (stage, selector, text) => text ? all(stage, selector).find(b => (b.getAttribute("aria-label") || "").includes(text)) : null;
  const tap = source => ({ type: "tap", source });
  const drag = (source, destination, destinationY = .5) => ({ type: "drag", source, destination, destinationY });

  const SHOWS = {
    // Chapter games: the move itself, no answer to give away.
    blend: (g, s) => drag(all(s, ".blend-part")[0], all(s, ".blend-part")[1]),
    fuse: (g, s) => drag(all(s, ".blend-part")[0], all(s, ".blend-part")[1]),
    chain: (g, s) => drag(all(s, ".chain-third")[0], s.querySelector(".chain-base")),
    unfuse: (g, s) => tap(s.querySelector(".unfuse-open")),
    parade: (g, s) => tap(s.querySelector(".parade-spot")),
    // Practice games.
    EchoParade: (g, s) => tap(labelled(s, ".pz-tile", g.seq?.[g.at || 0])),
    LetterShadows: (g, s) => drag(labelled(s, ".pz-tile", g.left?.[0]), s.querySelector(".sh-shadow")),
    BuildLetter: (g, s) => drag(all(s, ".ws-piece").find(b => g.want?.() === g.choices?.[b.dataset.i]?.key), s.querySelector(".ws-frame")),
    FillGap: (g, s) => drag(labelled(s, ".pz-tile", g.card?.char), s.querySelector(".ws-hole")),
    TwinCrown: (g, s) => tap(all(s, ".wd-card").find(b => g.choiceRecords?.[b.dataset.i]?.id === g.target?.id)),
    ListenFind: (g, s) => tap(all(s, ".wd-card").find(b => g.choiceRecords?.[b.dataset.i]?.id === g.target?.id)),
    HatShop: (g, s) => drag(all(s, ".vh-choice")[g.offered?.indexOf(g.mode === "hat" ? g.mark : g.char)], s.querySelector(".vh-stage")),
    BathTime: (g, s) => drag(s.querySelector(".tb-sponge"), s.querySelector(".tb-tub-wrap")),
    SpotChange: (g, s) => tap(g.phase === "look" ? s.querySelector(".lk-eye") : null),
    FamilyBuses: (g, s) => drag(s.querySelector(".lk-rider"), labelled(s, ".lk-bus", g.want)),
    BeatDrum: (g, s) => tap(s.querySelector(".ea-drum-btn")),
    SameStart: (g, s) => tap(labelled(s, ".ea-choice", g.match?.en)),
    OddSound: (g, s) => tap(labelled(s, ".ea-choice", g.odd?.en)),
    Disguise: (g, s) => tap(all(s, ".ch-choice-tray .ch-piece").find(b => g.choices?.[b.dataset.k]?.base === g.q?.letter)),
    ShapeTrain: (g, s) => drag(labelled(s, ".ch-costume", g.forms?.[0]), labelled(s, ".ch-car", g.forms?.[0])),
    LetterDelivery: (g, s) => drag(labelled(s, ".delivery-packet", g.target?.display), s.querySelector(".delivery-destination")),
    LanternHunt: (g, s) => tap(all(s, ".sh-thing")[g.hidden?.findIndex(h => h.c === g.target)]),
    FriendFind: (g, s) => tap(all(s, ".ff-card")[g.offered?.findIndex(o => o.id === g.target?.id)]),
    LetterBalloons: (g, s) => tap(s.querySelector(".balloon")),
    FriendPairs: (g, s) => { const l = s.querySelector(".tb-pair-letter"); return l ? drag(l, s.querySelector(`.tb-pair-home[data-home="${l.dataset.letter}"]`)) : tap(s.querySelector(".tb-card:not(.is-up)")); },
    FriendJigsaw: (g, s) => drag(s.querySelector(`.tb-piece[data-i="${g.pieces?.findIndex(p => p.r === g.todo?.[0])}"]`), s.querySelector(".tb-slot.is-next")),
    SoundLab: (g, s) => ({ type: "pair", source: s.querySelector(".lab-tile.is-mark:not(:disabled)"), destination: all(s, ".lab-tile:not(.is-mark):not(:disabled)")[0] }),
    LetterStudio: (g, s) => tap(s.querySelector(".studio-easel")),
    ColourFriend: (g, s) => ({ type: "pair", source: s.querySelector(".tb-crayon"), destination: s.querySelector(".ts-easel") }),
    DotGarden: (g, s) => drag(s.querySelector(".dp-piece:not([disabled])"), s.querySelector(".dp-hole.is-next")),
    LetterHunt: (g, s) => tap(all(s, ".hunt-spot").find(b => g.letters?.[b.dataset.spot]?.id === g.target?.id)),
    CostumeRail: (g, s) => drag(all(s, ".ch-costume")[g.options?.indexOf(g.q?.form)], s.querySelector(".ch-gap")),
    LeafHome: (g, s) => drag(s.querySelector(".wt-falling"), all(s, ".wt-home")[g.homes?.indexOf(g.home)]),
    GardenTogether: (g, s) => {
      const [a, b] = all(s, ".together-card").filter((card, i) => g.cards?.[i]?.pair === g.cards?.[0]?.pair);
      return { type: "pair", source: a, destination: b };
    },
  };

  const seen = el => !!el?.isConnected && !el.disabled && el.getClientRects?.().length > 0;

  function resolve(kind, game, stage) {
    try {
      const show = SHOWS[kind]?.(game, stage);
      if (!show || !seen(show.source)) return null;
      return show.type === "tap" || seen(show.destination) ? show : null;
    } catch { return null; }
  }

  // `teach` mounts the shared hand; `control` is the small hand button that
  // shows it again. The first visit starts by itself once the pieces can be
  // pressed, and stands down as soon as the child touches anything.
  function start({ kind, game, stage, teach, control, automatic, alive = () => true, onShow }) {
    if (!SHOWS[kind] || !stage || typeof setTimeout !== "function") return null;
    let timer = null, tries = 0;
    const show = () => {
      const now = alive() && resolve(kind, game, stage);
      return now ? !!teach({ ...now, automatic: false, onShow })?.show?.() : false;
    };
    const wait = () => {
      timer = setTimeout(() => { if (alive() && !show() && ++tries < 24) wait(); }, tries ? 400 : 1200);
      timer?.unref?.();
    };
    const stop = () => clearTimeout(timer);
    if (control) { control.hidden = false; control.addEventListener("click", () => { stop(); show(); }); }
    if (automatic) { wait(); stage.addEventListener?.("pointerdown", stop, { once: true, capture: true }); }
    return { show, stop };
  }

  // The move used to be shown once, two seconds long: a child who looked away,
  // or didn't dare, was then only pointed at the loudspeaker (2027-01-01). Until
  // the child has made the move, a pause brings it back, twice at most. An
  // answer, right or wrong, ends it: from then on the question is the child's.
  // `show` plays the same hand, so whatever it shows still counts as help given.
  // A toy that asks nothing has no answer to wait for: there the first thing
  // pressed ends it, so nobody is told how to play while they are playing.
  const FREE = new Set(["SoundLab", "LetterStudio", "ColourFriend", "BathTime", "LetterBalloons", "FriendPairs", "FriendJigsaw", "DotGarden", "GardenTogether", "BeatDrum", "SpotChange"]);
  function repeats({ kind, stage, show, times = 2 }) {
    let left = times;
    if (FREE.has(kind)) stage?.addEventListener?.("click", (e) => { if (e.target?.closest?.("button, canvas, [role=button]")) left = 0; });
    return { again: () => left > 0 && !!show() && (left -= 1, true), waiting: () => left > 0, done: () => { left = 0; } };
  }

  ns.FirstShow = { repeats, SHOWS, has: kind => !!SHOWS[kind], resolve, start };
})(window.MiftahGame || (window.MiftahGame = {}));
