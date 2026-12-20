import { useState } from "react"
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import { PauseIcon, PlayIcon } from "@heroicons/react/24/solid"
import { Canvas } from "./Canvas"
import sketches from "../examples/sketches"
import useKeypresses from "../hooks/useKeypresses"
import useInterval from "../hooks/useInterval"
import { useRouter } from "next/router"
import { useCommandMenu } from "./CommandMenu"
import Link from "next/link"

const slides = sketches.Highlights.sketches
export function ViewAll({ fullscreen = false }: { fullscreen?: boolean }) {
  const router = useRouter()
  const { isOpen } = useCommandMenu()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [seed, setSeed] = useState(0)

  const step = (direction: number) => {
    setPaused(true)
    setIndex((index + direction + slides.length) % slides.length)
  }
  useInterval(() => {
    if (!paused && !isOpen) setIndex((index + 1) % slides.length)
  }, 3500)
  useKeypresses(
    isOpen
      ? []
      : [
          [
            "Escape",
            () => {
              if (fullscreen) void router.push("/")
            },
          ],
          ["ArrowRight", () => step(1)],
          ["ArrowLeft", () => step(-1)],
          ["r", () => setSeed(seed + 131)],
        ]
  )

  return (
    <div className="slideshow relative flex min-h-0 flex-1 self-stretch">
      <Canvas
        sketch={slides[index].sketch}
        seed={seed}
        noShadow
        ariaLabel={`${slides[index].name}, generative artwork`}
        onClick={([x], [w]) => {
          if (x < w / 3) step(-1)
          else if (x > (2 * w) / 3) step(1)
          else setPaused(!paused)
        }}
      />
      {fullscreen && (
        <Link className="close-slides" href="/" aria-label="Exit slideshow">
          <XMarkIcon />
        </Link>
      )}
      <div className="slide-controls">
        <button onClick={() => step(-1)} aria-label="Previous artwork">
          <ArrowLeftIcon />
        </button>
        <button
          onClick={() => setPaused(!paused)}
          aria-label={
            paused ? "Resume automatic slideshow" : "Pause automatic slideshow"
          }
        >
          {paused ? <PlayIcon /> : <PauseIcon />}
        </button>
        <button onClick={() => step(1)} aria-label="Next artwork">
          <ArrowRightIcon />
        </button>
        <Link href={`/view?sketch=${index}&category=Highlights`}>
          {slides[index].name}
        </Link>
      </div>
    </div>
  )
}
