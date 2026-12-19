import { checkCount, checkPositive } from "../validation.js"
import { Traceable } from "./index.js"
import { Point2D } from "../types/sol.js"
import v from "../vectors.js"
import { SimplePath } from "./SimplePath.js"

export class Spiral implements Traceable {
  path: SimplePath

  constructor({
    at,
    a: sA = 0,
    l,
    n,
    rate = 0.005,
  }: {
    at: Point2D
    a?: number
    l: number
    n: number
    rate?: number
  }) {
    checkCount(n)
    checkPositive(l, "segment length")
    this.path = SimplePath.withPoints([])
    let a = sA
    let r = l
    this.path.addPoint(v.add(at, [r * Math.cos(a), r * Math.sin(a)]))
    for (let i = 0; i < n; i++) {
      const dA = 2 * Math.asin(l / (r * 2))
      r += rate * dA
      a += dA
      this.path.addPoint(v.add(at, [r * Math.cos(a), r * Math.sin(a)]))
    }
  }

  traceIn(ctx: CanvasRenderingContext2D) {
    this.path.traceIn(ctx)
  }
}
