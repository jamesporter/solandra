import { describe, expect, it, vi } from "vitest"
import {
  add,
  arrayOf,
  c,
  centroid,
  Ellipse,
  evenProportions,
  Path,
  poissonDiskPoints,
  Rect,
  render,
  renderShader,
  SCanvas,
  SimplePath,
  v,
  type Point2D,
} from "../index"
import { createMockCtx, recordTrace } from "./testUtils"

const canvas = () =>
  new SCanvas(createMockCtx().ctx, { width: 100, height: 100 }, 42)

describe("public helpers", () => {
  it("exposes the same functions individually and through namespaces", () => {
    expect(add).toBe(v.add)
    expect(arrayOf).toBe(c.arrayOf)
  })

  it("distinguishes empty results from requests that require an item", () => {
    const s = canvas()
    const fn = vi.fn()
    s.times(0, fn)
    s.forTiling({ n: 0 }, fn)
    expect(arrayOf(0, fn)).toEqual([])
    expect(fn).not.toHaveBeenCalled()
    expect(s.samples(0, [])).toEqual([])
    expect(() => s.sample([])).toThrow(RangeError)
    expect(() => s.samples(1, [])).toThrow(RangeError)
    expect(() => centroid([])).toThrow(RangeError)
    expect(() => s.proportionately([])).toThrow(RangeError)
    expect(() =>
      s.proportionately([
        [-1, fn],
        [2, fn],
      ])
    ).toThrow(RangeError)
    const rect = new Rect({ at: [0, 0], w: 1, h: 1 })
    for (const split of [[], [-1, 2], [0, 0], [NaN], [Infinity]]) {
      expect(() => rect.split({ orientation: "horizontal", split })).toThrow(
        RangeError
      )
    }
  })

  it.each([-1, NaN, Infinity, -Infinity])(
    "rejects an invalid count %s before iterating",
    (n) => {
      const s = canvas()
      const fn = vi.fn()
      expect(() => s.times(n, fn)).toThrow(RangeError)
      expect(() => s.range({ n }, fn)).toThrow(RangeError)
      expect(() => s.aroundCircle({ n }, fn)).toThrow(RangeError)
      expect(() => arrayOf(n, fn)).toThrow(RangeError)
      expect(() => evenProportions({ n })).toThrow(RangeError)
      expect(fn).not.toHaveBeenCalled()
    }
  )

  it("retains fractional count conventions", () => {
    const s = canvas()
    expect(s.build(s.times, 2.5, (i) => i)).toEqual([0, 1, 2])
    expect(s.samples(2.5, [1])).toHaveLength(3)
    expect(arrayOf(2.5, () => 1)).toHaveLength(2)
    expect(s.build(s.range, { n: 2.5 }, (x) => x)).toEqual(
      evenProportions({ n: 2.5 })
    )
  })

  it("samples ranges in the same direction and with the same count as pointsAlong", () => {
    const s = canvas()
    for (const n of [1, 2, 4]) {
      for (const inclusive of [true, false]) {
        const path = SimplePath.startAt([3, 0]).addPoint([0, 0])
        expect(
          s.build(s.range, { from: 3, to: 0, n, inclusive }, (x) => x)
        ).toEqual(path.pointsAlong({ n, inclusive }).map(([x]) => x))
      }
    }
    expect(() => s.range({ n: 0 }, vi.fn())).toThrow(RangeError)
  })

  it("rejects invalid canvas sizes, probabilities and sampling parameters", () => {
    const s = canvas()
    const before = s.meta
    expect(() => s.updateSize({ width: 0, height: 100 })).toThrow(RangeError)
    expect(s.meta).toEqual(before)
    expect(() => s.doProportion(1.1, vi.fn())).toThrow(RangeError)
    expect(() =>
      s.uniformRandomInt({ from: 1, to: 1, inclusive: false })
    ).toThrow(RangeError)
    expect(() =>
      poissonDiskPoints({ width: 1, height: 1, minDist: 0.1, rng: () => 1 })
    ).toThrow(RangeError)
    expect(() =>
      new Ellipse({ at: [0, 0], w: 1, h: 1 }).toPath(Infinity)
    ).toThrow(RangeError)
  })
})

describe("path geometry", () => {
  it("counts the final vertex once on open and closed paths", () => {
    const path = Path.startAt([0, 0])
    expect(path.centroid).toEqual([0, 0])
    expect(recordTrace(path)).toEqual([])
    path.addLineTo([3, 0]).addCurveTo([0, 6])
    expect(path.centroid).toEqual([1, 2])
    expect(path.addLineTo([0, 0]).centroid).toEqual([1, 2])
  })

  it("reverses edge order and control points, then extends from the original start", () => {
    const path = Path.startAt([0, 0]).addLineTo([1, 0]).addCurveTo([1, 1])
    const reversed = path.reversed
    expect(recordTrace(reversed.reversed)).toEqual(recordTrace(path))
    const [x1, y1, x2, y2] = recordTrace(path)[2].args
    expect(recordTrace(reversed)).toEqual([
      { op: "moveTo", args: [1, 1] },
      { op: "bezierCurveTo", args: [x2, y2, x1, y1, 1, 0] },
      { op: "lineTo", args: [0, 0] },
    ])
    const expected = Path.startAt([0, 0]).addCurveTo([2, 0])
    expect(recordTrace(reversed.addCurveTo([2, 0])).at(-1)).toEqual(
      recordTrace(expected).at(-1)
    )
    expect(recordTrace(path)).toHaveLength(3)
  })

  it("extends a transformed path from its transformed endpoint", () => {
    const path = Path.startAt([0, 0]).addLineTo([1, 0]).moved([2, 2])
    const expected = Path.startAt([2, 2]).addLineTo([3, 2]).addCurveTo([3, 3])
    expect(recordTrace(path.addCurveTo([3, 3]))).toEqual(recordTrace(expected))
  })

  it("splits a square at the same two vertices with or without a closing point", () => {
    const a: Point2D = [0, 0],
      b: Point2D = [1, 0],
      c: Point2D = [1, 1],
      d: Point2D = [0, 1]
    for (const points of [
      [a, b, c, d],
      [a, b, c, d, a],
    ]) {
      const path = SimplePath.withPoints(points)
      const [left, right] = path.subdivide({ m: 1, n: 3 })
      expect(left.points).toEqual([b, c, d, b])
      expect(right.points).toEqual([d, a, b, d])
      expect(left.area + right.area).toEqual(path.area)
      expect(() => path.subdivide({ m: 0, n: 4 })).toThrow(RangeError)
    }
  })

  it("distinguishes mutating smoothing from a looped copy", () => {
    const path = SimplePath.withPoints([
      [0, 0],
      [1, 0],
      [1, 1],
    ]).close()
    const copy = path.transformedLooped(([x, y]) => [x + 1, y])
    expect(copy.points[0]).toEqual([1, 0])
    expect(copy.points.at(-1)).toEqual(copy.points[0])
    expect(path.points[0]).toEqual([0, 0])
    expect(path.chaikin({ looped: true })).toBe(path)
    expect(path.points).toHaveLength(7)
    expect(new SimplePath().chaikin().points).toEqual([])
  })
})

describe("offscreen rendering", () => {
  it("validates pixel dimensions before allocating a canvas", () => {
    for (const size of [0, -1, 0.5, NaN, Infinity, 2 ** 32]) {
      expect(() => render({ w: size, sketch: vi.fn() })).toThrow(RangeError)
      expect(() => renderShader({ h: size, shader: "" })).toThrow(RangeError)
    }
  })
  it("reports unavailable OffscreenCanvas support at call time", () => {
    vi.stubGlobal("OffscreenCanvas", undefined)
    try {
      expect(() => render({ sketch: vi.fn() })).toThrow(/OffscreenCanvas/)
      expect(() => renderShader({ shader: "" })).toThrow(/OffscreenCanvas/)
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
