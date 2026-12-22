import type { loadPyodide } from "pyodide"
import * as solandra from "../../lib"
import type { Assets } from "./assets"
import wrapper from "./solandra.py"

async function loadModule(script: Blob) {
  const url = URL.createObjectURL(
    new Blob([script], { type: "text/javascript" })
  )
  try {
    return await import(url)
  } finally {
    URL.revokeObjectURL(url)
  }
}

async function startPython(assets: Assets) {
  const [loader, asm] = await Promise.all([
    loadModule(assets.loaderJS),
    loadModule(assets.asmJS),
  ])
  const load: typeof loadPyodide = loader.loadPyodide

  // Pyodide asks fetch for its Wasm and standard library. Respond only with
  // bytes supplied by the parent. The worker's CSP blocks network requests.
  const indexURL = "https://pyodide.invalid/"
  const originalFetch = self.fetch
  self.fetch = async (input) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url
    switch (url) {
      case indexURL + "pyodide.asm.wasm":
        return new Response(assets.binary, {
          headers: { "Content-Type": "application/wasm" },
        })
      case indexURL + "python_stdlib.zip":
        return new Response(assets.library)
      default:
        throw new Error("Network access is disabled")
    }
  }
  try {
    const py = await load({
      indexURL,
      createPyodideModule: asm.default,
      lockFileContents: await assets.lockfile.text(),
      jsglobals: { Object },
    })
    py.registerJsModule("_solandra", solandra)
    py.FS.writeFile("/home/pyodide/solandra.py", wrapper)
    return py
  } finally {
    self.fetch = originalFetch
  }
}

for (const name of ["Worker", "SharedWorker"]) {
  Object.defineProperty(globalThis, name, { value: undefined })
}

self.onmessage = async ({ data, ports }) => {
  const [port] = ports
  const { assets } = data
  function report(error: unknown) {
    const text = error instanceof Error ? error.message : String(error)
    const line = [...text.matchAll(/File "sketch.py", line (\d+)/g)].at(-1)
    port.postMessage(
      line
        ? `Line ${line[1]} · ${text.trim().split("\n").at(-1)}`
        : text.slice(-700)
    )
  }
  try {
    const py = await startPython(assets)
    const prepare = py.runPython("from solandra import prepare\nprepare")
    type Draw = ((p: solandra.SCanvas) => void) & { destroy(): void }
    let cached: { code: string; draw: Draw } | undefined
    port.onmessage = ({ data: { code, time, w, h, seed } }) => {
      try {
        if (!cached || cached.code !== code) {
          const draw = prepare(code)
          cached?.draw.destroy()
          cached = { code, draw }
        }
        const bitmap = solandra.render({
          w,
          h,
          seed,
          time,
          sketch: cached.draw,
        })
        port.postMessage(bitmap, [bitmap])
      } catch (error) {
        report(error)
      }
    }
    port.postMessage("ready")
  } catch (error) {
    report(error)
  }
}
