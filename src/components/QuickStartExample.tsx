import { useEffect, useRef, useState } from "react"
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ClipboardDocumentIcon,
} from "@heroicons/react/24/outline"
import { draw } from "../firstSketch"

const button =
  "flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold bg-white text-slate-800 ring-1 ring-slate-300 hover:bg-slate-50 dark:bg-slate-800 dark:text-white dark:ring-slate-600 dark:hover:bg-slate-700"

function download(href: string, filename: string) {
  const link = document.createElement("a")
  link.href = href
  link.download = filename
  link.click()
}

async function downloadProject(source: string) {
  const { default: JSZip } = await import("jszip")
  const zip = new JSZip()
  zip.file(
    "index.html",
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>My Solandra sketch</title>
  </head>
  <body>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`
  )
  zip.file("src/main.ts", source)
  zip.file(
    "package.json",
    JSON.stringify(
      {
        name: "my-sketch",
        private: true,
        type: "module",
        scripts: { dev: "vite", build: "vite build" },
        dependencies: { solandra: "latest" },
        devDependencies: { vite: "^8.0.0" },
      },
      null,
      2
    )
  )
  zip.file(
    "README.md",
    "# My Solandra sketch\n\nWith Node.js 26, run `npm install`, then `npm run dev`. Open the local URL printed by Vite and edit `src/main.ts`.\n"
  )
  const url = URL.createObjectURL(await zip.generateAsync({ type: "blob" }))
  download(url, "my-sketch.zip")
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function QuickStartExample({ sketch }: { sketch: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [seed, setSeed] = useState(42)
  const [tiles, setTiles] = useState(8)
  const [status, setStatus] = useState("")
  const [copyStatus, setCopyStatus] = useState("")

  const source = `${sketch}
const canvas = document.createElement("canvas")
canvas.width = canvas.height = 800
canvas.style.maxWidth = "100%"
document.body.append(canvas)
draw(canvas, ${seed}, ${tiles})
`

  useEffect(() => {
    if (canvas.current) draw(canvas.current, seed, tiles)
    setCopyStatus("")
    setStatus("")
  }, [seed, tiles])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source)
      setCopyStatus("Copied")
    } catch {
      setCopyStatus("Select and copy the code below.")
    }
  }

  return (
    <>
      <div className="grid @2xl:grid-cols-[minmax(0,1.2fr)_minmax(16rem,1fr)] gap-6 items-center mb-6">
        <canvas
          ref={canvas}
          width={800}
          height={800}
          role="img"
          aria-label={`A grid of ${tiles} by ${tiles} two-colour circles, seed ${seed}`}
          className="w-full max-w-md mx-auto rounded-xl shadow-sm"
        />
        <div data-interactive="" className="grid gap-5 print:hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold">
              Seed <output className="tabular-nums">{seed}</output>
            </span>
            <button
              type="button"
              className={button}
              onClick={() => setSeed(seed + 1)}
            >
              <ArrowPathIcon className="size-4" />
              Next seed
            </button>
          </div>
          <label className="grid gap-2 font-semibold">
            <span className="flex justify-between">
              Tiles per side <span className="tabular-nums">{tiles}</span>
            </span>
            <input
              type="range"
              min="3"
              max="16"
              value={tiles}
              onChange={(e) => setTiles(e.target.valueAsNumber)}
              className="w-full accent-emerald-700 dark:accent-emerald-400"
            />
          </label>
          <div className="flex gap-3">
            <button
              type="button"
              className={button}
              onClick={() => {
                setSeed(42)
                setTiles(8)
              }}
            >
              Reset
            </button>
            <button
              type="button"
              className={button}
              onClick={() => {
                if (canvas.current)
                  download(
                    canvas.current.toDataURL(),
                    `solandra-${seed}-${tiles}.png`
                  )
              }}
            >
              <ArrowDownTrayIcon className="size-4" />
              Save PNG
            </button>
          </div>
          <div className="border-t border-slate-300 dark:border-slate-700 pt-5">
            <button
              type="button"
              className="flex items-center justify-center gap-2 rounded-lg px-4 py-3 bg-emerald-700 text-white font-semibold hover:bg-emerald-800 w-full"
              onClick={() =>
                downloadProject(source).catch(() =>
                  setStatus("Download failed. Copy the code below instead.")
                )
              }
            >
              <ArrowDownTrayIcon className="size-5" />
              Download project
            </button>
            <div
              className="text-sm mt-2 text-center text-slate-600 dark:text-slate-300"
              role="status"
            >
              {status || "Vite + TypeScript · ZIP with your settings"}
            </div>
          </div>
        </div>
      </div>

      <h2>Run it locally</h2>
      <p>
        Choose <strong>Download project</strong> in the{" "}
        <a href="https://solandra.amimetic.co.uk/docs/quickstart">
          interactive guide
        </a>
        . With <a href="https://nodejs.org/">Node.js 26</a> installed, unzip the
        project and run these commands in the folder containing{" "}
        <code>package.json</code>.
      </p>
      <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg">
        <code className="p-0">{"npm install\nnpm run dev"}</code>
      </pre>
      <p className="mt-4">
        Open the local URL printed by Vite. Edit <code>src/main.ts</code> and
        save to redraw. Try replacing the three hues <code>[8, 40, 168]</code>{" "}
        with <code>[210, 265, 320]</code>.
      </p>
      <h2>Use your own project</h2>
      <p>
        In a browser project with a bundler, run{" "}
        <code>npm install solandra</code> or <code>pnpm add solandra</code>.
        Paste this into your TypeScript entry file. The last line sets the seed
        and the number of tiles per side. For JavaScript, change the function
        signature to <code>export function draw(canvas, seed, tiles)</code>.
      </p>
      <div className="rounded-lg overflow-hidden bg-slate-900 text-slate-100">
        <div
          data-interactive=""
          className="flex flex-wrap items-center justify-between px-4 py-3 gap-2 border-b border-slate-700 print:hidden"
        >
          <span className="font-mono text-sm">src/main.ts</span>
          <span role="status" className="text-sm ml-auto">
            {copyStatus}
          </span>
          <button
            type="button"
            className="flex gap-2 items-center rounded px-2 py-1 text-sm font-semibold hover:bg-slate-700"
            onClick={copy}
          >
            <ClipboardDocumentIcon className="size-4" />
            Copy code
          </button>
        </div>
        <pre tabIndex={0} className="p-4 overflow-auto text-sm leading-relaxed">
          <code className="p-0">{source}</code>
        </pre>
      </div>
    </>
  )
}
