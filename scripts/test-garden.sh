#!/usr/bin/env bash
# Runs the Letter Garden tests against garden/.
# Most tests, and the review records they read, still live in the miftah repo on
# branch codex/letter-garden-next-major. This copies that checkout to a scratch
# folder, lays garden/ and dev/garden-tests/ over it, and runs everything there.
#   scripts/test-garden.sh <miftah-checkout> [test files...]
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; src="$(cd "$1" && pwd)"; shift
work="$(mktemp -d)"; trap 'rm -rf "$work"' EXIT
(cd "$src" && tar cf - --exclude=.git .) | tar xf - -C "$work"
# garden/sw.js lists only garden/ files; the tests check miftah's fuller list.
(cd "$here/garden" && tar cf - --exclude=./index.html --exclude=./sw.js .) | tar xf - -C "$work"
cp "$here/garden/index.html" "$work/letters.html"
cp "$here/dev/ART.md" "$work/ART.md"
cp "$here/garden/sw.js" "$work/garden-sw.js"
# The auto-player one old test asks for was never saved in miftah; this is ours.
mkdir -p "$work/.qa" && cp "$here/dev/autoplay.cjs" "$work/.qa/autoplay.js"
cp "$here"/dev/garden-tests/*.cjs "$work/src/letters/tests/"
sed -i.bak -e 's#"src/letters/LettersGame.js"#"src/letters/FirstShow.js", "src/letters/StoryStars.js", "src/letters/StoryKit.js", "src/letters/VillageBuildings.js", "src/letters/VillagePlaces.js", "src/letters/StreetWalk.js", "src/letters/StreetLanterns.js", "src/letters/StreetEid.js", "src/letters/StickerBook.js", "src/letters/VillageStreet.js", "src/letters/GamePlaces.js", "src/letters/MapLand.js", "src/letters/MapHills.js", "src/letters/GameScenes.js", "src/letters/GardenAnimals.js", "src/letters/ThingToLetter.js", "src/letters/PictureQuestion.js", "src/letters/ThingMatch.js", "src/letters/WateringCan.js", &#' -e 's#"styles/letters-landscape.css"#"styles/letters-storybook.css", "styles/letters-storybook-motion.css", "styles/letters-thing.css", "styles/letters-places.css", "styles/letters-picture-question.css", "styles/letters-thing-match.css", "styles/letters-watering-can.css", "styles/letters-devices.css", &#' "$work/sw.js"
cd "$work"
if [ $# -gt 0 ]; then node --test --test-concurrency=4 "$@"; else node --test --test-concurrency=4 src/letters/tests/*.test.cjs; fi
