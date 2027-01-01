# qandeel.app

Qandeel (قنديل): from Alif to Ayah. Served by GitHub Pages at https://qandeel.app.

| Path | What |
|---|---|
| `/` (`index.html`, `img/`) | Company landing page |
| `/garden/` | Letter Garden, the children's Arabic letters game |
| `/dev/ART.md` | The game's art rules. Start with section 0, "Inked storybook" |
| `/dev/garden-tests/` | Tests added or changed since the game moved here |

## Working on Letter Garden

Edit `garden/` directly. Until 2026-12-31 it was generated from
`miftah` (branch `codex/letter-garden-next-major`, last at v429); that sync is
retired because it would overwrite the storybook work.

When a page, script or style changes, raise its `?v=` stamp in
`garden/index.html` and `VERSION` in `garden/sw.js`, and add new files to the
`SHELL` list there, so installed copies update.

Tests need a checkout of the old branch, which still holds most of them:

```bash
scripts/test-garden.sh ../miftah
```

### Releasing the garden

- Give every changed file a new `?v=` in `garden/index.html`, and change `VERSION` in `garden/sw.js`. A phone never asks again for a `?v=` file it already has.
- Files without a `?v=` can stay old on a phone for up to four hours.
- The check before the game starts in `garden/index.html` rescues phones coming from v262 or older. Keep it while such phones may still visit.
