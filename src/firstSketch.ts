import { Arc, Circle, SCanvas } from "./lib"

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
