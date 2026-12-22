// A blob worker created on the main page would inherit access to site data.
// Instead create it in an opaque origin with a deny-by-default CSP. Only this
// fixed bootstrap runs in the iframe. Sketch text never goes into HTML.
export type AssetLoader = () => Promise<Record<string, Blob>>

function bootstrap(python: boolean) {
  const nonce = crypto.getRandomValues(new Uint32Array(4)).join("-")
  return `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'${python ? " blob: 'wasm-unsafe-eval'" : ""}; worker-src blob:; base-uri 'none'; form-action 'none'">
<script nonce="${nonce}">
window.onmessage = ({ source, data, ports }) => {
  if (source !== parent) return
  window.onmessage = null
  const [control, frames] = ports
  const url = URL.createObjectURL(new Blob([data.script], { type: "text/javascript" }))
  const worker = new Worker(url)
  URL.revokeObjectURL(url)
  worker.onerror = event => {
    event.preventDefault()
    control.postMessage({ message: event.message || "Unable to start the sketch worker.", line: event.lineno })
  }
  worker.postMessage(data.settings, [frames])
  control.onmessage = () => worker.terminate()
  window.onpagehide = () => worker.terminate()
}
</script>`
}

type Sketch = {
  canvas: HTMLCanvasElement
  code: string
  seed: number
  time: { current: number }
  playing: boolean
  onStatus: (status: string | null, error?: string) => void
}

// JavaScript runs in a fresh worker each time. Python keeps the interpreter
// warm until the editor unmounts or a frame must be interrupted.
export function createRenderer(runtime: string, loadAssets?: AssetLoader) {
  let session: ReturnType<typeof open> | undefined
  let active: Sketch | undefined
  let rendering: Sketch | undefined
  let timer: number
  let raf: number
  let previous: number | undefined

  function dispose() {
    clearTimeout(timer)
    cancelAnimationFrame(raf)
    session?.close()
    session = undefined
    rendering = undefined
    active = undefined
  }

  function fail(message: string) {
    active?.onStatus(null, message)
    dispose()
  }

  function requestFrame() {
    if (!session || !active || rendering) return
    const { code, seed, canvas, time } = active
    rendering = active
    timer = window.setTimeout(() => {
      if (active && active !== rendering) {
        const latest = active
        dispose()
        run(latest)
      } else {
        fail("Sketch stopped after 3 seconds. Check for an infinite loop.")
      }
    }, 3000)
    session.port.postMessage(
      loadAssets
        ? { code, seed, w: canvas.width, h: canvas.height, time: time.current }
        : time.current
    )
  }

  function receive(data: unknown) {
    if (!session) return
    clearTimeout(timer)
    if (loadAssets && !session.ready && data === "ready") {
      session.ready = true
      active?.onStatus("Rendering…")
      requestFrame()
      return
    }
    // A new run can supersede a frame while Python is still rendering.
    const stale = rendering && rendering !== active
    rendering = undefined
    if (stale) {
      if (data instanceof ImageBitmap) data.close()
      requestFrame()
      return
    }
    if (typeof data === "string" && loadAssets) {
      if (!session.ready) fail(data.slice(0, 1000))
      else active?.onStatus(null, data.slice(0, 1000))
      return
    }
    if (!active) return
    const { canvas, time, playing, onStatus } = active
    if (
      !(data instanceof ImageBitmap) ||
      data.width !== canvas.width ||
      data.height !== canvas.height
    ) {
      fail("Invalid sketch output.")
      return
    }
    const ctx = canvas.getContext("2d")!
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(data, 0, 0)
    data.close()
    if (previous === undefined) {
      onStatus(null)
      previous = performance.now()
    }
    if (!playing) {
      if (!loadAssets) dispose()
      return
    }
    raf = requestAnimationFrame((now) => {
      time.current += Math.min(0.1, Math.max(0, now - previous!) / 1000)
      previous = now
      requestFrame()
    })
  }

  function open({ canvas, seed, code }: Sketch) {
    const frame = document.createElement("iframe")
    frame.hidden = true
    frame.sandbox.add("allow-scripts")
    frame.referrerPolicy = "no-referrer"
    frame.srcdoc = bootstrap(!!loadAssets)
    const control = new MessageChannel()
    const frames = new MessageChannel()
    const port = frames.port1
    control.port1.onmessage = ({ data }) => {
      if (session?.port !== port) return
      const line = loadAssets ? 0 : data.line - (runtime.split("\n").length - 1)
      const message = String(data.message).slice(0, 500)
      fail(line > 0 ? `Line ${line} · ${message}` : message)
    }
    port.onmessage = ({ data }) => {
      if (session?.port === port) receive(data)
    }
    frame.onload = async () => {
      try {
        const assets = await loadAssets?.()
        if (session?.port !== port) return
        frame.contentWindow!.postMessage(
          {
            script: assets ? runtime : runtime + code + "\n} })",
            settings: assets
              ? { assets }
              : { w: canvas.width, h: canvas.height, seed },
          },
          "*",
          [control.port2, frames.port2]
        )
      } catch (error) {
        if (session?.port === port) fail(String(error))
      }
    }
    document.body.append(frame)
    if (loadAssets) {
      timer = window.setTimeout(
        () => fail("Python took too long to start. Run again to retry."),
        30000
      )
    }
    return {
      port,
      ready: !loadAssets,
      close() {
        control.port1.postMessage("stop")
        control.port1.close()
        port.close()
        frame.remove()
      },
    }
  }

  function run(sketch: Sketch) {
    active = sketch
    previous = undefined
    session ??= open(sketch)
    sketch.onStatus(session.ready ? "Rendering…" : "Starting Python…")
    if (session.ready) requestFrame()
    return () => {
      cancelAnimationFrame(raf)
      active = undefined
      if (!loadAssets) dispose()
    }
  }
  return { run, dispose }
}
