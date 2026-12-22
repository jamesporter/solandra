// A blob worker created on the main page would inherit access to site data.
// Instead create it in an opaque origin with a deny-by-default CSP. Only this
// fixed bootstrap runs in the iframe. Sketch text never goes into HTML.
function bootstrap() {
  const nonce = crypto.getRandomValues(new Uint32Array(4)).join("-")
  return `<!doctype html>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; worker-src blob:; base-uri 'none'; form-action 'none'">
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
    control.postMessage({ message: event.message, line: event.lineno })
  }
  worker.postMessage(data.settings, [frames])
  control.onmessage = () => worker.terminate()
  window.onpagehide = () => worker.terminate()
}
</script>`
}

export function renderSketch({
  canvas,
  runtime,
  code,
  seed,
  time,
  playing,
  onStatus,
}: {
  canvas: HTMLCanvasElement
  runtime: string
  code: string
  seed: number
  time: { current: number }
  playing: boolean
  onStatus: (error: string | null) => void
}) {
  const frame = document.createElement("iframe")
  frame.hidden = true
  frame.sandbox.add("allow-scripts")
  frame.referrerPolicy = "no-referrer"
  frame.srcdoc = bootstrap()
  const control = new MessageChannel()
  const frames = new MessageChannel()
  let timer: number
  let raf: number
  let stopped = false

  function stop() {
    stopped = true
    clearTimeout(timer)
    cancelAnimationFrame(raf)
    control.port1.postMessage("stop")
    control.port1.close()
    frames.port1.close()
    frame.remove()
  }
  function fail(message: string) {
    if (stopped) return
    stop()
    onStatus(message)
  }
  function deadline() {
    return window.setTimeout(
      () => fail("Sketch stopped after 3 seconds. Check for an infinite loop."),
      3000
    )
  }
  timer = deadline()
  control.port1.onmessage = ({ data }) => {
    const line = data.line - (runtime.split("\n").length - 1)
    const message = String(data.message).slice(0, 500)
    fail(line > 0 ? `Line ${line} · ${message}` : message)
  }
  const w = canvas.width
  const h = canvas.height
  frame.onload = () => {
    if (stopped) return
    frame.contentWindow!.postMessage(
      { script: runtime + code + "\n} })", settings: { w, h, seed } },
      "*",
      [control.port2, frames.port2]
    )
    frames.port1.postMessage(time.current)
  }

  let previous: number | undefined
  frames.port1.onmessage = ({ data }) => {
    if (stopped) return
    clearTimeout(timer)
    if (
      !(data instanceof ImageBitmap) ||
      data.width !== w ||
      data.height !== h
    ) {
      fail("Invalid sketch output.")
      return
    }
    const ctx = canvas.getContext("2d")!
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(data, 0, 0)
    data.close()
    if (previous === undefined) {
      onStatus(null)
      previous = performance.now()
    }
    if (!playing) return stop()
    // Backpressure: request only one frame at a time, even for slow sketches.
    raf = requestAnimationFrame((now) => {
      timer = deadline()
      time.current += Math.min(0.1, Math.max(0, now - previous!) / 1000)
      previous = now
      frames.port1.postMessage(time.current)
    })
  }
  document.body.append(frame)
  return stop
}
