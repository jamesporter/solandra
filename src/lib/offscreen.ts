/** Shared by the 2D and WebGL renderers. Check support only when called. */
export function createOffscreenCanvas(w: number, h: number): OffscreenCanvas {
  for (const dimension of [w, h]) {
    if (
      !Number.isInteger(dimension) ||
      dimension < 1 ||
      dimension > 0xffffffff
    ) {
      throw new RangeError(
        "Offscreen dimensions must be positive 32-bit integers"
      )
    }
  }
  if (typeof OffscreenCanvas === "undefined") {
    throw new Error("This environment does not support OffscreenCanvas")
  }
  return new OffscreenCanvas(w, h)
}
