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
    EchoParade: (g, s) => tap(labelled(s, ".pz-tile", g.seq?.[g.placed?.length || 0])),
    LetterShadows: (g, s) => drag(labelled(s, ".pz-tile", g.left?.[0]), s.querySelector(".sh-shadow")),
    BuildLetter: (g, s) => drag(all(s, ".ws-piece").find(b => g.want?.() === g.choices?.[b.dataset.i]?.key), s.querySelector(".ws-frame")),
    FillGap: (g, s) => drag(labelled(s, ".pz-tile", g.card?.char), s.querySelector(".ws-hole")),
    TwinCrown: (g, s) => tap(all(s, ".wd-card").find(b => g.choiceRecords?.[b.dataset.i]?.id === g.target?.id)),
    ListenFind: (g, s) => tap(labelled(s, ".wd-card", g.target?.id)),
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
    FriendPairs: (g, s) => tap(s.querySelector(".tb-pair-mode")),
    FriendJigsaw: (g, s) => tap(s.querySelector(".jp-mode")),
    SoundLab: (g, s) => ({ type: "pair", source: s.querySelector(".lab-tile.is-mark:not(:disabled)"), destination: all(s, ".lab-tile:not(.is-mark):not(:disabled)")[0] }),
    LetterStudio: (g, s) => tap(s.querySelector(".studio-easel")),
    ColourFriend: (g, s) => ({ type: "pair", source: s.querySelector(".tb-crayon"), destination: s.querySelector(".ts-easel") }),
    DotGarden: (g, s) => tap(s.querySelector(".dot-pattern-choice")),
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

  ns.FirstShow = { SHOWS, has: kind => !!SHOWS[kind], resolve, start };
})(window.MiftahGame || (window.MiftahGame = {}));
