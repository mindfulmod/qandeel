// How a child walks the pet along the village street (2027-01-01).
// VillageStreet.js draws the street and moves the pet; a way of walking only
// decides what a touch means. To try another one, add it here and name it in
// `ns.StreetWalk.use`. Each gets the same street:
//   street.walkTo(x, then)   walk to a place on the street
//   street.goTo(spot)        walk to a building, the gate or a treasure, and go in
//                            (a building that only peeps in is visited first)
//   street.stop()            stand still
//   street.next(dir)         the next place that way, or null
//   street.ring(x)           show that the touch was felt
//   street.petX, street.still
// A touch is { id, x, screenX, spot, t }: x on the street, spot if it met one.
(function (ns) {
  // Tap where to go. A tap is the touch small children do best, and it
  // answers when the finger lands, not when it lifts. Holding or dragging
  // leads the pet; a flick sends it one place on, for a child used to swiping.
  const tap = (street) => {
    let held = null;
    return {
      // The newest finger is the one that counts, so a hand that rests on the
      // glass can't hold the pet.
      down(touch) {
        held = { ...touch, fromX: touch.screenX, fromT: touch.t, now: touch };
        if (touch.spot) { held.spot = touch.spot; street.goTo(touch.spot); return; }
        street.ring(touch.x);
        street.walkTo(touch.x);
      },
      move(touch) {
        if (!held || held.id !== touch.id) return;
        held.now = touch;
        if (Math.abs(touch.screenX - held.fromX) > 20) held.moved = true;
      },
      // Called on every frame: while a finger leads, the pet keeps coming,
      // also when the street moves under a finger that holds still.
      frame(now) {
        if (!held || now - held.fromT < 240 || (held.spot && !held.moved) || street.still) return false;
        held.led = true;
        street.walkTo(street.xAt(held.now.screenX), null, true);
        return true;
      },
      up(touch) {
        if (!held || held.id !== touch.id) return;
        const h = held; held = null;
        if (h.led) { street.stop(); return; }
        if (h.moved && touch.t - h.fromT < 320) { const n = street.next(h.now.screenX < h.fromX ? 1 : -1); if (n) street.walkTo(n.door); }
      },
      cancel() { held = null; },
    };
  };
  ns.StreetWalk = { ways: { tap }, use: "tap" };
})(window.MiftahGame || (window.MiftahGame = {}));
