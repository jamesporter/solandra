import { PencilSquareIcon } from "@heroicons/react/24/outline"
import React, { useRef, useLayoutEffect } from "react"
import { Sketch } from "../lib/types/sol"
import SCanvas from "../lib/sCanvas"
import Link from "next/link"

type CanvasProps = {
  sketch: Sketch
  size?: number
  id: number
  name: string
  category: string
}

export default function Preview({
  size = 200,
  sketch,
  id,
  name,
  category,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null)

  useLayoutEffect(() => {
    // re-using the context is much cheaper than asking for it every render
    if (!ctxRef.current && canvasRef.current) {
      ctxRef.current = canvasRef.current.getContext("2d")
    }

    const ctx = ctxRef.current
    if (ctx) {
      ctx.clearRect(0, 0, size, size)
      const pts = new SCanvas(
        ctx,
        {
          width: size,
          height: size,
        },
        1
      )
      sketch(pts)
    }
  }, [size, sketch])

  return (
    <article className="preview">
      <Link href={`/view?sketch=${id}&category=${category}`} aria-label={name}>
        <div>
          <canvas width={size} height={size} ref={canvasRef} />
        </div>
        <h3>{name}</h3>
      </Link>
      <Link
        className="edit-preview"
        prefetch={false}
        aria-label={`Edit ${name}`}
        title={`Edit ${name}`}
        href={{ pathname: "/editor", query: { sketch: id, category } }}
      >
        <PencilSquareIcon />
        <span className="max-sm:hidden">Edit</span>
      </Link>
    </article>
  )
}
