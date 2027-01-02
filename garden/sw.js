"use strict";

// Letter Garden service worker: offline app shell + data.
// - Shell (HTML/CSS/JS/fonts): stale-while-revalidate, kept under the full ?v=
//   address, so a page only ever runs the files it was published with.
// - data/*.json: network-first so rebuilt data lands promptly; cache fallback offline.
// - Remote recitation audio: deliberately NOT intercepted — see AUDIO_HOSTS below.
const VERSION = "qandeel-garden-miftah-v473-letter-garden-parents-hear";
const SHELL_CACHE = `shell-${VERSION}`;
const DATA_CACHE = `data-${VERSION}`;

const SHELL = [
  "./",
  "index.html",
  "favicon.svg",
  "src/core/Haptics.js",
  "src/core/RecitationAudio.js",
  "src/core/SoundSystem.js",
  "src/data/animals.js",
  "src/data/letters.js",
  "src/letters/BalloonPlayArt.js",
  "src/letters/BookGames.js",
  "src/letters/BookPlayArt.js",
  "src/letters/CostumeHouse.js",
  "src/letters/DecoratingGarden.js",
  "src/letters/DeliveryPlayArt.js",
  "src/letters/DetailKit.js",
  "src/letters/EarsGames.js",
  "src/letters/EarsPlayArt.js",
  "src/letters/FeedPicnic.js",
  "src/letters/FormPlayArt.js",
  "src/letters/FriendBook.js",
  "src/letters/FriendBookArt.js",
  "src/letters/FriendFind.js",
  "src/letters/FriendPlayArt.js",
  "src/letters/GardenAdventure.js",
  "src/letters/GardenAdventurePlayArt.js",
  "src/letters/GardenBrain.js",
  "src/letters/GardenHabitat.js",
  "src/letters/GardenLearning.js",
  "src/letters/GardenPractice.js",
  "src/letters/GardenTogether.js",
  "src/letters/HuntPlayArt.js",
  "src/letters/JigsawPicture.js",
  "src/letters/LetterBalloons.js",
  "src/letters/LetterDelivery.js",
  "src/letters/GardenAnimals.js",
  "src/letters/LetterFriends.js",
  "src/letters/ThingToLetter.js",
  "src/letters/PictureQuestion.js",
  "src/letters/ThingMatch.js",
  "src/letters/LetterHunt.js",
  "src/letters/LetterStudio.js",
  "src/letters/LetterStudioArt.js",
  "src/letters/LetterVoiceClips.js",
  "src/letters/LettersActionCue.js",
  "src/letters/LettersActivityArt.js",
  "src/letters/LettersAnalytics.js",
  "src/letters/LettersAnimalArt.js",
  "src/letters/LettersArt.js",
  "src/letters/LettersBoot.js",
  "src/letters/LettersDecorations.js",
  "src/letters/FirstShow.js",
  "src/letters/StoryStars.js",
  "src/letters/LettersGame.js",
  "src/letters/LettersGardenArt.js",
  "src/letters/LettersJourney.js",
  "src/letters/LettersLearning.js",
  "src/letters/LettersMapArt.js",
  "src/letters/LettersPetRig.js",
  "src/letters/LettersRoomArt.js",
  "src/letters/LettersSound.js",
  "src/letters/LettersState.js",
  "src/letters/LettersStrength.js",
  "src/letters/LettersStrokes.js",
  "src/letters/LettersVoice.js",
  "src/letters/LettersWorlds.js",
  "src/letters/LivingBookArt.js",
  "src/letters/LivingBooks.js",
  "src/letters/LookGames.js",
  "src/letters/LookPlayArt.js",
  "src/letters/MiniGames.js",
  "src/letters/PictureWords.js",
  "src/letters/PracticeFinish.js",
  "src/letters/PracticeFinishArt.js",
  "src/letters/PracticeLearning.js",
  "src/letters/PuzzleGames.js",
  "src/letters/PuzzlePlayArt.js",
  "src/letters/SandPlayArt.js",
  "src/letters/SandTable.js",
  "src/letters/ShadowGames.js",
  "src/letters/SoundLab.js",
  "src/letters/SoundLabArt.js",
  "src/letters/StickerScenes.js",
  "src/letters/StoryGarden.js",
  "src/letters/TogetherPlayArt.js",
  "src/letters/ToyBoxGames.js",
  "src/letters/ToyStudioArt.js",
  "src/letters/VillageArt.js",
  "src/letters/StoryKit.js",
  "src/letters/VillageBuildings.js",
  "src/letters/VillagePlaces.js",
  "src/letters/StreetWalk.js",
  "src/letters/StreetLanterns.js",
  "src/letters/StreetEid.js",
  "src/letters/StickerBook.js",
  "src/letters/VillageStreet.js",
  "src/letters/GamePlaces.js",
  "src/letters/MapLand.js",
  "src/letters/MapHills.js",
  "src/letters/GameScenes.js",
  "src/letters/VowelGames.js",
  "src/letters/WaterGarden.js",
  "src/letters/WaterPlayArt.js",
  "src/letters/WateringCan.js",
  "src/letters/WatersideArt.js",
  "src/letters/WordGames.js",
  "src/letters/WordTree.js",
  "src/letters/WordWardrobeArt.js",
  "src/letters/WorkshopGames.js",
  "src/letters/WorkshopShadowArt.js",
  "src/systems/ProgressionSystem.js",
  "styles/letters-action-cues.css",
  "styles/letters-activities.css",
  "styles/letters-adventure.css",
  "styles/letters-animals.css",
  "styles/letters-art-pass.css",
  "styles/letters-attention.css",
  "styles/letters-balloon-play.css",
  "styles/letters-book-play.css",
  "styles/letters-composition.css",
  "styles/letters-craft.css",
  "styles/letters-delivery.css",
  "styles/letters-drawing.css",
  "styles/letters-ears-play.css",
  "styles/letters-form-play.css",
  "styles/letters-friend-book.css",
  "styles/letters-friend-play.css",
  "styles/letters-friends.css",
  "styles/letters-hunt-play.css",
  "styles/letters-journey.css",
  "styles/letters-storybook.css", "styles/letters-storybook-motion.css", "styles/letters-thing.css", "styles/letters-picture-question.css", "styles/letters-thing-match.css", "styles/letters-devices.css",
  "styles/letters-landscape.css",
  "styles/letters-learning.css",
  "styles/letters-living-book.css",
  "styles/letters-look-play.css",
  "styles/letters-map-world.css",
  "styles/letters-materials.css",
  "styles/letters-minigame-feel.css",
  "styles/letters-minigame-scenes.css",
  "styles/letters-motion.css",
  "styles/letters-picnic.css",
  "styles/letters-pond.css",
  "styles/letters-potting.css",
  "styles/letters-practice-finish.css",
  "styles/letters-puzzle-play.css",
  "styles/letters-rooms.css",
  "styles/letters-sand-play.css",
  "styles/letters-sound-lab.css",
  "styles/letters-sticker-cleanup.css",
  "styles/letters-studio-play.css",
  "styles/letters-together-play.css",
  "styles/letters-places.css",
  "styles/letters-toy-scenes.css",
  "styles/letters-toy-studio.css",
  "styles/letters-toybox.css",
  "styles/letters-water-play.css",
  "styles/letters-water.css",
  "styles/letters-watering-can.css",
  "styles/letters-waterside.css",
  "styles/letters-word-wardrobe.css",
  "styles/letters-workshop-shadow.css",
  "styles/letters.css",
  "vendor/fonts/amiri-quran-400-arabic.woff2",
  "vendor/fonts/amiri-quran-400-latin.woff2",
  "vendor/fonts/fonts.css"
];

const DATA = [
  "data/surah-1.json",
  "data/surah-105.json",
  "data/surah-106.json",
  "data/surah-107.json",
  "data/surah-108.json",
  "data/surah-109.json",
  "data/surah-110.json",
  "data/surah-111.json",
  "data/surah-112.json",
  "data/surah-113.json",
  "data/surah-114.json"
];

const AUDIO_HOSTS = new Set(["audio.qurancdn.com", "verses.quran.com"]);

// The host's cache keeps files for up to four hours under the same address, so
// asking for a bare "LettersGame.js" just after a release can return the old
// one. The page itself is always fresh: take each file's ?v= address from it.
// Those are also the addresses the page has just loaded, so a first visit does
// not download the garden twice (2026-12-31).
async function fillShell() {
  const cache = await caches.open(SHELL_CACHE);
  const page = await fetch("index.html", { cache: "no-cache" });
  if (!page.ok) throw new Error("no page to install");
  const html = await page.clone().text();
  const versioned = new Map([...html.matchAll(/(?:src|href)="([^"?]+)(\?v=[^"]+)"/g)].map(([, file, v]) => [file, file + v]));
  await Promise.all([cache.put("./", page.clone()), cache.put("index.html", page)]);
  await cache.addAll(SHELL.filter((file) => file !== "./" && file !== "index.html").map((file) => versioned.get(file) || file));
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    Promise.all([
      fillShell(),
      caches.open(DATA_CACHE).then((cache) => cache.addAll(DATA)),
    ])
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  const keep = new Set([SHELL_CACHE, DATA_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => !keep.has(n)).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Recitation audio: hands-off. Caching it here previously broke playback —
  // <audio> loads these cross-origin with no `crossOrigin` attribute, so the
  // request is no-cors/opaque, and the element issues byte-Range requests
  // (WebKit/Safari far more aggressively than Chromium). The Cache Storage
  // API throws on any attempt to store a 206 Partial Content response — even
  // an opaque one wrapping a 206 underneath — and that unawaited throw broke
  // recitation in production. Recitation is "a gift, never a blocker"
  // (see RecitationAudio.js) — it isn't worth re-fighting this for offline
  // replay of a few clips. Let the browser fetch it exactly as it always did.
  if (AUDIO_HOSTS.has(url.hostname)) return;

  if (url.origin !== location.origin) return;

  // Surah/manifest data: network-first so fresh builds win, cache offline.
  // Only the .json files: src/data/letters.js is part of the shell. Taken for
  // data, it was missing from this cache after a first visit or an update, and
  // the garden did not open offline (2027-01-01).
  if (url.pathname.endsWith(".json")) {
    event.respondWith(
      caches.open(DATA_CACHE).then(async (cache) => {
        try {
          const res = await fetch(req);
          // A device with no room left still gets its data.
          if (res.ok) await cache.put(url.origin + url.pathname, res.clone()).catch(() => {});
          return res;
        } catch {
          const hit = await cache.match(req, { ignoreSearch: true });
          if (hit) return hit;
          throw new Error("offline and uncached: " + url.pathname);
        }
      })
    );
    return;
  }

  // App shell: stale-while-revalidate. Page visits (?surah=...) share one entry;
  // files keep their ?v=, so a new page never picks up an older file. Offline,
  // any copy of the file is better than none.
  const key = req.mode === "navigate" ? url.origin + url.pathname : url.origin + url.pathname + url.search;
  event.respondWith(
    caches.open(SHELL_CACHE).then(async (cache) => {
      const hit = await cache.match(key);
      // A ?v= file never changes, so there is nothing to ask the network again.
      if (hit && url.searchParams.has("v")) return hit;
      // The page is always checked with the server: the browser may still hold an
      // older one, and saving that would undo an update.
      const refresh = (req.mode === "navigate" ? fetch(req.url, { cache: "no-cache" }) : fetch(req))
        .then((res) => {
          if (res.ok) cache.put(key, res.clone());
          return res;
        })
        .catch(async (error) => {
          const kept = hit || await cache.match(key, { ignoreSearch: true });
          if (kept) return kept;
          throw error;
        });
      return hit || refresh;
    })
  );
});
