import { useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import Link from "next/link"
import { PauseIcon, PlayIcon } from "@heroicons/react/24/solid"
import { ArrowUpRightIcon } from "@heroicons/react/24/outline"
import styles from "../../../styles/Home.module.css"

const Stack = dynamic(() => import("./Stack"), { ssr: false })

export function Showcase() {
  const viewer = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(false)
  const [ready, setReady] = useState(false)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)
  const [shuffle, setShuffle] = useState(0)
  useEffect(() => {
    if (!document.createElement("canvas").getContext("webgl2")) return
    setEnabled(true)
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting)
    )
    observer.observe(viewer.current!)
    return () => observer.disconnect()
  }, [])
  const action = paused ? "Play sketches" : "Pause sketches"
  return (
    <div ref={viewer} className={styles.showcase}>
      <div
        role="img"
        aria-label="A stack of six CRT monitors showing generative sketches made with Solandra"
        className={styles.scene}
        data-ready={ready}
      >
        {enabled && (
          <Stack
            onReady={() => setReady(true)}
            playing={!paused && visible}
            shuffle={shuffle}
          />
        )}
      </div>
      <div className={styles.controls}>
        {enabled && (
          <>
            <button
              title={action}
              aria-label={action}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <PlayIcon /> : <PauseIcon />}
            </button>
            <button
              title="Shuffle sketches"
              aria-label="Shuffle sketches"
              onClick={() => setShuffle(shuffle + 1)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.5-1.3 5-3.3M14 9.2C15.3 7.3 16.4 6 18 6h3m-3-3 3 3-3 3" />
              </svg>
            </button>
          </>
        )}
        <Link href="/viewAll">
          View slideshow <ArrowUpRightIcon />
        </Link>
      </div>
    </div>
  )
}
