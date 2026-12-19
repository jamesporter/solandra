# Solandra Cheat Sheet

[Try a sketch and download the project](https://solandra.amimetic.co.uk/docs/quickstart) or [browse examples with source code](https://solandra.amimetic.co.uk/main).

## Install

Use `npm install solandra`, `pnpm add solandra` or `yarn add solandra` in your browser project. For React, see the [canvas ref example](https://solandra.amimetic.co.uk/docs/quickstart).

## Basics

Paste this into your TypeScript entry file. Replace the body of `sketch` to try the snippets below. Import each shape you use from `"solandra"`.

```ts
import { Circle, SCanvas } from "solandra"

const sketch = (s: SCanvas) => {
  s.background(45, 30, 95)
  s.setFillColor(220, 70, 40)
  s.fill(new Circle({ at: s.meta.center, r: 0.3 }))
}

const canvas = document.createElement("canvas")
canvas.width = canvas.height = 600
canvas.style.maxWidth = "100%"
document.body.append(canvas)
const ctx = canvas.getContext("2d")
if (!ctx) throw new Error("This sketch needs a 2D canvas")
sketch(new SCanvas(ctx, canvas, 42))
```

## Key Ideas

- It uses TypeScript, so no need to memorise things, type `s.` then try to autocomplete (e.g. `Ctrl + Space`).
- The Solandra Canvas is always of width 1. The height depends on the aspect ratio. To get size and other metadata use `s.meta`.
- Colours always use `hsl(a)`.

## Colours

- Fill background with `s.background(h,s,l,a?)`
- Set fill colour with `s.setFillColor(h,s,l,a?)`
- Set stroke colour with `s.setStrokeColor(h,s,l,a?)`
- Set fill gradient with `s.setFillGradient`
- Set stroke gradient with `s.setStrokeGradient`

There are some advanced things you can set like `lineWidth`, shadows and `lineStyle`.

## Drawing

Will use your current colour state as set above.

- Draw (outline) a path with `s.draw`
- Fill a path with `s.fill`

## Paths

Solandra ships with lots of ready to go shapes to draw. They are typically classes, created with a single object literal configuration, much of which is optional. You will typically `draw` or `fill` them. For example

```typescript
s.fill(new Rect({ at: [0, 0], w: 0.1, h: 0.1 }))
```

Solandra uses concise configuration property names where they seem obvious (e.g. `w` for width). Other paths include (see TypeScript/autocomplete for configurations):

- `Arc`
- `Circle`
- `Ellipse`
- `Hatching`
- `HollowArc`
- `Line`
- `Rect`
- `RegularPolygon`
- `RoundedRect`
- `Square`
- `Star`

For custom paths there is:

- `SimplePath` for simple straight lines between points (with `chaikin` smoothing available)
- `Path` allows for curves between points

Many standard shapes can be converted to a primitive `SimplePath` via `.path`. There are then operations which you can perform such as `chaikin` which smooths a path. See the examples.

A `SimplePath` can also be measured and sampled, everything by distance travelled rather than by point index:

- `length` the total length of the path
- `pointAt` the point a proportion (0 to 1) of the way along
- `tangentAt` the unit vector the path is heading in there (`v.heading` for the angle)
- `pointsAlong` `n` evenly spaced points along the path

And measured as a shape:

- `boundingBox` the smallest box containing it, in the form `Rect` takes
- `area` the area it encloses, taking it as closed
- `containsPoint` whether a point falls inside it
- `convexHull` the smallest convex path wrapping its points (`convexHull` does the same for bare points)
- `simplified` a copy with the points that barely change its shape dropped

And offset sideways:

- `offset` the parallel path, a fixed distance to one side (positive is a quarter turn clockwise from the direction of travel, so inwards for the built in shapes). Offset a line each way and join the two up for a filled ribbon, or step the distance for contours.

`SimplePath.flowLine` traces a path through a vector field, stepping in whatever direction the field points in (see `curl2` under Noise).

## Control Flow

You can use normal Javascript control flow. But Solandra adds some of its own APIs. Most take a configuration and callback arguments.

- `times` do something `n` times
- `downFrom` do something `n` times, but count goes down
- `range` visit n evenly spaced values including both endpoints by default
- `forGrid` cover a 2D grid
- `doProportion` do something a proportion of times
- `proportionately` supply a list of proportions and functions to call

## ~~Control~~ Canvas Flow

You can also have control flow over the canvas. Most take a rather fancy callback which it is often convenient to destructure:

```typescript
s.forTiling({ n: 10 }, (point, delta, center, i) => {})

s.forTiling({ n: 10 }, ([x, y], [dX, dY], [cX, cY], i) => {})
```

- `forMargin`
- `forTiling`
- `forHorizontal`
- `forVertical`
- `aroundCircle`
- `forRadialTiling` a polar grid: rings of cells out from a centre, each one a `HollowArc`
- `alongPath` follow a path (or any shape with one), point and angle at a time

You can get fancier with these, which take one of the above as an argument

- `build` which returns the result of the callbacks in an array
- `withRandomOrder` does things in a random order

## Canvas operations

Each of these takes a configuration and callback. The configuration alters how things are drawn. These can be stacked.

- `withClipping` this clips all drawing in its callback to a path
- `withRotation` all drawing in the callback is with a rotation
- `withScale` draw with a scale
- `withTranslation` draw with a translation (move)
- `withTransform` fully custom
- `withSymmetry` draw the callback several times over, rotated and/or mirrored (rotational, mirror or kaleidoscope)

## Randomness

Call to get pseudorandom values. Most have sensible default configurations

- `random` between 0 and 1
- `uniformRandomInt`
- `uniformGridPoint` a 2D grid point
- `randomPolarity` -1 or 1
- `sample` give it an array, it picks one each time
- `perturb` take a point and move
- `gaussian`
- `poisson`

## Time

`s.t` gives you the current time. For sketches that are 'playing'.

## Noise

- `perlin2` 2D Perlin noise, roughly -1 to 1
- `fbm2` fractal noise: several octaves of `perlin2`, for detail at every scale
- `curl2` curl noise: a swirling vector field with no sources or sinks, for flow fields
- `worley2` cellular noise: distance to the nearest of a scattering of feature points, for scales, cobbles and cracks (`worleyCell2` for which cell a point is in)

## Fancy

Solandra ships with even more functionality, for example hexagon grids, isometric grids and noise. See the examples.
