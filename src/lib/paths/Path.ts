import { checkSubdivision } from "../validation.js"
import { Traceable } from "./index.js"
import { Point2D, Vector2D } from "../types/sol.js"
import v from "../vectors.js"
import { centroid } from "../util.js"

type PathEdge =
  | { kind: "line"; from: Point2D; to: Point2D }
  | {
      kind: "cubic"
      from: Point2D
      to: Point2D
      control1: Point2D
      control2: Point2D
    }

export type CurveConfig = {
  /** Which side of the line the curve bulges towards */
  polarity?: 1 | -1
  curveSize?: number
  curveAngle?: number
  bulbousness?: number
  twist?: number
}

export class Path implements Traceable {
  private currentPoint: Point2D
  private edges: PathEdge[] = []

  private constructor(startPoint: Point2D) {
    this.currentPoint = startPoint
  }

  static startAt(point: Point2D): Path {
    return new Path(point)
  }

  /**
   * Append a line in place and return this path.
   */
  addLineTo = (point: Point2D): Path => {
    this.edges.push({
      kind: "line",
      from: this.currentPoint,
      to: point,
    })
    this.currentPoint = point
    return this
  }

  /**
   * Append a curve in place and return this path.
   */
  addCurve = (config: CurveConfig & { to: Point2D }): Path => {
    const { to, ...other } = config
    return this.addCurveTo(to, other)
  }

  /**
   * Append a curve in place and return this path.
   * Use addCurve to pass the target and settings in one object.
   */
  addCurveTo = (point: Point2D, config: CurveConfig = {}): Path => {
    const { curveSize = 1, bulbousness = 1, curveAngle = 0, twist = 0 } = config
    const polarity = config.polarity ?? 1

    const u = v.subtract(point, this.currentPoint)
    const d = v.magnitude(u)
    const m = v.add(this.currentPoint, v.scale(u, 0.5))
    const perp = v.normalize(v.rotate(u, -Math.PI / 2))
    const rotatedPerp = v.rotate(perp, curveAngle)
    const controlMid = v.add(
      m,
      v.scale(rotatedPerp, curveSize * polarity * d * 0.5)
    )
    const perpOfRot = v.normalize(v.rotate(rotatedPerp, -Math.PI / 2 - twist))

    const control1 = v.add(
      controlMid,
      v.scale(perpOfRot, (bulbousness * d) / 2)
    )
    const control2 = v.add(
      controlMid,
      v.scale(perpOfRot, (-bulbousness * d) / 2)
    )

    this.edges.push({
      kind: "cubic",
      control1,
      control2,
      to: point,
      from: this.currentPoint,
    })
    this.currentPoint = point
    return this
  }

  /**
   * @param delta Vector to move path by
   */
  moved(delta: Vector2D): Path {
    return this.transformed((pt) => v.add(pt, delta))
  }

  /**
   * Scale a path around its (vertex-wise) centroid
   * @param scale
   */
  scaled(scale: number): Path {
    const c = this.centroid
    return this.transformed((p) => v.add(c, v.scale(v.subtract(p, c), scale)))
  }

  /** Return a new path tracing all edges in the opposite order and direction. */
  get reversed(): Path {
    const newPath = new Path(this.edges[0]?.from ?? this.currentPoint)
    const newEdges = this.edges.map((e: PathEdge): PathEdge => {
      switch (e.kind) {
        case "line":
          return { kind: "line", from: e.to, to: e.from }
        case "cubic":
          return {
            kind: "cubic",
            from: e.to,
            to: e.from,
            control1: e.control2,
            control2: e.control1,
          }
      }
    })
    newPath.edges = newEdges.reverse()
    return newPath
  }

  /**
   * Vertex-wise centroid
   */
  get centroid(): Point2D {
    return centroid([...this.edges.map((e) => e.from), this.currentPoint])
  }

  /**
   * Split the path into triangular segments, around the centroid
   */
  get segmented(): Path[] {
    if (this.edges.length < 2)
      throw new RangeError("Must have at least 2 edges")
    const c = this.centroid
    const paths: Path[] = []
    for (let e of this.edges) {
      const newPath = new Path(e.to)
      newPath.edges = [e]
      newPath.addLineTo(c)
      newPath.addLineTo(e.from)
      paths.push(newPath)
    }
    return paths
  }

  /**
   * Split the path into triangular segments, around the centroid.
   * displaced by magnitude and scaled by scale
   */
  exploded(config: { magnitude?: number; scale?: number } = {}): Path[] {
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

  /** Return a new path, transforming each shared vertex once. */
  transformed(transform: (point: Point2D) => Point2D): Path {
    const newPath = new Path(
      transform(this.edges[0]?.from ?? this.currentPoint)
    )
    for (const edge of this.edges) {
      const from = newPath.currentPoint
      const to = transform(edge.to)
      if (edge.kind === "line") {
        newPath.addLineTo(to)
      } else {
        newPath.edges.push({
          kind: "cubic",
          from,
          to,
          control1: transform(edge.control1),
          control2: transform(edge.control2),
        })
        newPath.currentPoint = to
      }
    }
    return newPath
  }

  /** Return a transformed copy with the closing point set to its first vertex. */
  transformedLooped(transform: (point: Point2D) => Point2D): Path {
    const newPath = this.transformed(transform)

    if (newPath.edges.length === 0) return newPath
    const lastEdge = newPath.edges[newPath.edges.length - 1]
    const firstEdge = newPath.edges[0]

    // ensure loops even if transform were non deterministic
    lastEdge.to = [...firstEdge.from]
    newPath.currentPoint = lastEdge.to

    return newPath
  }

  /**
   * Rotate a path about its vertex-wise centroid
   * @param angle radians as always
   */
  rotated(angle: number): Path {
    const c = this.centroid
    return this.transformed((pt) => v.rotateAround(c, pt, angle))
  }

  /**
   * Split a path into two, supply a curve configuration to split with a curve
   * otherwise will be split with a straight line.
   * @param config
   */
  subdivide(config: { m: number; n: number; curve?: CurveConfig }): Path[] {
    const { n, m } = config
    checkSubdivision(m, n, this.edges.length)
    const es1 = this.edges.slice(m, n)
    const es2 = [...this.edges.slice(n), ...this.edges.slice(0, m)]

    if (config.curve) {
      const path1 = new Path(es1[es1.length - 1].to)
      const path2 = new Path(es2[es2.length - 1].to)

      path1.edges = es1
      path2.edges = es2

      const polarity: 1 | -1 = config.curve.polarity ?? 1

      path1.addCurveTo(es1[0].from, config.curve)
      path2.addCurveTo(es2[0].from, {
        ...config.curve,
        polarity: -polarity as 1 | -1,
      })

      return [path1, path2]
    } else {
      es1.push({ to: es1[0].from, from: es1[es1.length - 1].to, kind: "line" })
      es2.push({ to: es2[0].from, from: es2[es2.length - 1].to, kind: "line" })
      const path1 = new Path(es1[es1.length - 1].to)
      path1.edges = es1
      const path2 = new Path(es2[es2.length - 1].to)
      path2.edges = es2

      return [path1, path2]
    }
  }

  traceIn = (ctx: CanvasRenderingContext2D) => {
    if (this.edges.length === 0) return
    const { from } = this.edges[0]
    ctx.moveTo(...from)
    for (let edge of this.edges) {
      switch (edge.kind) {
        case "line":
          ctx.lineTo(...edge.to)
          break
        case "cubic": {
          const { to, control1, control2 } = edge
          ctx.bezierCurveTo(
            control1[0],
            control1[1],
            control2[0],
            control2[1],
            to[0],
            to[1]
          )
          break
        }
      }
    }
  }
}
