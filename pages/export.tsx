import { useMemo, useRef, useState } from "react"
import Header from "../src/components/Header"
import SelectFromChoice from "../src/components/SelectFromChoice"
import {
  aspectRatioChoices,
  defaultAspectRatio,
  defaultSize,
  sizeChoices,
} from "../src/config"
import Head from "next/head"
import Link from "next/link"
import { useSelectedSketch } from "../src/hooks/useSelectedSketch"
import { SCanvas } from "../src/lib"
import { getNumber } from "../src/util"
import { Canvas, SEED_KEY, TIME_KEY } from "../src/components/Canvas"

export type ExportFormat = "image/png" | "image/jpeg" | "image/webp"

export const MAX_EXPORT_DIMENSION = 16384
export const MAX_EXPORT_PIXELS = 64_000_000

export function validateExportSize(width: number, height: number) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1
  ) {
    return "Width and height must be positive whole numbers."
  }
  if (width > MAX_EXPORT_DIMENSION || height > MAX_EXPORT_DIMENSION) {
    return `Each dimension must be ${MAX_EXPORT_DIMENSION.toLocaleString()} pixels or less.`
  }
  if (width * height > MAX_EXPORT_PIXELS) {
    return `The image must be ${MAX_EXPORT_PIXELS / 1_000_000} megapixels or less.`
  }
  return null
}

export function extensionFor(format: ExportFormat) {
  return format === "image/jpeg" ? "jpg" : format.split("/")[1]
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.download = name
  link.href = url
  link.click()
  URL.revokeObjectURL(url)
}

export default function Export() {
  const seed = getNumber(SEED_KEY) || 1
  const time = getNumber(TIME_KEY) || 0
  const [aspectRatio, setAspectRatio] = useState(defaultAspectRatio)
  const [width, setWidth] = useState(defaultSize)
  const [height, setHeight] = useState(
    Math.floor(defaultSize / defaultAspectRatio)
  )
  const [format, setFormat] = useState<ExportFormat>("image/png")
  const [quality, setQuality] = useState(0.92)
  const [transparent, setTransparent] = useState(false)
  const [generated, setGenerated] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const previewRef = useRef<HTMLCanvasElement | null>(null)
  const { category, index, example: sketch } = useSelectedSketch()
  const sizeError = useMemo(
    () => validateExportSize(width, height),
    [width, height]
  )

  const setPreset = (size: number) => {
    setWidth(size)
    setHeight(Math.floor(size / aspectRatio))
    setGenerated(false)
  }

  const changeAspectRatio = (ratio: number) => {
    setAspectRatio(ratio)
    setHeight(Math.floor(width / ratio))
    setGenerated(false)
  }

  const generate = async () => {
    setError(sizeError)
    if (sizeError) return
    const canvas = previewRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx) {
      setError("Canvas rendering is not available in this browser.")
      return
    }

    setIsGenerating(true)
    setGenerated(false)
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    try {
      canvas.width = width
      canvas.height = height
      ctx.clearRect(0, 0, width, height)
      if (!transparent || format === "image/jpeg") {
        ctx.fillStyle = "white"
        ctx.fillRect(0, 0, width, height)
      }
      sketch.sketch(new SCanvas(ctx, { width, height }, seed, time))
      setGenerated(true)
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : "Unable to render this image."
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const save = () => {
    const canvas = previewRef.current
    if (!canvas) return
    canvas.toBlob(
      (blob) => {
        if (blob)
          downloadBlob(blob, `solandra-${sketch.name}.${extensionFor(format)}`)
        else
          setError(
            `This browser could not encode a ${extensionFor(format).toUpperCase()} image.`
          )
      },
      format,
      quality
    )
  }

  return (
    <>
      <Head>
        <title>Export artwork — Solandra</title>
      </Head>
      <Header />
      <main className="wrap export">
        <div className="flex flex-col gap-y-5">
          <Link
            className="text-sm"
            href={`/view?sketch=${index}&category=${category}`}
          >
            ← {sketch.name}
          </Link>
          <h1>Export artwork</h1>
          <fieldset>
            <legend className="mb-2 font-semibold">Aspect ratio</legend>
            <SelectFromChoice
              value={aspectRatio}
              choices={aspectRatioChoices}
              onSelect={changeAspectRatio}
            />
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-semibold">Size preset</legend>
            <SelectFromChoice
              value={width}
              choices={sizeChoices}
              onSelect={setPreset}
            />
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 font-semibold">
              Width
              <input
                className="field"
                type="number"
                min="1"
                max={MAX_EXPORT_DIMENSION}
                value={width}
                onChange={(event) => {
                  setWidth(Number(event.target.value))
                  setGenerated(false)
                }}
              />
            </label>
            <label className="flex flex-col gap-1 font-semibold">
              Height
              <input
                className="field"
                type="number"
                min="1"
                max={MAX_EXPORT_DIMENSION}
                value={height}
                onChange={(event) => {
                  setHeight(Number(event.target.value))
                  setGenerated(false)
                }}
              />
            </label>
          </div>

          <label className="flex flex-col gap-1 font-semibold">
            Format
            <select
              className="field"
              value={format}
              onChange={(event) => {
                setFormat(event.target.value as ExportFormat)
                setGenerated(false)
              }}
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
            </select>
          </label>

          {format !== "image/png" && (
            <label className="flex flex-col gap-1 font-semibold">
              Quality: {Math.round(quality * 100)}%
              <input
                type="range"
                min="0.1"
                max="1"
                step="0.01"
                value={quality}
                onChange={(event) => setQuality(Number(event.target.value))}
              />
            </label>
          )}

          {format !== "image/jpeg" && (
            <label className="flex items-center gap-2 font-semibold">
              <input
                type="checkbox"
                checked={transparent}
                onChange={(event) => {
                  setTransparent(event.target.checked)
                  setGenerated(false)
                }}
              />
              Allow transparent background
            </label>
          )}

          {(sizeError || error) && (
            <p role="alert" className="rounded-sm bg-red-100 p-2 text-red-900">
              {sizeError || error}
            </p>
          )}

          <button
            disabled={!!sizeError || isGenerating}
            onClick={() => void generate()}
            className="btn primary"
          >
            {isGenerating
              ? "Generating…"
              : `Generate ${width}×${height} (${Math.round((width * height) / 100_000) / 10} MP)`}
          </button>
          {generated && (
            <button onClick={save} className="btn">
              Save {extensionFor(format).toUpperCase()}
            </button>
          )}
        </div>

        <div className="export-preview artboard">
          {!generated && (
            <Canvas
              seed={seed}
              sketch={sketch.sketch}
              noShadow
              aspectRatio={sizeError ? aspectRatio : width / height}
              ariaLabel={sketch.name}
            />
          )}
          <canvas
            ref={previewRef}
            role="img"
            aria-label={`Export preview of ${sketch.name}`}
            hidden={!generated}
            className="max-h-full max-w-full object-contain"
          />
        </div>
      </main>
    </>
  )
}
