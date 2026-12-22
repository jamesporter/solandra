import Link from "next/link"
import Head from "next/head"
import { useEffect, useRef, useState } from "react"
import {
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowDownTrayIcon,
  CodeBracketIcon,
  PlayIcon,
  PauseIcon,
  PencilSquareIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import Header from "../src/components/Header"
import SelectFromChoice from "../src/components/SelectFromChoice"
import { aspectRatioChoices, defaultAspectRatio } from "../src/config"
import { getNumber, setNumber } from "../src/util"
import SyntaxHighlighter from "react-syntax-highlighter"
import { Canvas, SEED_KEY } from "../src/components/Canvas"
import source from "../src/data/source.json"
import { useSelectedSketch } from "../src/hooks/useSelectedSketch"

const files: Record<string, Record<string, string>> = source

export default function ViewSingle() {
  const { collection, category, index, example } = useSelectedSketch()
  const [isPlaying, setPlaying] = useState(false)
  const [aspectRatio, setAspectRatio] = useState(defaultAspectRatio)
  const [seed, setSeed] = useState(1)
  const dialog = useRef<HTMLDialogElement>(null)
  const [copyLabel, setCopyLabel] = useState("Copy")
  useEffect(() => setSeed(getNumber(SEED_KEY) || 1), [])
  const code = files[collection.fileName]?.[example.name]

  function updateSeed() {
    setNumber(SEED_KEY, seed + 1)
    setSeed(seed + 1)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setCopyLabel("Copied")
    } catch {
      setCopyLabel("Copy failed")
    }
    setTimeout(() => setCopyLabel("Copy"), 2000)
  }

  return (
    <div className="flex flex-col h-dvh">
      <Head>
        <title>{`${example.name} — Solandra`}</title>
      </Head>
      <Header />
      <main className="workspace">
        <div className="wrap tools">
          <Link aria-label={`Back to ${category}`} href={collection.path}>
            <ArrowLeftIcon />
          </Link>
          <h1>{example.name}</h1>
          <button className="btn" onClick={updateSeed} title="New seed">
            <ArrowPathIcon /> Seed {seed}
          </button>
          <button className="btn" onClick={() => setPlaying(!isPlaying)}>
            {isPlaying ? (
              <>
                <PauseIcon /> Pause
              </>
            ) : (
              <>
                <PlayIcon /> Play
              </>
            )}
          </button>
          <button className="btn" onClick={() => dialog.current?.showModal()}>
            <CodeBracketIcon />
            Source Code
          </button>
          <Link
            className="btn"
            prefetch={false}
            href={{ pathname: "/editor", query: { sketch: index, category } }}
          >
            <PencilSquareIcon />
            Edit
          </Link>
          <Link
            className="btn primary"
            href={`/export?sketch=${index}&category=${category}`}
          >
            <ArrowDownTrayIcon />
            Export
          </Link>
        </div>
        <div className="artboard">
          <Canvas
            aspectRatio={aspectRatio}
            sketch={example.sketch}
            seed={seed}
            playing={isPlaying}
            ariaLabel={example.name}
            noShadow
          />
        </div>
        <div className="flex justify-center py-4">
          <SelectFromChoice
            value={aspectRatio}
            choices={aspectRatioChoices}
            onSelect={setAspectRatio}
          />
        </div>
      </main>
      <dialog
        ref={dialog}
        aria-labelledby="source-title"
        className="code-dialog"
      >
        <div className="tools">
          <h2 id="source-title">{example.name}</h2>
          <button className="btn" onClick={copy}>
            {copyLabel}
          </button>
          <button
            className="btn"
            aria-label="Close source code"
            onClick={() => dialog.current?.close()}
          >
            <XMarkIcon />
          </button>
        </div>
        <SyntaxHighlighter language="typescript" useInlineStyles={false}>
          {code}
        </SyntaxHighlighter>
      </dialog>
    </div>
  )
}
