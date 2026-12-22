import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import {
  ArrowDownTrayIcon,
  ArrowPathIcon,
  ArrowUpRightIcon,
  ArrowUturnLeftIcon,
  CheckIcon,
  ChevronDownIcon,
  DocumentDuplicateIcon,
  MinusIcon,
  PhotoIcon,
} from "@heroicons/react/24/outline"
import { PlayIcon, PauseIcon } from "@heroicons/react/20/solid"
import { Logo } from "../components/Logo"
import { useIsApple } from "../components/CommandMenu"
import { aspectRatioChoices } from "../config"
import { createRenderer } from "./sandbox"
import type { Extension } from "@codemirror/state"
import type { AssetLoader } from "./sandbox"
import Code from "./Code"
import Examples, { type Example } from "./Examples"
import styles from "./Editor.module.css"

const layouts = ["Code only", "Split view", "Sketch only"] as const
type Layout = (typeof layouts)[number] | "Collapsed"

export default function Editor({
  runtime,
  syntax,
  language,
  examples,
  initial = examples[0],
  loadAssets,
}: {
  runtime: string
  language: "JavaScript" | "Python"
  syntax: Extension
  examples: Example[]
  initial?: Example
  loadAssets?: AssetLoader
}) {
  const python = language === "Python"
  const apple = useIsApple()
  const [layout, setLayout] = useState<Layout>("Split view")
  const [split, setSplit] = useState(46)
  const [example, setExample] = useState(initial)
  const [revision, setRevision] = useState(0)
  const [draft, setDraft] = useState(initial.code)
  const [execution, setExecution] = useState({ code: initial.code })
  const [auto, setAuto] = useState(true)
  const [seed, setSeed] = useState(1)
  const [ratio, setRatio] = useState(1)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState<string | null>("Rendering…")
  const [error, setError] = useState("")
  const [cursor, setCursor] = useState("Ln 1, Col 1")
  const [copyLabel, setCopyLabel] = useState("Copy code")
  const time = useRef(0)
  const canvas = useRef<HTMLCanvasElement>(null)
  const workspace = useRef<HTMLDivElement>(null)
  const current = useRef(initial.code)
  const run = useCallback(() => {
    time.current = 0
    setExecution({ code: current.current })
  }, [])
  const change = useCallback((code: string) => {
    current.current = code
    setDraft(code)
  }, [])

  const codeVisible = layout === "Code only" || layout === "Split view"
  const sketchVisible = layout === "Sketch only" || layout === "Split view"
  const pending = draft !== execution.code
  const width = 1200
  const height = Math.round(width / ratio)

  function load(item: Example) {
    if (
      draft !== example.code &&
      !window.confirm("Discard your edits to this sketch?")
    )
      return
    setExample(item)
    setRevision((value) => value + 1)
    setCursor("Ln 1, Col 1")
    setPlaying(false)
    setSeed(1)
    change(item.code)
    run()
    if (layout === "Collapsed") setLayout("Split view")
  }

  useEffect(() => {
    if (!auto || !pending) return
    const timer = setTimeout(run, 400)
    return () => clearTimeout(timer)
  }, [auto, pending, draft, run])

  const renderer = useRef<ReturnType<typeof createRenderer> | null>(null)
  useEffect(() => {
    const instance = createRenderer(runtime, loadAssets)
    renderer.current = instance
    return instance.dispose
  }, [runtime, loadAssets])

  useEffect(
    () =>
      renderer.current!.run({
        canvas: canvas.current!,
        code: execution.code,
        seed,
        time,
        playing: playing && sketchVisible,
        onStatus(status, message) {
          setError(message ?? "")
          setStatus(status)
        },
      }),
    [execution, seed, ratio, playing, sketchVisible, runtime, loadAssets]
  )

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft)
      setCopyLabel("Copied")
    } catch {
      setCopyLabel("Copy failed")
    }
    setTimeout(() => setCopyLabel("Copy code"), 1800)
  }

  function download() {
    const link = document.createElement("a")
    link.href = canvas.current!.toDataURL()
    link.download = `${example.name}.png`
    link.click()
  }

  function resize(value: number) {
    setSplit(Math.max(20, Math.min(80, value)))
  }

  return (
    <main className={styles.editor}>
      <header className={styles.bar}>
        <Link href="/" className={styles.brand} aria-label="Solandra home">
          <Logo />
          <span>Solandra</span>
        </Link>
        <h1>{python ? "Python" : "Editor"}</h1>
        <Examples examples={examples} selected={example} choose={load} />
        <div className={styles.layouts} role="group" aria-label="Layout">
          {layouts.map((mode, i) => (
            <button
              key={mode}
              title={mode}
              aria-label={mode}
              aria-pressed={layout === mode}
              onClick={() => setLayout(mode)}
            >
              <svg
                viewBox="0 0 22 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden="true"
              >
                <rect x="1.5" y="1.5" width="19" height="15" rx="2.5" />
                {i === 1 ? (
                  <path d="M11 2v14" />
                ) : (
                  <rect
                    x={i === 0 ? 4 : 12}
                    y="4"
                    width="6"
                    height="10"
                    rx="0.8"
                    fill="currentColor"
                    stroke="none"
                  />
                )}
              </svg>
            </button>
          ))}
        </div>
        <a
          href={python ? "/docs/python" : "/docs/introduction"}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.docs}
        >
          Docs <ArrowUpRightIcon />
        </a>
        <button
          className={styles.auto}
          role="switch"
          aria-checked={auto}
          aria-label="Auto-run"
          onClick={() => setAuto(!auto)}
        >
          <span>Auto-run</span>
          <i />
        </button>
        <button
          className={styles.run}
          onClick={run}
          aria-label="Run sketch"
          title="Run sketch (Ctrl or ⌘ + Enter)"
        >
          <PlayIcon /> Run <kbd>{apple ? "⌘" : "Ctrl"} ↵</kbd>
        </button>
      </header>

      <div
        ref={workspace}
        className={styles.workspace}
        style={{
          gridTemplateColumns:
            layout === "Split view" ? `${split}% 1fr` : "1fr",
        }}
      >
        <section
          className={styles.panel}
          hidden={!codeVisible}
          aria-label="Code"
        >
          <div className={styles.toolbar}>
            <h2 className={styles.filename}>
              {python ? (
                <>
                  <span className={styles.python}>Py</span>sketch.py
                </>
              ) : (
                <>
                  <span>JS</span>sketch.js
                </>
              )}
            </h2>
            <div className={styles.spacer} />
            {copyLabel !== "Copy code" && (
              <small role="status">{copyLabel}</small>
            )}
            <button
              title="Reset code"
              aria-label="Reset code"
              onClick={() => load(example)}
            >
              <ArrowUturnLeftIcon />
            </button>
            <button title={copyLabel} aria-label={copyLabel} onClick={copy}>
              {copyLabel === "Copied" ? (
                <CheckIcon />
              ) : (
                <DocumentDuplicateIcon />
              )}
            </button>
            <button
              className={styles.collapse}
              title="Collapse code"
              aria-label="Collapse code"
              onClick={() =>
                setLayout(sketchVisible ? "Sketch only" : "Collapsed")
              }
            >
              <MinusIcon />
            </button>
          </div>
          <Code
            key={revision}
            initial={example.code}
            syntax={syntax}
            language={language}
            onChange={change}
            onCursor={setCursor}
            run={run}
          />
          <div className={styles.foot}>
            <span
              role="status"
              className={styles.status}
              data-state={
                pending || status ? "busy" : error ? "error" : "ready"
              }
            >
              {pending ? "Edited" : (status ?? (error ? "Error" : "Ready"))}
            </span>
            <div className={styles.spacer} />
            <span>{cursor}</span>
            <span className={styles.language}>{language}</span>
          </div>
        </section>
        {layout === "Split view" && (
          <div
            className={styles.divider}
            role="separator"
            aria-label="Resize panes"
            aria-orientation="vertical"
            aria-valuemin={20}
            aria-valuemax={80}
            aria-valuenow={Math.round(split)}
            tabIndex={0}
            style={{ left: `${split}%` }}
            onPointerDown={(event) =>
              event.currentTarget.setPointerCapture(event.pointerId)
            }
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId))
                return
              const box = workspace.current!.getBoundingClientRect()
              resize((100 * (event.clientX - box.left)) / box.width)
            }}
            onDoubleClick={() => setSplit(46)}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") resize(split - 2)
              if (event.key === "ArrowRight") resize(split + 2)
            }}
          />
        )}
        <section
          hidden={!sketchVisible}
          className={styles.panel}
          aria-label="Sketch"
        >
          <div className={styles.toolbar}>
            <h2 className={styles.title}>
              <PhotoIcon /> <span>{example.name}</span>
            </h2>
            <div className={styles.spacer} />
            <button
              className={styles.seed}
              title="New seed"
              onClick={() => setSeed(seed + 1)}
            >
              <ArrowPathIcon /> Seed {seed}
            </button>
            <button
              title="Download PNG"
              aria-label="Download PNG"
              onClick={download}
            >
              <ArrowDownTrayIcon />
            </button>
            <button
              className={styles.collapse}
              title="Collapse sketch"
              aria-label="Collapse sketch"
              onClick={() => setLayout(codeVisible ? "Code only" : "Collapsed")}
            >
              <MinusIcon />
            </button>
          </div>
          <div className={styles.artboard}>
            {status === "Starting Python…" && (
              <div className={styles.loading} role="status">
                Starting Python…
              </div>
            )}
            <canvas
              ref={canvas}
              aria-label={example.name}
              width={width}
              height={height}
              style={{ width: `min(100cqw, ${100 * ratio}cqh)` }}
            />
          </div>
          <div className={styles.foot}>
            <button onClick={() => setPlaying(!playing)} aria-pressed={playing}>
              {playing ? (
                <>
                  <PauseIcon /> Pause
                </>
              ) : (
                <>
                  <PlayIcon /> Animate
                </>
              )}
            </button>
            <div className={styles.spacer} />
            <span>
              {width} × {height}
            </span>
            <label className={styles.ratio}>
              <select
                aria-label="Aspect ratio"
                value={ratio}
                onChange={(event) => setRatio(Number(event.target.value))}
              >
                {aspectRatioChoices.map((choice) => (
                  <option key={choice.label} value={choice.value}>
                    {choice.label}
                  </option>
                ))}
              </select>
              <ChevronDownIcon />
            </label>
          </div>
        </section>
        {layout === "Collapsed" && (
          <button
            className={styles.restore}
            onClick={() => setLayout("Split view")}
          >
            Restore both panes
          </button>
        )}
        {error && layout !== "Collapsed" && (
          <div className={styles.error} role="alert">
            {error}
          </div>
        )}
      </div>
    </main>
  )
}
