import { checkCount, checkSubdivision } from "../validation.js"
import { Traceable } from "./index.js"
import { Point2D, Vector2D } from "../types/sol.js"
import { tripleWise, pairWise } from "../collectionOps.js"
import v from "../vectors.js"
import { centroid, clamp, convexHull, evenProportions } from "../util.js"

import { CurveConfig, Path } from "./Path.js"

export class SimplePath implements Traceable {
  /** Uses the supplied array directly. Callers can also edit points in place. */
  constructor(public points: Point2D[] = []) {}

  static startAt(point: Point2D): SimplePath {
    return new SimplePath([point])
  }

  static withPoints(points: Point2D[]): SimplePath {
    return new SimplePath(points)
  }

  /**
   * Traces a vector field with fixed-length steps from a starting point.
   * Vectors are normalised before each step. A zero vector stops the path.
   *
   * @param config - Configuration
   * @param config.from - Where to start
   * @param config.field - The field: given a point, the direction to head in
   * @param config.n - How many steps to take (default: 100), so the path has
   * up to n + 1 points
   * @param config.step - How far to move each step (default: 0.01)
   * @param config.until - Optional stopping condition, called with each new
   * point and its index. Stops after adding the first point that returns true.
   * Use `(at) => !s.inDrawing(at)` to stop at the canvas edge.
   * @throws RangeError if a negative number of steps is asked for
   * @example
   * ```ts
   * // Curling streamers of noise
   * s.times(40, () => {
   *   s.draw(
   *     SimplePath.flowLine({
   *       from: s.randomPoint(),
   *       field: ([x, y]) => curl2(x * 3, y * 3),
   *       n: 150,
   *       step: 0.005,
   *       until: (at) => !s.inDrawing(at),
   *     })
   *   )
   * })
   *
   * // Any field will do: this one circles an attractor
   * SimplePath.flowLine({
   *   from: [0.5, 0.2],
   *   field: (at) => v.rotate(v.subtract([0.5, 0.5], at), Math.PI / 2),
   * })
   * ```
   */
  static flowLine(config: {
    from: Point2D
    field: (at: Point2D) => Vector2D
    n?: number
    step?: number
    until?: (at: Point2D, i: number) => boolean
  }): SimplePath {
    const { from, field, n = 100, step = 0.01, until } = config
    checkCount(n, "steps")

    const points: Point2D[] = [from]
    let at = from

    for (let i = 0; i < n; i++) {
      const direction = v.normalize(field(at))
      // Stop where the field has no direction.
      if (direction[0] === 0 && direction[1] === 0) break
      at = v.add(at, v.scale(direction, step))
      points.push(at)
      if (until?.(at, i)) break
    }

    return new SimplePath(points)
  }

  /** Append a point in place and return this path. */
  addPoint(point: Point2D): SimplePath {
    this.points.push(point)
    return this
  }

  /** Append the first point in place. An empty path stays empty. */
  close(): SimplePath {
    if (this.points[0]) this.points.push(this.points[0])
    return this
  }

  /**
   * Smooth this path in place using Chaikin's corner-cutting algorithm.
   * @param config.n Number of smoothing iterations (default: 1)
   * @param config.looped Whether the path is closed (default: false)
   */
  chaikin({
    n = 1,
    looped = false,
  }: {
    n?: number
    looped?: boolean
  } = {}): SimplePath {
    checkCount(n, "iterations")
    if (this.points.length < 3 || n === 0) return this
    for (let i = 0; i < n; i++) {
      const first = this.points[0]
      const last = this.points[this.points.length - 1]
      if (looped) {
        // Cut each edge once, including the closing edge of an open list.
        const closed = first[0] === last[0] && first[1] === last[1]
        this.points = pairWise(
          closed ? this.points : [...this.points, first]
        ).flatMap(([a, b]) => [
          v.pointAlong(a, b, 0.25),
          v.pointAlong(b, a, 0.25),
        ])
        this.close()
      } else {
        const corners = tripleWise(this.points).flatMap(([a, b, c]) => [
          v.pointAlong(b, a, 0.25),
          v.pointAlong(b, c, 0.25),
        ])
        this.points = [first, ...corners, last]
      }
    }
    return this
  }

  traceIn = (ctx: CanvasRenderingContext2D) => {
    if (this.points.length === 0) return
    const from = this.points[0]
    ctx.moveTo(...from)
    for (let point of this.points.slice(1)) {
      ctx.lineTo(...point)
    }
  }

  /**
   * @param delta Vector to move path by
   */
  moved(delta: Vector2D): SimplePath {
    return this.transformed((pt) => v.add(pt, delta))
  }

  scaled(scale: number): SimplePath {
    const c = this.centroid
    return this.transformed((p) => v.add(c, v.scale(v.subtract(p, c), scale)))
  }

  /** Replace the points in place and return this path. */
  transformPoints(transform: (point: Point2D) => Point2D): SimplePath {
    this.points = this.points.map(transform)
    return this
  }

  /**
   * Transform this path in place, keeping the last point equal to the first.
   * Use for closed paths when the transform can return different results
   * for the same input.
   */
  transformLoopedPoints(transform: (point: Point2D) => Point2D): SimplePath {
    this.points = this.points.map(transform)
    if (this.points.length)
      this.points[this.points.length - 1] = [...this.points[0]]
    return this
  }

  get reversed(): SimplePath {
    return new SimplePath(this.points.slice().reverse())
  }

  get centroid(): Point2D {
    return centroid(this.points)
  }

  /**
   * Split the path into triangular segments, around the centroid
   */
  get segmented(): SimplePath[] {
    if (this.points.length < 2)
      throw new RangeError("Must have at least 2 points")
    const c = this.centroid
    const n = this.points.length - 1
    const paths: SimplePath[] = []
    for (let i = 0; i < n; i++) {
      paths.push(
        SimplePath.withPoints([
          this.points[i],
          this.points[i + 1],
          c,
          this.points[i],
        ])
      )
    }
    return paths
  }

  /**
   * Split the path into triangular segments, around the centroid.
   * displaced by magnitude and scaled by scale
   */
  exploded(config: { magnitude?: number; scale?: number } = {}): SimplePath[] {
    const { magnitude = 1.2, scale = 1 } = config
    const c = this.centroid
    return this.segmented.map((segment) => {
      const scaled = segment.scaled(scale)
      const displacement = v.scale(
        v.subtract(scaled.centroid, c),
        magnitude - 1.0
      )
      return scaled.moved(displacement)
    })
  }

  /** Return a new path. Treat the input points as read-only in the callback. */
  transformed(transform: (point: Point2D) => Point2D): SimplePath {
    return new SimplePath(this.points.map(transform))
  }

  /** Return a new path with its final point set to the transformed first point. */
  transformedLooped(transform: (point: Point2D) => Point2D): SimplePath {
    return new SimplePath(this.points).transformLoopedPoints(transform)
  }

  withAppended(other: SimplePath): SimplePath {
    return new SimplePath(this.points.concat(other.points))
  }

  /**
   * Rotate a path about its centroid
   * @param angle radians as always
   */
  rotated(angle: number): SimplePath {
    const c = this.centroid
    return this.transformed((pt) => v.rotateAround(c, pt, angle))
  }

  subdivide(config: { m: number; n: number }): SimplePath[] {
    const { n, m } = config
    // Treat an explicit closing point as the first vertex, not an extra one.
    const first = this.points[0]
    const last = this.points.at(-1)
    const closed = first && last && first[0] === last[0] && first[1] === last[1]
    const end = closed ? this.points.length - 1 : this.points.length
    checkSubdivision(m, n, end)
    return [
      new SimplePath(this.points.slice(m, n + 1)).close(),
      new SimplePath([
        ...this.points.slice(n, end),
        ...this.points.slice(0, m + 1),
      ]).close(),
    ]
  }

  /**
   * Convert a simple path to a curved path
   * @param style
   */
  curvify(style: (i: number) => CurveConfig | null): Path {
    if (this.points.length < 2)
      throw new RangeError("Must have at least 2 points")
    const startAt = this.points[0]
    const path = Path.startAt(startAt)
    for (let i = 0; i < this.points.length - 1; i++) {
      const cs = style(i)
      if (cs) {
        path.addCurveTo(this.points[i + 1], cs)
      } else {
        path.addLineTo(this.points[i + 1])
      }
    }
    return path
  }

  /**
   * The total length of the path: the sum of the lengths of its segments.
   *
   * @example
   * ```ts
   * SimplePath.withPoints([[0, 0], [0.3, 0], [0.3, 0.4]]).length // 0.7
   * ```
   */
  get length(): number {
    return pairWise(this.points).reduce(
      (total, [a, b]) => total + v.distance(a, b),
      0
    )
  }

  /**
   * Which segment a proportion of the way along the path falls in, and how far
   * into that segment it is.
   */
  private locate(proportion: number): {
    from: Point2D
    to: Point2D
    t: number
  } {
    if (this.points.length === 0)
      throw new RangeError("Cannot sample a path with no points")
    if (this.points.length === 1)
      return { from: this.points[0], to: this.points[0], t: 0 }

    const edges = pairWise(this.points)
    const target = clamp({ from: 0, to: 1 }, proportion) * this.length

    let travelled = 0
    for (const [from, to] of edges) {
      const d = v.distance(from, to)
      // >= so a path of zero length still resolves to its first segment
      if (travelled + d >= target) {
        return { from, to, t: d === 0 ? 0 : (target - travelled) / d }
      }
      travelled += d
    }

    // only reachable through floating point drift right at the end of the path
    const [from, to] = edges[edges.length - 1]
    return { from, to, t: 1 }
  }

  /**
   * Returns a point at a proportion of the total path length.
   *
   * @param proportion Where along the path, 0 is the start and 1 the end.
   * Values outside that range are clamped.
   * @throws RangeError if the path has no points
   * @example
   * ```ts
   * const path = SimplePath.withPoints([[0, 0], [1, 0], [1, 1]])
   * path.pointAt(0.5) // [1, 0], the halfway point by distance
   * ```
   */
  pointAt(proportion: number): Point2D {
    const { from, to, t } = this.locate(proportion)
    return v.pointAlong(from, to, t)
  }

  /**
   * Returns the unit direction vector at a proportion of the path length.
   * Use `v.heading` to get its angle. A zero-length path returns [0, 0].
   *
   * @param proportion Where along the path, 0 is the start and 1 the end.
   * Values outside that range are clamped.
   * @throws RangeError if the path has no points
   * @example
   * ```ts
   * const path = SimplePath.withPoints([[0, 0], [1, 0]])
   * path.tangentAt(0.5) // [1, 0]
   * v.heading(path.tangentAt(0.5)) // 0
   * ```
   */
  tangentAt(proportion: number): Vector2D {
    const { from, to } = this.locate(proportion)
    return v.normalize(v.subtract(to, from))
  }

  /**
   * Returns n points spaced evenly by distance along the path.
   *
   * @param config.n Number of points (at least 1)
   * @param config.inclusive Whether to include the end point (default: true).
   * Pass false for a closed path, where the end is the start again.
   * @throws RangeError if the path has no points, or fewer than one point is asked for
   * @example
   * ```ts
   * // Ten circles spread evenly along a wiggly path
   * path.pointsAlong({ n: 10 }).forEach((at) => s.fill(new Circle({ at, r: 0.01 })))
   * ```
   */
  pointsAlong(config: { n: number; inclusive?: boolean }): Point2D[] {
    return evenProportions(config).map((proportion) => this.pointAt(proportion))
  }

  /**
   * Returns the smallest axis-aligned box containing all path points.
   * The result can be passed to `new Rect(...)`.
   *
   * @throws RangeError if the path has no points
   * @example
   * ```ts
   * const path = SimplePath.withPoints([[0.2, 0.3], [0.6, 0.1], [0.4, 0.9]])
   * path.boundingBox // { at: [0.2, 0.1], w: 0.4, h: 0.8 }
   *
   * // Outline whatever was drawn
   * s.draw(new Rect(path.boundingBox))
   * ```
   */
  get boundingBox(): { at: Point2D; w: number; h: number } {
    if (this.points.length === 0)
      throw new RangeError(
        "Cannot take the bounding box of a path with no points"
      )

    let [minX, minY] = this.points[0]
    let [maxX, maxY] = this.points[0]
    for (const [x, y] of this.points) {
      if (x < minX) minX = x
      if (x > maxX) maxX = x
      if (y < minY) minY = y
      if (y > maxY) maxY = y
    }

    return { at: [minX, minY], w: maxX - minX, h: maxY - minY }
  }

  /**
   * Returns the absolute signed area, treating the path as closed.
   * Regions traced in opposite directions cancel out in self-intersecting paths.
   *
   * @example
   * ```ts
   * SimplePath.withPoints([[0, 0], [1, 0], [1, 1], [0, 1]]).area // 1
   * ```
   */
  get area(): number {
    const n = this.points.length
    if (n < 3) return 0

    // the shoelace formula, over every edge including the closing one
    let total = 0
    for (let i = 0; i < n; i++) {
      const [x1, y1] = this.points[i]
      const [x2, y2] = this.points[(i + 1) % n]
      total += x1 * y2 - x2 * y1
    }
    return Math.abs(total) / 2
  }

  /**
   * Tests whether a point is inside the path, treating it as closed.
   * Points on the boundary may fall on either side due to floating-point rounding.
   *
   * @param point - The point to test
   * @example
   * ```ts
   * const square = SimplePath.withPoints([[0, 0], [1, 0], [1, 1], [0, 1]])
   * square.containsPoint([0.5, 0.5]) // true
   * square.containsPoint([1.5, 0.5]) // false
   *
   * // Fill a shape with dots
   * s.times(200, () => {
   *   const at = s.randomPoint()
   *   if (outline.containsPoint(at)) s.fill(new Circle({ at, r: 0.005 }))
   * })
   * ```
   */
  containsPoint([x, y]: Point2D): boolean {
    const n = this.points.length
    if (n < 3) return false

    // cast a ray to the right and count the edges it crosses: an odd number
    // means the point started inside
    let inside = false
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const [xI, yI] = this.points[i]
      const [xJ, yJ] = this.points[j]

      if (yI > y !== yJ > y && x < ((xJ - xI) * (y - yI)) / (yJ - yI) + xI) {
        inside = !inside
      }
    }
    return inside
  }

  /**
   * Returns a simplified copy using the Ramer-Douglas-Peucker algorithm.
   * Removed points lie within `tolerance` of the simplified path.
   * Larger tolerances reduce the point count and make curves more angular.
   *
   * @param config - Configuration
   * @param config.tolerance - Maximum distance of removed points from the
   * simplified line (default: 0.01, or 1% of the canvas width)
   * @throws RangeError if a negative tolerance is given
   * @example
   * ```ts
   * const wiggly = SimplePath.withPoints(points).chaikin({ n: 4 })
   * wiggly.simplified({ tolerance: 0.002 }) // same shape, fewer points
   * wiggly.simplified({ tolerance: 0.05 }) // angular, faceted version
   * ```
   */
  simplified(config: { tolerance?: number } = {}): SimplePath {
    const { tolerance = 0.01 } = config
    if (!Number.isFinite(tolerance) || tolerance < 0)
      throw new RangeError(`Tolerance must not be negative, was ${tolerance}`)
    if (this.points.length < 3) return new SimplePath(this.points.slice())

    const keep = (from: number, to: number): Point2D[] => {
      const a = this.points[from]
      const b = this.points[to]
      const line = v.subtract(b, a)
      const length = v.magnitude(line)

      let worst = 0
      let worstAt = from

      for (let i = from + 1; i < to; i++) {
        const offset = v.subtract(this.points[i], a)
        // where the line has no length every point is measured from its start
        const d =
          length === 0
            ? v.magnitude(offset)
            : Math.abs(v.cross(line, offset)) / length
        if (d > worst) {
          worst = d
          worstAt = i
        }
      }

      // All intermediate points are within tolerance.
      if (worst <= tolerance) return [a]
      return keep(from, worstAt).concat(keep(worstAt, to))
    }

    const points = keep(0, this.points.length - 1)
    points.push(this.points[this.points.length - 1])
    return new SimplePath(points)
  }

  /**
   * Returns the smallest convex polygon enclosing all path points, as a closed path.
   *
   * @throws RangeError if the path has no points
   * @example
   * ```ts
   * // Wrap a scattered cloud of points
   * const cloud = SimplePath.withPoints(s.build(s.times, 30, () => s.randomPoint()))
   * s.setFillColor(200, 60, 60, 0.3)
   * s.fill(cloud.convexHull)
   * ```
   */
  get convexHull(): SimplePath {
    if (this.points.length === 0)
      throw new RangeError(
        "Cannot take the convex hull of a path with no points"
      )
    return SimplePath.withPoints(convexHull(this.points)).close()
  }

  /**
   * Returns a parallel path with mitred corners.
   * Positive distances offset to the right of the direction of travel: downwards
   * for a line drawn left to right, or inwards for a clockwise outline.
   * Negative distances offset to the other side.
   *
   * `miterLimit` caps corner extensions at a multiple of the offset distance.
   * Large offsets and self-intersecting paths can produce loops.
   *
   * @param config - Configuration
   * @param config.distance - How far to move sideways, positive being a
   * quarter turn clockwise from the direction of travel
   * @param config.miterLimit - Maximum corner extension as a multiple of the
   * offset distance (default: 4)
   * @throws RangeError if the path has fewer than two distinct points, or the miter
   * limit is less than 1
   * @example
   * ```ts
   * // A ribbon either side of a wiggly line
   * const line = SimplePath.withPoints(points).chaikin({ n: 3 })
   * s.draw(line.offset({ distance: 0.02 }))
   * s.draw(line.offset({ distance: -0.02 }))
   *
   * // Contours inside a shape, each one a little further in
   * const outline = new Star({ at: s.meta.center, n: 5, r: 0.4 }).path
   * s.range({ from: 0, to: 0.1, n: 9 }, (d) => {
   *   s.draw(outline.offset({ distance: d }))
   * })
   * ```
   */
  offset(config: { distance: number; miterLimit?: number }): SimplePath {
    const { distance, miterLimit = 4 } = config
    if (!Number.isFinite(distance))
      throw new RangeError("Offset distance must be finite")
    if (!Number.isFinite(miterLimit) || miterLimit < 1)
      throw new RangeError(`Miter limit must be at least 1, was ${miterLimit}`)
    if (this.points.length < 2)
      throw new RangeError("Cannot offset a path with fewer than two points")

    const first = this.points[0]
    const last = this.points[this.points.length - 1]
    const looped = first[0] === last[0] && first[1] === last[1]

    // Remove repeated points before calculating segment directions.
    const points = (looped ? this.points.slice(0, -1) : this.points).filter(
      (point, i, all) => i === 0 || v.distance(point, all[i - 1]) > 0
    )
    if (points.length < 2)
      throw new RangeError("Cannot offset a path that goes nowhere")

    // the unit normal a quarter turn clockwise on screen from the direction of
    // travel
    const normalOf = (from: Point2D, to: Point2D): Vector2D => {
      const [tX, tY] = v.normalize(v.subtract(to, from))
      return [-tY, tX]
    }

    const normals = pairWise(points).map(([a, b]) => normalOf(a, b))
    if (looped) normals.push(normalOf(points[points.length - 1], points[0]))

    const shift = (into: Vector2D | null, outOf: Vector2D | null): Vector2D => {
      // the ends of an open path have only the one segment to go on
      if (!into) return v.scale(outOf as Vector2D, distance)
      if (!outOf) return v.scale(into, distance)

      const bisector = v.normalize(v.add(into, outOf))
      // how far along the bisector the offset segments actually meet
      const cos = v.dot(bisector, into)
      // the path doubles straight back on itself: there is no corner to mitre
      if (cos === 0) return v.scale(into, distance)

      return v.scale(bisector, distance * Math.min(1 / cos, miterLimit))
    }

    const offsetPoints = points.map((point, i) =>
      v.add(
        point,
        shift(
          i === 0
            ? looped
              ? normals[normals.length - 1]
              : null
            : normals[i - 1],
          i === points.length - 1 && !looped ? null : normals[i]
        )
      )
    )

    const path = SimplePath.withPoints(offsetPoints)
    return looped ? path.close() : path
  }

  get edges(): SimplePath[] {
    return pairWise(this.points).map((points) => SimplePath.withPoints(points))
  }
}

/**
 * A `SimplePath`, or anything that can produce one: `Line`, `Rect`,
 * `RegularPolygon`, `Star` and `Spiral` all expose a `path`.
 */
export type SimplePathLike = SimplePath | { path: SimplePath }

/**
 * The `SimplePath` of anything path-like.
 *
 * @example
 * ```ts
 * asSimplePath(new Star({ at: [0.5, 0.5], n: 5, r: 0.2 })).pointsAlong({ n: 20 })
 * ```
 */
export const asSimplePath = (path: SimplePathLike): SimplePath =>
  path instanceof SimplePath ? path : path.path
