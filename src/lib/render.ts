import SCanvas from "./sCanvas.js"
import { Sketch } from "./types/sol.js"
import { createOffscreenCanvas } from "./offscreen.js"

/** Render a sketch to a new ImageBitmap. Sizes are in pixels. Close the bitmap after use. */
export function render({
  w = 2048,
  h = 2048,
  sketch,
  seed = 0,
  time = 0,
}: {
  w?: number
  h?: number
  seed?: number
  sketch: Sketch
  time?: number
}): ImageBitmap {
  const offscreen = createOffscreenCanvas(w, h)

  const ctx = offscreen.getContext("2d")
  if (!ctx) throw new Error("render requires an OffscreenCanvas 2D context")

  const sC = new SCanvas(
    ctx as unknown as CanvasRenderingContext2D,
    {
      width: w,
      height: h,
    },
    seed,
    time
  )

  sketch(sC)

  return offscreen.transferToImageBitmap()
}
