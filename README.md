# Solandra

Solandra is a TypeScript library for generative art on the HTML canvas.

## Try the 1.0 release candidate

Install the candidate with `npm install solandra@rc`. Use `npm install solandra@latest` for the stable release. If you are upgrading from 0.24, read the [migration notes](https://solandra.amimetic.co.uk/docs/release-notes) before comparing seeded sketches.

With a `<canvas width="800" height="800"></canvas>` on the page, run this TypeScript in your browser project.

```ts
import { Circle, SCanvas } from "solandra"

const canvas = document.querySelector("canvas")!
const s = new SCanvas(canvas.getContext("2d")!, canvas, 42)
s.background(45, 30, 95)
s.setFillColor(220, 70, 40)
s.fill(new Circle({ at: s.meta.center, r: 0.3 }))
```

## Principles

Opinionated, agile (code is easy to change) framework for algorithmic art. See my [essays](https://www.amimetic.co.uk/art/) for research/plans that went into this!

- Sketches always have width 1, height depends on aspect ratio.
- Angles in radians.
- Points are [number, number].
- Colours in hsl(a).
- Leverage TypeScript: you shouldn't need to learn much, autocomplete and type checking should have your back.
- Not for beginners.
- Control flow at level of drawing (tiling, partitions etc).
- Few dependencies/mostly from scratch.
- Performance is not the goal.
- Common algorithmic art things (e.g. randomness) should be easy.
- Should feel fun/powerful.
- Life is too short to compile things.
- Rethink APIs e.g. standard bezier curve APIs make absolutely no sense
- Declarative when possible (especially anything configuration-y), procedural when pragmatic; make it easy to explore/change your mind.

![Examples](/public/images/samples.png)

## Run the gallery locally

Clone [this repository](https://github.com/jamesporter/solandra), use the Node version in `.node-version` and run `pnpm install` followed by `pnpm dev`. Open [localhost:3000](http://localhost:3000) and edit the sketches in `src/examples/`.

To experiment in the browser, open the [sketch editor](http://localhost:3000/editor) or select **Edit** on a gallery example. Write the body of a JavaScript sketch using `p` or `s` for the drawing context. Solandra exports such as `Circle` and `SimplePath` are already in scope. Type `p.` for completions, or press Ctrl+Space. Ctrl+Enter or ⌘+Enter runs the sketch manually.

For Python, open the [Python editor](http://localhost:3000/python-editor) or read the [Python guide](pages/docs/python.mdx). It loads the bundled Pyodide runtime on demand. The [wrapper](src/editor/python/solandra.py) calls the same JavaScript drawing library. Each cell in [examples.py](src/editor/python/examples.py) is a separate sketch, with its category and name on the `# %%` line.

Both editors keep changes in memory. Copy your code before leaving or reloading. Sketches run in an isolated worker with network access blocked and a three-second limit per frame. Rendering requires a browser with worker support for `OffscreenCanvas`.

`pnpm test` runs the unit tests, and `pnpm check:samples` re-renders every
example and checks it still looks like the image committed in `samples/` — see
[scripts/README.md](./scripts/README.md) if that one fails on you.

It does things like the below

![A simple example drawn with tiles](/public/images/tiles.png)

```typescript
p.forTiling({ n: 20, margin: 0.1, type: "square" }, ([x, y], [dX, dY]) => {
  p.lineStyle = { cap: "round" }
  p.setStrokeColor(120 + x * 120, 90 - 20 * y, 40)
  p.proportionately([
    [1, () => p.draw(new Line([x, y], [x + dX, y + dY]))],
    [2, () => p.draw(new Line([x + dX, y], [x, y + dY]))],
  ])
})
```

![An example](public/images/1.png)

![An example](public/images/2.png)

![An example](public/images/3.png)

![An example](public/images/4.png)

[Over 140 Examples](./samples/samples.md)

![New in 0.18: Palettes](public/images/5.png)

## Public API

Import from `solandra` in both JavaScript and TypeScript. The package root is the supported API for canvases, shapes, paths, gradients, colour, noise, randomness, rendering, utilities and their exported types. Internal source files and the gallery components are outside that API.

```ts
import { SCanvas, SimplePath, add, v, pairWise, c } from "solandra"
```

Vector and collection helpers are available individually and through `v` and `c`. For example, `add` and `v.add` are the same function. `render`, `renderShader` and `SCanvas.drawImage` are stable. Offscreen rendering requires `OffscreenCanvas` and shader rendering also needs WebGL.

- [Path operations](https://solandra.amimetic.co.uk/docs/paths) explain which methods change the original path. For example, `chaikin` smooths in place and `transformedLooped` returns a new path.
- [Iteration](https://solandra.amimetic.co.uk/docs/iteration) covers counts and endpoints. Invalid counts, empty selections and invalid weights throw `RangeError`. A request for zero samples returns an empty array.
- [1.0 migration notes](https://solandra.amimetic.co.uk/docs/release-notes) cover the removed spellings, new range counts and geometry fixes.

## Use with AI

There is a lot more graphics code out there which uses verbose, tedious APIs. To leverage LLMs with Solandra you will want to tell them about how Solandra works. You can copy and paste [llm.md](./llm.md) into your projects and markdown slash/custom command files. For example with e.g. Claude Code the following approach should work well for a 'daily sketches' project, providing a new slash command `new-sketch`.

Create a new file like `.claude/commands/new-sketch.md`

````md
---
description: Create a new sketch
---

- Identify the largest numbered sketch like src/sketches/sketch-N.tsx
- Create a new file src/sketches/sketch-N+1.tsx by incrementing N (but do pad with up to 2 zeros)

Should look like this initially, but replace the {NUMBER_PADDED} and {DO_SKETCH_HERE} parts:

```tsx
import { Circle, type SCanvas } from "solandra"
import { Canvas } from "../components/Canvas"

const sketch = (s: SCanvas) => {
  s.background(20, 20, 30)

  {DO_SKETCH_HERE}
}

const Sketch{NUMBER_PADDED} = () => <Canvas sketch={sketch} />

export default Sketch{NUMBER_PADDED}
```

- do some kind of generative art sketch in the sketch function using the Solandra library
- Add to src/App.tsx
- Add to src/Directory.tsx
- Do not run any checks or formatting, do not run the server; just generated and update files

# Guide on how to use Solandra
````

then add the full contents of [llm.md](./llm.md) to the end.
