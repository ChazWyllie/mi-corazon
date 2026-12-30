# Mi Corazón

A personal gift site: monthly love letters, photo memories, an interactive
heart garden and a closing page. Spanish-first, built for an iPhone screen.

Built with React and Vite. Deployed to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `main`.

## Run it locally

Needs Node 22 (see `.nvmrc`).

```bash
npm install
npm run dev
```

Open the address it prints. Add `?dev` to the URL on the garden page to get
the tweaks panel (palette, heart count, fireflies, language).

## El paseo (3D garden, in progress)

A walkable night garden lives at `#paseo` (for example
`http://localhost:5173/#paseo`). It is not linked from the site yet. Tap the
path to walk, tap a lantern or photo to walk to it and open it, drag to look
around, pinch to zoom. `?dev#paseo` adds a frame rate and draw call readout.

Stops along the path come from the same data as the classic site, in date
order (`src/garden/timeline.js`): letters by `dateISO`, sealed letters by
`date`, photos by `dateISO`. Photos without a date are spread evenly between
the dated stops until they get one. The code is in `src/garden/` and only
downloads when `#paseo` is opened.

The two characters come from `src/garden/variants/`: one file per look.
Eight are realistic (`her-real-*`, `him-real-*`): rigged models in
`src/garden/people/` with motion-capture walk and idle clips, made from the
MIT-licensed Microsoft Rocketbox avatars (notice in
`src/garden/people/LICENSE.md`). The two in use, `her-real-photo` and
`him-real-photo`, have faces fitted to the photos in `photos/`
(`tools/people/README.md`). The other 42 are low-poly, built in code.
`CHOSEN` in `variants/index.js` sets which two the garden shows; if a
realistic model fails to download, the garden falls back to `FALLBACK`. To try others, add
`?her=<id>&him=<id>` to the garden URL, for example
`?her=her-xmas-sweater&him=him-xmas-sweater#paseo`. Only the two in use are
downloaded. `npm run dev` and `/lookbook.html` show any look up close; see
`src/garden/variants/README.md`.

## Add a letter

Edit `src/data/letters.js` and add an entry to `LETTERS`:

```js
{
  id: 'jun-2026',              // unique
  date: 'June 4, 2026',        // shown on the card
  dateISO: '2026-06-04',       // places it on the garden path
  monthLabel: 'Junio',         // big title on the card
  title: 'Medio año más',
  salutation: 'Mi amor,',      // optional
  body: ['First paragraph.', 'Second paragraph.'],
  spanish: ['Optional Spanish version, one string per paragraph.'],
},
```

When a month in `UPCOMING` gets its real letter, remove it from `UPCOMING`.

## Add a photo memory

1. Put the original photo in `photos/` (JPEG, PNG or HEIC).
2. Add an entry to `MEMORIES` in `src/data/memories.js` with `photo` set to
   the file name, for example `photo: 'beach.jpeg'`. Add `dateISO:
   '2026-07-12'` to put it at the right spot on the garden path (this also
   shows "hace X días" under it in recuerdos).

The build makes a compressed WebP copy of every photo automatically
(`scripts/optimize-photos.mjs`), so originals can be full size.

## Check before pushing

```bash
npm run build
```

This first runs `npm run check` (`scripts/validate.mjs`), which catches
missing fields, bad dates, duplicate ids and photo names that don't exist.
If it fails, the deploy fails too and the live site stays as it was.

## Layout

| Path | What it is |
|---|---|
| `index.html` | Page shell (meta tags, root element) |
| `src/main.jsx` | Entry point |
| `src/Root.jsx` | Chooses classic or the 3D garden from the URL |
| `src/classic/` | The scenes: welcome, cartas, recuerdos, jardín, siempre |
| `src/garden/` | The 3D walkable garden (`#paseo`) |
| `src/data/` | Letters, memories, photo URL helper |
| `src/styles.css` | Global styles and animations |
| `photos/` | Original photos |
| `scripts/` | Photo compression and data checks |

## Privacy

The page carries a `noindex` tag so search engines skip it. The repository
itself is public on GitHub, so anyone who finds it can read the letters there.
