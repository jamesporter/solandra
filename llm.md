# Solandra for coding agents

Solandra is a TypeScript library for generative art on a 2D canvas. A `Sketch` is a synchronous function `(s: SCanvas) => void` that draws one frame. The host supplies the canvas, pixel dimensions, seed and time. Keep the artwork in the sketch so the same function works for a thumbnail, an animation and a high-resolution export.

## Start in the right place

- **Existing project** — Find a nearby sketch and its caller. Match their export style and registration. If the host already passes an `SCanvas`, write just the sketch. Let the host own sizing and animation.
- **New browser project** — Use the project's package manager. This guide targets the 1.0 release candidate. Install with `pnpm add solandra@rc`, `npm i solandra@rc` or `yarn add solandra@rc`. Check the installed version before changing an existing dependency. See the [migration notes](https://solandra.amimetic.co.uk/docs/release-notes) for older sketches.
- **Imports** — Use named exports from `"solandra"` for classes, helpers and types. The package includes TypeScript declarations. The gallery's React components and internal source paths are specific to the Solandra repository.

## Draw a first sketch

Put `<canvas id="art" width="960" height="640"></canvas>` in the page. Run this TypeScript in a browser entry point after the canvas mounts. Each tile contains a disc with a seeded colour and a radius that varies with time.

```ts
import { Circle, SCanvas, type Sketch } from "solandra"

const sketch: Sketch = (s) => {
  s.background(230, 32, 12)
  s.forTiling({ n: 12, type: "square", margin: 0.04 }, (_, [w], at, i) => {
    const pulse = Math.sin(s.t * 2 + i * 0.35)
    const r = w * (0.32 + 0.12 * pulse)
    s.setFillColor(s.sample([16, 40, 172]), 80, 65)
    s.fill(new Circle({ at, r }))
  })
}

const canvas = document.querySelector<HTMLCanvasElement>("#art")!
const ctx = canvas.getContext("2d")!
const paint = (seconds: number) => {
  const s = new SCanvas(ctx, canvas, 42, seconds)
  s.withContext(() => sketch(s))
}

paint(0)
```

`new SCanvas(ctx, { width, height }, seed, time)` accepts a canvas as its second argument because it has both size properties. Use **positive backing pixel dimensions**. For a sharp display, set the canvas width and height to the CSS dimensions multiplied by the device pixel ratio and rounded to integers. Keep the CSS size fixed. Solandra resets the transform and applies the scale itself.

For React, get the element through a ref in an effect. In a server-rendered app, keep DOM access and animation on the client. If the element changes size, resize its backing buffer and repaint. Resizing clears pixels and context state. A retained `SCanvas` needs `s.updateSize(canvas)` and its styles reapplied.

## Coordinates and drawing state

| Concept     | Convention                                                                                                                                                      |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Position    | `Point2D` and `Vector2D` are `[number, number]`. Annotate stored tuples, e.g. `const at: Point2D = [0.2, 0.3]`.                                                 |
| Bounds      | Top left is `[0, 0]`. Right is `1`. Down is positive. `s.meta.bottom` is pixel height divided by pixel width. A 960 × 640 canvas ends at `y = 2 / 3`.           |
| Composition | Use `s.meta.center`, `s.meta.aspectRatio` (width / height) and `Math.min(1, s.meta.bottom)` for the shorter side. `s.inDrawing(pt)` excludes the edges.         |
| Length      | Both axes use the canvas width as one unit. A line of width `0.005` is 5 pixels on a 1000-pixel-wide canvas.                                                    |
| Angle       | Radians. With y pointing down, positive rotation appears clockwise. A full turn is `2 * Math.PI`. Hue uses degrees.                                             |
| Order       | Drawing is immediate. Paint the background first, then large shapes, then details. To outline a filled shape, call `s.fill(shape)` followed by `s.draw(shape)`. |

`s.draw` strokes a `Traceable` with the current stroke. `s.fill` paints its interior with the current fill. Creating a shape alone draws nothing. Styles persist until changed or restored. `s.withContext(fn)` saves and restores canvas state around a synchronous callback. It leaves drawn pixels, random number consumption and edits to JavaScript objects intact.

The following examples are independent sketches. Pass one to the host in place of `sketch` above.

## Shapes, lines and text

| Constructor                                                                                 | Meaning                                                                                                                                  |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `new Line(p, q)`                                                                            | Two point arguments. Use `s.draw`.                                                                                                       |
| `new Rect({ at, w, h })`, `new Square({ at, s: side })`, `new RoundedRect({ at, w, h, r })` | Top left by default. Add `align: "center"` to centre on `at`. Rounded rectangles clamp the corner radius to half the shorter side.       |
| `new Circle({ at, r })`, `new Ellipse({ at, w, h })`                                        | Centred by default. Ellipse dimensions are full diameters. Both accept `align: "topLeft"`.                                               |
| `new RegularPolygon({ at, n, r, a })`, `new Star({ at, n, r, r2, a })`                      | Centre, side or tip count (at least 3), outer radius and optional rotation from the top. A star's inner radius `r2` defaults to `r / 2`. |
| `new Hexagon({ at, r })`, `new EquilateralTriangle({ at, s: side, flipped: false })`        | A hexagon takes a radius and optional `vertical`. A triangle takes a side length and a required flip flag.                               |
| `new Arc({ at, r, a, a2 })`, `new HollowArc({ at, r, r2, a, a2 })`                          | Fill a sector or a ring sector from angle `a` to `a2`. Use `r2` for the inner radius. Zero points right.                                 |
| `new Spiral({ at, l, n, rate })`                                                            | Start at the centre with positive segment length `l`, `n` steps and optional radial growth rate.                                         |
| `new Hatching({ at, r, a, delta })`                                                         | Stroke parallel lines inside a circle. `a` is the angle of the spacing direction. Use a positive finite gap `delta`.                     |

`rect.split({ orientation: "horizontal", split: [1, 2, 1] })` returns three rectangles side by side with relative widths 1, 2 and 1. Use `"vertical"` for stacked pieces or a single fraction such as `0.3` for a two-way split.

```ts
import { RoundedRect, type Sketch } from "solandra"

export const label: Sketch = (s) => {
  const at = s.meta.center
  const size = 0.06 * Math.min(1, s.meta.bottom)
  const text = { size, font: "sans-serif" }
  const w = s.measureText(text, "Solandra").width + 2 * size
  const box = new RoundedRect({ at, w, h: 2 * size, r: size, align: "center" })

  s.background(40, 30, 96)
  s.withContext(() => {
    s.shadow = { size: 0.02, dX: 0, dY: 0.01 }
    s.setFillColor(220, 45, 22)
    s.fill(box)
  })
  s.setFillColor(40, 30, 96)
  s.fillText({ ...text, at, align: "center" }, "Solandra")
}
```

- Set `s.lineWidth = 0.004` and `s.lineStyle = { cap: "round", join: "round" }`. Caps also accept `"butt"` or `"square"`, joins `"bevel"` or `"miter"`.
- Set `s.dash = { pattern: [0.02, 0.01], offset: 0 }` for dashes. Use `s.dash = { pattern: [] }` to reset. Dash lengths, shadow blur and offsets use canvas units. `s.clearShadow()` removes the shadow.
- Text methods take the config first and string second. Use `s.drawText` for outlines. `s.measureText` omits `at` and returns `TextMetrics`. Wait for custom fonts to load before measuring or drawing.

## Colour and gradients

`s.background(h, s, l, a)`, `s.setFillColor(h, s, l, a)` and `s.setStrokeColor(h, s, l, a)` take hue (0–360), saturation and lightness (0–100) and optional alpha (0–1, default 1). For a `ColorSpec` object like `{ h: 190, s: 80, l: 40, a: 0.7 }`, use `backgroundFromSpec`, `setFillColorFromSpec` or `setStrokeColorFromSpec`. Painting a background preserves the current fill.

```ts
import { LinearGradient, harmony, mixColors, type Sketch } from "solandra"

export const rings: Sketch = (s) => {
  const [cool, warm] = harmony({ h: 200, s: 82, l: 58 })
  const r = 0.44 * Math.min(1, s.meta.bottom)
  s.backgroundGradient(
    new LinearGradient({
      from: [0, 0],
      to: [1, s.meta.bottom],
      colors: [
        [0, { ...cool, l: 12 }],
        [1, { ...warm, l: 22 }],
      ],
    })
  )
  s.forRadialTiling({ n: 24, rings: 5, r }, (_, cell, { ring, sector }) => {
    s.setFillColorFromSpec(mixColors(cool, warm, ring / 4))
    if ((ring + sector) % 3 !== 0) s.fill(cell)
  })
}
```

- Gradient stops are `[position, ColorSpec]` pairs with positions from 0 to 1. Use `new RadialGradient({ start, end, rStart, rEnd, colors })` for two circles. Both gradient classes work with `s.backgroundGradient`, `s.setFillGradient` and `s.setStrokeGradient`.
- `harmony(base, { type: "triadic" })` returns colour specs. Other schemes include `"complementary"` (default), `"analogous"`, `"splitComplementary"`, `"tetradic"` and `"monochrome"`. `mixColors(a, b, t)` follows the shorter route around the hue circle.
- `simpleLinearGradient(a, b, steps)` returns a function from step index to colour spec. Its endpoints are indices 0 and `steps`. Use `hueRange`, `saturationRange`, `lightnessRange` or `alphaRange` to vary one channel.
- `palettePreset("warmth", 8)` returns eight HSL tuples. Use `s.setFillColor(...s.sample(colours))` with such an array. `palette({ a, b, c, d, steps })` takes four triples for a custom cosine palette. `hsla(h, s, l, a)` returns a CSS string.

## Layout and iteration

Use integer counts. For a rectangular cell the callback is `(topLeft, [w, h], center, i)`. The index starts at zero. These helpers supply coordinates in the original drawing space. They do not translate or clip the context for each tile.

| Call on `s`                                         | Result                                                                                                                                        |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `forMargin(0.05, fn)`                               | One inset rectangle. Keep twice the margin smaller than the shorter side.                                                                     |
| `forHorizontal({ n, margin }, fn)`                  | A row of `n` vertical strips.                                                                                                                 |
| `forVertical({ n, margin }, fn)`                    | A column of `n` horizontal strips.                                                                                                            |
| `forTiling({ n, margin }, fn)`                      | `n` columns and `n` rows by default. Traverses each column downwards. Set `order: "rowFirst"` to traverse across.                             |
| `forTiling({ n, type: "square" }, fn)`              | `n` columns of squares, vertically centred with `Math.floor(n * s.meta.bottom)` rows. Very wide canvases can yield zero rows.                 |
| `forGrid({ minX, maxX, minY, maxY }, fn)`           | Integer lattice including both bounds. Receives `([x, y], i)`. Map the integers to drawing coordinates yourself.                              |
| `aroundCircle({ at, r, n }, fn)`                    | `n` equally spaced positions, each passed as `(point, i)`.                                                                                    |
| `forRadialTiling({ n, rings, r, innerRadius }, fn)` | `n` sectors per ring. Receives `(center, hollowArc, { r, r2, a, a2, ring, sector }, i)`. Optional `from` and `to` limit the sweep in radians. |
| `times(n, fn)`, `downFrom(n, fn)`                   | Indices 0 through `n - 1`, or `n` down to 1.                                                                                                  |
| `range({ from, to, n }, fn)`                        | Exactly `n` values for positive integer `n`. Defaults to 0 through 1. For `n: 1`, visits only `from`.                                         |

`s.range({ n: 3 }, fn)` visits 0, 0.5 and 1. Use `inclusive: false` to exclude the end, especially for angles around a full circle. `evenProportions({ n, inclusive })` returns an array of fractions. `s.build(iterator, config, map)` collects callback results into an array. `s.withRandomOrder(s.forTiling, { n: 6 }, fn)` shuffles the visits, useful for overlapping motifs.

## Paths and curves

Choose `SimplePath` for polylines, polygon geometry, smoothing and distance sampling. Start with `SimplePath.startAt(p).addPoint(q)` or `SimplePath.withPoints(points)`. The latter uses the supplied array directly. Call `.close()` once to append the first point when a closing stroke is needed.

```ts
import { Circle, SimplePath, type Point2D, type Sketch } from "solandra"

export const beads: Sketch = (s) => {
  const { bottom } = s.meta
  const points = s.build(
    s.range,
    { from: 0.08, to: 0.92, n: 41 },
    (x): Point2D => [x, bottom * (0.5 + 0.24 * Math.sin(12 * x + s.t))]
  )
  const path = SimplePath.withPoints(points).chaikin({ n: 2 })
  const d = 0.012 * Math.min(1, bottom)
  const ribbon = path
    .offset({ distance: d })
    .withAppended(path.offset({ distance: -d }).reversed)
    .close()

  s.background(42, 30, 94)
  s.setFillColor(210, 50, 30)
  s.fill(ribbon)
  s.setFillColor(15, 90, 60)
  s.alongPath({ path, n: 20 }, (at) => s.fill(new Circle({ at, r: 1.6 * d })))
}
```

- **Distance** — `path.length` is total travel. `pointAt(t)` and `tangentAt(t)` use a fraction of that length. `pointsAlong({ n })` returns evenly spaced points. `s.alongPath({ path, n }, fn)` passes `(point, tangentAngle, i)`. Use `inclusive: false` on a closed path to avoid drawing the start twice.
- **Geometry** — Read `.boundingBox` (`{ at, w, h }`), `.centroid` (vertex average), `.area` and `.convexHull`. Test `.containsPoint(pt)`. The standalone `convexHull(points)` returns an array of vertices. `.simplified({ tolerance })` reduces point count. `.offset({ distance })` moves to the right of travel for positive distances. Large offsets can self-intersect.
- **In place** — `addPoint`, `close`, `chaikin`, `transformPoints` and `transformLoopedPoints` change the path. Use `chaikin({ n: 2, looped: true })` for smooth closed outlines. Each pass roughly doubles the point count.
- **New paths** — `.moved([dx, dy])`, `.rotated(angle)`, `.scaled(factor)`, `.transformed(fn)`, `.transformedLooped(fn)` and the getter `.reversed` return new paths. Rotation and scaling use the centroid. For jitter on closed paths, use the looped transform to keep the last point equal to the first.
- **Pieces** — `.segmented` divides a shape around its centroid. `.exploded({ magnitude, scale })` returns displaced segments. `.subdivide({ m, n })` returns two pieces. Use ordered indices `0 <= m < n` within the distinct vertex positions of the polygon, excluding the repeated closing vertex.
- **Conversions** — Use `.path` on a line, rectangle, regular polygon, star or spiral. These shapes also work directly with `s.alongPath`. Use `.toPath(64)` on a circle, ellipse, rounded rectangle, arc or hollow arc for a sampled outline.

Use `Path` for cubic curves. Append edges in place with `addLineTo(point)`, `addCurveTo(point, config)` or `addCurve({ to, ...config })`. To close an outline, add an edge back to the starting point. The two curves below travel in opposite directions, so the same polarity makes opposite sides of a leaf.

```ts
import { Path, type Point2D, type Sketch } from "solandra"

export const leaf: Sketch = (s) => {
  const y = s.meta.center[1]
  const start: Point2D = [0.15, y]
  const bend = {
    curveSize: 0.6 * Math.min(1, s.meta.bottom),
    polarity: 1,
  } as const
  const shape = Path.startAt(start)
    .addCurveTo([0.85, y], bend)
    .addCurveTo(start, bend)
  s.background(50, 40, 94)
  s.setFillColor(160, 60, 32)
  s.fill(shape)
}
```

`polarity` is 1 or -1. `curveSize` controls the bend relative to the edge length. `curveAngle`, `bulbousness` and `twist` adjust the control points. Convert a polyline to a `Path` with `simple.curvify(i => i % 2 ? { curveSize: 0.4 } : null)`. Returning `null` keeps an edge straight. `CompoundPath.withPaths(a, b)` traces multiple shapes together. A custom `Traceable` implements `traceIn(ctx)` and adds geometry to the current canvas path, leaving the actual fill or stroke to Solandra.

## Transforms, symmetry and clipping

Transforms are scoped to their callbacks. Rotation and scaling operate about the current origin. To rotate a motif in its own tile, translate to the tile centre, rotate, then draw around local `[0, 0]`. The original `s.meta` stays unchanged.

```ts
import { Circle, Hatching, type Sketch } from "solandra"

export const print: Sketch = (s) => {
  s.background(40, 35, 94)
  s.setStrokeColor(205, 55, 22)
  s.forTiling({ n: 5, type: "square", margin: 0.05 }, (_, [w], center) => {
    const angle = s.sample([0, Math.PI / 4, Math.PI / 2])
    s.withTranslation(center, () => {
      s.withRotation(angle, () => {
        s.lineWidth = w * 0.025
        s.withClipping(new Circle({ at: [0, 0], r: w * 0.45 }), () => {
          s.draw(new Hatching({ at: [0, 0], r: w, a: 0, delta: w * 0.08 }))
        })
      })
    })
  })
}
```

- `s.withScale([sx, sy], fn)` scales both geometry and strokes. `s.withTransform({ hScale, hSkew, vSkew, vScale, dX, dY }, fn)` applies an affine transform.
- `s.withBlendMode("multiply", fn)` sets a canvas composite operation. `s.withClipping(shape, fn)` confines the drawing to the shape's interior.
- `s.withSymmetry({ type: "rotational", n: 6, at: s.meta.center }, fn)` calls `fn(i, reflected)` six times around the specified point. Draw in the original coordinates. `"mirror"` gives two copies across the chosen `axis` (`"vertical"` or `"horizontal"`). `"kaleidoscope"` gives `2 * n` copies. Make random choices **before** the callback to repeat identical geometry.

## Seeded randomness and noise

Pass an explicit seed to make a composition reproducible. Use the sketch's random methods consistently. Every draw from the generator advances its state, so adding one random call or changing traversal order affects later choices. For independent layers, give each its own seed with `s.resetRandomNumberGenerator(seed)` or use a separate `new RNG(seed)`.

| Goal             | API                                                                                                                                                                                                                                                        |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Uniform value    | `s.random()` in [0, 1), `s.randomAngle()` in [0, 2π), `s.randomPolarity()` for 1 or -1.                                                                                                                                                                    |
| Integer          | `s.uniformRandomInt({ from: 2, to: 6 })` includes both ends. Pass `inclusive: false` to exclude 6. A standalone `rng.integer(max)` always excludes the upper bound.                                                                                        |
| Selection        | `s.sample(items)` picks one. `s.samples(n, items)` samples with replacement. `s.shuffle([...items])` protects the original array because shuffle mutates its argument.                                                                                     |
| Weighted choice  | `s.doProportion(0.2, fn)` runs 20% of the time. `s.proportionately([[3, () => 10], [1, () => 20]])` returns 10 three times as often as 20 on average.                                                                                                      |
| Positions        | `s.randomPoint()` samples the canvas. `s.uniformGridPoint({ minX, maxX, minY, maxY })` samples integer coordinates. `s.perturb({ at, magnitude: 0.1 })` adds up to ±0.05 on each axis.                                                                     |
| Distributions    | `s.gaussian({ mean: 0, sd: 1 })` is unbounded. Clamp sizes if necessary. `s.poisson(4)` gives a non-negative integer with mean 4.                                                                                                                          |
| Separated points | `s.forPoissonDiskPoints({ minDist: 0.04 }, (at, i) => ...)` spaces centres across the canvas. Keep radii below half the minimum distance to avoid overlap. For a custom region use `poissonDiskPoints({ width, height, minDist, rng: () => s.random() })`. |

Noise is a function of coordinates. Sample nearby coordinates to get related values. Multiply inputs to increase the level of detail, offset them by a seeded value for different compositions and shift them gradually with `s.t` for motion.

- `perlin2(x, y)` gives smooth signed noise. Avoid sampling only at integer lattice points, where the value is zero.
- `fbm2(x, y, { octaves: 4, persistence: 0.5, lacunarity: 2 })` layers frequencies. Persistence controls amplitude decay and lacunarity controls frequency growth.
- `worley2(x, y, { feature: "difference" })` gives the difference between the two nearest feature distances, small at cell boundaries. Use `"f1"` or `"f2"` for individual distances. `worleyCell2(x, y)` returns `{ cell, at, id, f1, f2 }`. Both support `jitter` and `metric` (`"euclidean"`, `"manhattan"` or `"chebyshev"`).
- `curl2(x, y)` returns a vector. `SimplePath.flowLine` normalises the field at each step and stops at the step limit, a zero vector or a true `until` result.

```ts
import { SimplePath, curl2, type Sketch } from "solandra"

export const currents: Sketch = (s) => {
  s.background(210, 35, 12)
  s.lineWidth = 0.002
  const offset = 100 * s.random()
  s.forPoissonDiskPoints({ minDist: 0.045 }, (from) => {
    const line = SimplePath.flowLine({
      from,
      field: ([x, y]) => curl2(3 * x + offset, 3 * y + 0.1 * s.t),
      step: 0.004,
      n: 60,
      until: (at) => !s.inDrawing(at),
    })
    s.setStrokeColor(165 + 60 * from[0], 80, 70, 0.6)
    s.draw(line)
  })
}
```

## Vectors and collections

Import vector functions individually or use `v` from `"solandra"`. For instance, `v.add(a, v.scale(v.subtract(b, a), 0.25))` equals `v.pointAlong(a, b, 0.25)`.

- Use `distance(a, b)`, `magnitude(vec)`, `normalize(vec)`, `dot(a, b)`, `cross(a, b)` and `heading(vec)`. A zero vector normalises to `[0, 0]`.
- `rotate(vec, angle)` rotates around the origin. `rotateAround(origin, point, angle)` rotates about a supplied point. `polarToCartesian(center, radius, angle)` locates a point on a circle.
- `lerp({ from, to }, t)` interpolates numbers and can extrapolate. `clamp({ from, to }, value)` limits a value. `scaler({ minDomain, maxDomain, minRange, maxRange })` builds a mapping function. `scaler2d(xConfig, yConfig)` maps points.
- `isoTransform(height)` returns a projection from `[x, y, z]` to a point. `hexTransform({ r })` maps lattice coordinates to hexagon centres. `triTransform({ s: side })` maps them to `{ at, flipped }` for triangles.
- Collection helpers are available individually or through `c`. `pairWise(items)` and `tripleWise(items)` give overlapping windows. `tripleWise(items, true)` wraps around. `zip2(a, b)` stops at the shorter list. Use `sum(numbers)` and `arrayOf(n, init)` to total values and build arrays.

## Animation and input

The host sets `s.t` in **seconds**. For a repeating cycle of duration `period`, use `Math.sin(2 * Math.PI * s.t / period)`. `s.oscillate({ from, to, rate })` starts at `to` and follows a cosine with `rate` in radians per second.

To animate the first example, replace `paint(0)` with the following loop. Call the returned function on teardown, or return it from a React effect.

```ts
function animate(draw: (seconds: number) => void) {
  const start = performance.now()
  let frame = 0
  function tick(now: number) {
    draw((now - start) / 1000)
    frame = requestAnimationFrame(tick)
  }
  frame = requestAnimationFrame(tick)
  return () => cancelAnimationFrame(frame)
}

const stop = animate(paint)
```

- The first example constructs a fresh seeded canvas each frame so colours stay stable. If reusing an instance, call `s.updateTime(seconds)` and `s.resetRandomNumberGenerator(42)` before each frame for the same effect. Time updates alone leave the generator running. Keep random calls in a consistent order.
- For clean frames, repaint an opaque background or clear the canvas in the host. For trails, deliberately paint a translucent background over the previous frame. Fresh `SCanvas` instances reuse existing pixels.
- For pointer input on a borderless canvas with matching CSS and backing aspect ratios, get `box = canvas.getBoundingClientRect()`. Map the pointer to `[(event.clientX - box.left) / box.width, (event.clientY - box.top) / box.width]`. Both axes divide by **width**. Update host state and repaint. The exported `StatefulSketch<S>` type describes a named sketch with `initialState`, `sketch(s, state)` and an optional `handleMessage({ type: "click", at }, state)` returning the next state. The host dispatches messages.

## Images, shaders and export

`s.drawImage({ image, at, w, h })` accepts a loaded `CanvasImageSource`. The default destination is the whole canvas. Set both dimensions to preserve the image aspect ratio in a smaller area.

`render` creates an `ImageBitmap` from a sketch using `OffscreenCanvas`. Its `w` and `h` are positive integer **pixels**, while `drawImage` uses drawing units. Close bitmaps after their last use.

```ts
import { Circle, render, type Sketch } from "solandra"

export const stamp: Sketch = (s) => {
  const image = render({
    w: 512,
    h: 512,
    seed: 42,
    time: s.t,
    sketch: (layer) => {
      layer.setFillColor(18, 90, 55)
      layer.fill(new Circle({ at: layer.meta.center, r: 0.45 }))
    },
  })
  try {
    s.background(35, 35, 92)
    s.forTiling({ n: 4, type: "square" }, (at, [w, h]) => {
      s.drawImage({ image, at, w, h })
    })
  } finally {
    image.close()
  }
}
```

For animated sketches, cache static textures outside the frame loop and close them on teardown. Check for an offscreen 2D context before depending on `render`. For an ordinary browser canvas you can always draw the sketch directly.

`renderShader({ w, h, shader, images, includes })` also requires offscreen WebGL. Pass GLSL containing `void main()` that assigns `gl_FragColor`. Solandra provides `u_resolution` and a sampler for each named bitmap in `images`. Optional `includes` can supply `"palette"` and `"rand"`. Shader compilation and linking errors throw with diagnostics. See the [shader examples](https://solandra.amimetic.co.uk/docs/shaders).

To export a PNG, render the sketch into an HTML canvas at the desired pixel dimensions and call `canvas.toBlob(callback, "image/png")`. Preserve aspect ratio, seed and time. For a frame sequence, pass `frameIndex / fps` as time. Load external images with appropriate CORS permissions to keep the canvas exportable.

## Check the result

1. Type-check against the installed `solandra` package. For 1.0 use `polarity`, `chaikin` and `transformedLooped`. Older examples can have different spellings and inclusive range counts.
2. Render a fixed seed and time. Inspect the image at the target aspect ratio. If a sketch is blank, check the backing size, drawing order, fill or stroke, margins and `s.meta.bottom`. For a responsive sketch, try both portrait and landscape.
3. Try a second seed and time. For unexpected flicker, look for `Math.random()`, changing seeds or time-dependent branches that consume different numbers of random values. For loops, compare the first frame with the frame at one full period.
4. Check inputs if a helper throws `RangeError`. Use finite counts, nonempty selections, positive spacings and finite non-negative weights with a positive sum. Bound random walks and recursion so a particular seed cannot hang the page.

For more examples, browse the [gallery with source](https://solandra.amimetic.co.uk/main) or the [public exports](https://github.com/jamesporter/solandra/blob/main/src/lib/index.ts). When working on the Solandra gallery itself, follow the examples in [src/examples](https://github.com/jamesporter/solandra/tree/main/src/examples) and run `pnpm build:source` after editing a sketch to refresh the displayed code.
