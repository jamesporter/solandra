import { Point2D } from "../types/sol.js"
import { Traceable } from "./index.js"
/**
 * Hatching in a circle around a point, with a radius and delta between lines
 */
export class Hatching implements Traceable {
  constructor(
    private config: {
      at: Point2D
      r: number
      a: number
      delta: number
    }
  ) {
    if (!Number.isFinite(config.delta) || config.delta <= 0) {
      throw new RangeError("Hatching delta must be finite and positive")
    }
  }
  traceIn = (ctx: CanvasRenderingContext2D) => {
    const {
      at: [x, y],
      r,
      a,
      delta,
    } = this.config
    const pairs = Math.floor(r / delta)
    if (!Number.isSafeInteger(pairs)) {
      throw new RangeError("Invalid number of hatch lines")
    }
    const rca = r * Math.cos(a - Math.PI / 2)
    const rsa = r * Math.sin(a - Math.PI / 2)
    const dX = Math.cos(a)
    const dY = Math.sin(a)
    ctx.moveTo(x - rca, y - rsa)
    ctx.lineTo(x + rca, y + rsa)
    for (let i = 1; i <= pairs; i++) {
      const perpOffset = Math.min(i * delta, r)
      const [sX, sY] = [perpOffset * dX, perpOffset * dY]
      const rl = Math.sqrt(1 - (perpOffset / r) ** 2)
      ctx.moveTo(x + sX - rl * rca, y + sY - rl * rsa)
      ctx.lineTo(x + sX + rl * rca, y + sY + rl * rsa)
      ctx.moveTo(x - sX - rl * rca, y - sY - rl * rsa)
      ctx.lineTo(x - sX + rl * rca, y - sY + rl * rsa)
    }
  }
}
