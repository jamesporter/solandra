import * as api from "../lib"

export { api }

// Bundled as a standalone classic worker. The page only ever receives pixels.
export function start(draw: (p: api.SCanvas, s: api.SCanvas) => void) {
  for (const name of ["Worker", "SharedWorker"]) {
    Object.defineProperty(globalThis, name, { value: undefined })
  }

  self.onmessage = ({ data, ports }) => {
    const [port] = ports
    const { w, h, seed } = data
    port.onmessage = ({ data: time }) => {
      const bitmap = api.render({
        w,
        h,
        seed,
        time,
        sketch: (p) => draw(p, p),
      })
      port.postMessage(bitmap, [bitmap])
    }
  }
}
