// Anonymous usage signals for the Letter Garden (Plausible, added 2026-10-03).
//
// What leaves the device, and nothing else:
//   • the page view and time on the page that Plausible counts itself, with the
//     kind of device and browser, the rough area and the site that led here
//     (no cookies, no personal data);
//   • "Visit"     once per load, with coarse buckets for days played and strong letters;
//   • "Activity"  when a mini-game opens, with the game's id;
//   • "Item Strong" the first time an item's mastery crosses 0.7, with the item
//     (a letter, a voweled syllable or a decodable word) and its kind;
//   • "Graduated" when the Bismillah graduation is reached.
// No names, no profiles, no free text, no answers. It starts off, and only a
// grown-up's yes on the grown-up page turns it on (AM, 2027-01-01). Before that
// question existed the counts were on for everyone, so no earlier silence is a
// yes. Switching off also sets Plausible's own plausible_ignore flag.
// Off means off: the script is not even fetched, and one already running can
// send nothing more (its last "time on page" note ignores that flag).
(function (ns) {
  const ON_KEY = "quran-trainer:analytics-on";
  const OFF_KEY = "quran-trainer:analytics-off"; // still written, so an older version obeys a no
  const STRONG_KEY = "quran-trainer:letters:analytics-strong";
  const STRONG_AT = 0.7;

  const HOST = "https://plausible.io/";
  let loaded = false;
  // A full or closed storage cannot keep the answer or the list of letters
  // already counted. This visit still obeys both (2027-01-01).
  let off = null;
  const counted = new Set();

  function store() {
    try { return window.localStorage; } catch { return null; }
  }

  const LettersAnalytics = {
    enabled() {
      if (off !== null) return !off;
      const s = store();
      try { return !!s && s.getItem(ON_KEY) === "1" && s.getItem(OFF_KEY) !== "1"; } catch { return false; }
    },

    load() {
      if (loaded || !this.enabled() || !window.document?.head) return;
      loaded = true;
      const send = window.fetch;
      if (send) window.fetch = (url, ...rest) => (String(url?.url || url).startsWith(HOST) && !this.enabled()
        ? Promise.resolve(new Response(null, { status: 204 })) : send.call(window, url, ...rest));
      const script = window.document.createElement("script");
      script.defer = true;
      script.dataset.domain = "qandeel.app";
      script.src = `${HOST}js/script.js`;
      window.document.head.appendChild(script);
    },

    setEnabled(on) {
      const s = store();
      if (s) try {
        if (on) { s.removeItem(OFF_KEY); s.removeItem("plausible_ignore"); s.setItem(ON_KEY, "1"); }
        else { s.removeItem(ON_KEY); s.setItem(OFF_KEY, "1"); s.setItem("plausible_ignore", "true"); }
      } catch {}
      off = null;
      if (this.enabled() !== !!on) off = !on;
      if (on) this.load();
    },

    track(name, props) {
      if (!this.enabled() || typeof window.plausible !== "function") return;
      try { window.plausible(name, props ? { props } : undefined); } catch {}
    },

    bucket(n, edges) {
      for (const [max, label] of edges) if (n <= max) return label;
      return edges[edges.length - 1][1];
    },

    visit({ days = 0, strong = 0 } = {}) {
      this.track("Visit", {
        days: this.bucket(days, [[1, "1"], [3, "2-3"], [7, "4-7"], [14, "8-14"], [30, "15-30"], [Infinity, "31+"]]),
        strong: this.bucket(strong, [[0, "0"], [4, "1-4"], [9, "5-9"], [18, "10-18"], [27, "19-27"], [Infinity, "28"]]),
      });
    },

    activity(id) {
      if (typeof id === "string" && id) this.track("Activity", { game: id });
    },

    // Called after a strength record. Sends each letter once per device.
    letterStrength(id, mastery) {
      if (!id || !(mastery >= STRONG_AT)) return;
      const s = store();
      let sent = [];
      try { sent = JSON.parse((s && s.getItem(STRONG_KEY)) || "[]"); } catch {}
      if (!Array.isArray(sent) || sent.includes(id) || counted.has(id)) return;
      counted.add(id);
      sent.push(id);
      try { s && s.setItem(STRONG_KEY, JSON.stringify(sent)); } catch {}
      const kind = [...id].length === 1 ? "letter" : / /.test(id) || [...id].length > 3 ? "word" : "syllable";
      this.track("Item Strong", { item: id, kind });
    },

    graduated() {
      this.track("Graduated");
    },
  };

  ns.LettersAnalytics = LettersAnalytics;
  LettersAnalytics.load();
})(window.MiftahGame || (window.MiftahGame = {}));
