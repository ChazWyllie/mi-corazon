# Character looks

Each file here is one look for one of the two characters. The garden shows
the ids in `CHOSEN` (`index.js`); add `?her=<id>&him=<id>` to the URL to try
others. The id is the file name without `.js` and must start with `her-` or
`him-`.

## Contract

```js
import { THREE, put, sphere, cyl, lathe, build, makeRng } from '../kit.js';

export default {
  who: 'her',            // or 'him'; must match the file name prefix
  label: 'Short description of the look',
  dims: {
    height: 1.61,        // top of the hair, meters
    shoulder: [x, y],    // arm pivots at (±x, y)
    hip: [x, y],         // leg pivots at (±x, y); for 'slide', feet at (±x, y)
    handDrop: 0.585,     // shoulder pivot to the middle of the hand
    armRest: 0.05,       // radians the arms hang out from the body
    legs: 'swing',       // 'swing': legs rotate at the hip while walking
                         // 'slide': feet slide forward and back (long skirts)
  },
  build() {
    // Return each part as build([[color, finish, geometry], ...]).
    return { body, armL, armR, legL, legR };
  },
};
```

- The figure stands with its feet on y = 0 and faces +z. Its own left
  hand is on +x.
- `body` never moves relative to the figure. `armL` and `armR` are drawn
  in a group placed at the shoulder pivot (`armL` at -x, `armR` at +x), so
  their geometry hangs down from (0, 0, 0) along -y. `legL` and `legR` are
  drawn in a group at the hip pivot, hanging down from (0, 0, 0) to the
  floor at y = -hip[1] (for `'slide'`, hip[1] is 0 and the feet sit there).
- When the two stand together, each inner arm swings toward the other to
  hold hands, so a hand must sit near (0, -handDrop, 0) in the arm group.
- `put(geo, { p, r, s })` scales, then rotates (X, Y, Z), then moves a
  primitive. `sphere`, `cyl` (open-ended), and `lathe` (profile of
  [radius, y] points from bottom to top, phi 0 at the front) are shortcuts.
- Finishes (`kit.js` FINISH): skin, hair (double sided), hairCurl (faceted),
  dress, satin, cloth, knit (faceted), denim, leather, dark, gold, silver.
  A finish can also be an object like `{ roughness: 0.5, glow: 0.2 }`.
- Budget per figure: at most 24 draw calls, 14 materials, 12k triangles.
  `build()` makes one draw call per material per part.

## Realistic looks

A realistic look points at a rigged glTF model instead of building one:

```js
export default {
  who: 'her',
  label: 'Short description of the look',
  model: new URL('../people/her-real-copper.glb', import.meta.url).href,
  height: 1.61,          // optional: scale the model to this height, meters
};
```

- The model must hold a `Bip01` skeleton (bone names as in Rocketbox, for
  example `Bip01 L UpperArm`), two clips named `walk` (in place) and `idle`,
  and extras `walkSpeed` (meters per second the walk covers) and `height` on
  the node named `Avatar`. Materials named `*opacity*` are drawn as cut-out
  hair and lashes.
- `src/garden/people.js` loads it, blends walk and idle by speed, matches
  the stride to the real speed, and bends the inner arm (two-bone reach) so
  the hands meet when the pair stands together.
- When either look is realistic, the pair walks at a real pace (1.6 m/s),
  stands a little closer, and a warm light follows them.
- The models in `../people/` were made outside this repo with Blender from
  Rocketbox avatars: heads swapped, hair grown or tinted, clothes recolored,
  clips retargeted. About 1.3 to 1.9 MB each; only the two in use download.

## Checking a look

`npm run dev`, then open `/lookbook.html?solo=her&her=<id>` for one figure
(views `&v=front|three|side|back|face`) or `/lookbook.html?her=<id>&him=<id>`
for the pair holding hands (`&v=pair|game`).
