# Solandra

Draw generative art in a browser canvas with TypeScript or JavaScript. Solandra provides shapes, paths, colours, drawing loops and seeded randomness. It has no runtime dependencies.

**[Try your first sketch](https://solandra.amimetic.co.uk/docs/quickstart)** · [Browse examples](https://solandra.amimetic.co.uk/main) · [Read the docs](https://solandra.amimetic.co.uk/docs/introduction)

## Draw your first sketch

Change the grid and seed in the [interactive guide](https://solandra.amimetic.co.uk/docs/quickstart). Save a PNG or choose **Download project** to keep editing. Unzip it, run `npm install` and `npm run dev` with Node.js 26, then open the URL printed by Vite.

<img src="https://raw.githubusercontent.com/jamesporter/solandra/main/public/images/first-sketch.png" width="320" alt="Eight rows of navy circles with coral, gold and turquoise semicircles facing different directions" />

Already have a browser project with a bundler? Install the [npm package](https://www.npmjs.com/package/solandra).

```sh
npm install solandra
```

You can also use `pnpm add solandra` or `yarn add solandra`.

Paste this into a TypeScript entry file such as `src/main.ts`. It creates the canvas, sets its pixel size and draws the picture above.

```ts
import { Arc, Circle, SCanvas } from "solandra"

export function draw(canvas: HTMLCanvasElement, seed: number, tiles: number) {
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("This sketch needs a 2D canvas")

  const s = new SCanvas(ctx, canvas, seed)
  s.background(40, 60, 94)
  s.forTiling({ n: tiles, margin: 0.06 }, (_, [w], at) => {
    const a = s.sample([0, 1, 2, 3]) * (Math.PI / 2)
    s.setFillColor(220, 48, 20)
    s.fill(new Circle({ at, r: w * 0.48 }))
    s.setFillColor(s.sample([8, 40, 168]), 80, 55)
    s.fill(new Arc({ at, r: w * 0.48, a, a2: a + Math.PI }))
  })
}

const canvas = document.createElement("canvas")
canvas.width = canvas.height = 800
canvas.style.maxWidth = "100%"
document.body.append(canvas)
draw(canvas, 42, 8)
```

For JavaScript, use `export function draw(canvas, seed, tiles)` as the function signature.

Change `42` to shuffle the pattern or `8` to change the number of tiles per side. The same seed and grid size reproduce the same picture. Try changing the hues in `[8, 40, 168]`.

## How sketches work

- `SCanvas` wraps a 2D canvas context. Its width is always 1, and its height is the pixel height divided by the pixel width.
- Points are `[x, y]` pairs measured from the top left. Angles use radians. Colours use HSL with optional alpha.
- `forTiling` calls your function once per tile. Each callback above draws a circle and fills a half-circle over it.

Learn about [canvas coordinates](https://solandra.amimetic.co.uk/docs/canvas-basics), [paths](https://solandra.amimetic.co.uk/docs/paths) and [animation](https://solandra.amimetic.co.uk/docs/animation). For more ideas, explore the [sample gallery](https://github.com/jamesporter/solandra/blob/main/samples/samples.md) or read the [design essays](https://www.amimetic.co.uk/art/).

## Public API

Import from `solandra` in both JavaScript and TypeScript. The package root is the supported API for canvases, shapes, paths, gradients, colour, noise, randomness, rendering, utilities and their exported types. Internal source files and the gallery components are outside that API.

```ts
import { SCanvas, SimplePath, add, v, pairWise, c } from "solandra"
```

Vector and collection helpers are available individually and through `v` and `c`. For example, `add` and `v.add` are the same function. `render`, `renderShader` and `SCanvas.drawImage` are stable. Offscreen rendering requires `OffscreenCanvas` and shader rendering also needs WebGL.

- [Path operations](https://solandra.amimetic.co.uk/docs/paths) explain which methods change the original path. For example, `chaikin` smooths in place and `transformedLooped` returns a new path.
- [Iteration](https://solandra.amimetic.co.uk/docs/iteration) covers counts and endpoints. Invalid counts, empty selections and invalid weights throw `RangeError`. A request for zero samples returns an empty array.
- [0.26 migration notes](https://solandra.amimetic.co.uk/docs/release-notes) cover the removed spellings, new range counts and geometry fixes.

## Run the gallery

To work on the library, documentation or gallery, use Node.js 26 and pnpm 12 as specified in `.node-version` and `package.json`.

```sh
git clone https://github.com/jamesporter/solandra.git
cd solandra
pnpm install
pnpm dev
```

Open [Highlights](http://localhost:3000/main) and edit `tiling` in `src/examples/highlights.ts`. Save to see the first thumbnail change. Run `pnpm build:source` to refresh the source shown by **Source Code** in the gallery.

`pnpm test` runs unit tests. `pnpm check:package` builds the npm package and checks the examples against it. `pnpm check:samples` compares rendered sketches with [the reference images](https://github.com/jamesporter/solandra/blob/main/scripts/README.md).

## Use with AI

Give your coding assistant the [Solandra reference](https://github.com/jamesporter/solandra/blob/main/llm.md) or set up a [custom sketch command](https://github.com/jamesporter/solandra/blob/main/docs/coding-assistants.md).
