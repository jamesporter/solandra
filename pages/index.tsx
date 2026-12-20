import Head from "next/head"
import Link from "next/link"
import { useState } from "react"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  DocumentDuplicateIcon,
  Squares2X2Icon,
} from "@heroicons/react/24/outline"
import Header from "../src/components/Header"
import Footer from "../src/components/Footer"
import Preview from "../src/components/Preview"
import { Showcase } from "../src/components/monitors/Showcase"
import sketches, { type SketchKind } from "../src/examples/sketches"
import metadata from "../package.json"
import styles from "../styles/Home.module.css"

const featured: [SketchKind, string][] = [
  ["Randomness and Noise", "Curl Streamers"],
  ["Highlights", "Advanced Divisions"],
  ["Isometric", "Isometric 6"],
  ["Advanced APIs", "Rosette"],
]

function Install() {
  const command = metadata.version.includes("-rc.")
    ? "npm i solandra@rc"
    : "npm i solandra"
  const [status, setStatus] = useState("")
  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setStatus("Copied")
    } catch {
      setStatus("Select the command to copy it")
    }
    setTimeout(() => setStatus(""), 2000)
  }
  return (
    <div className={styles.install}>
      <span aria-hidden="true">$</span>
      <code>{command}</code>
      <button
        onClick={copy}
        aria-label="Copy install command"
        title="Copy install command"
      >
        {status === "Copied" ? <CheckIcon /> : <DocumentDuplicateIcon />}
      </button>
      <span role="status">{status}</span>
    </div>
  )
}

export default function Home() {
  return (
    <>
      <Head>
        <title>Solandra — Creative coding with TypeScript</title>
        <meta
          name="description"
          content="A TypeScript framework for creative coding and generative art. Explore live sketches, source code and tutorials."
        />
      </Head>
      <Header />
      <main>
        <section className={styles.hero}>
          <div className={`wrap ${styles.layout}`}>
            <div className={styles.intro}>
              <Link href="/docs/release-notes" className={styles.release}>
                Open source <span>/</span> v{metadata.version}
              </Link>
              <h1>
                Solandra<span>.</span>
              </h1>
              <p>
                A TypeScript framework for creative coding and generative art.
              </p>
              <div className={styles.actions}>
                <Link href="/docs/quickstart" className="btn primary">
                  Get started <ArrowRightIcon />
                </Link>
                <Link href="/main" className="btn">
                  <Squares2X2Icon />
                  Explore examples
                </Link>
              </div>
              <Install />
            </div>
            <Showcase />
          </div>
        </section>

        <section className={`wrap ${styles.featured}`}>
          <div className={styles.sectionHead}>
            <h2>Featured sketches</h2>
            <Link href="/main">
              All examples <ArrowRightIcon />
            </Link>
          </div>
          <div className="gallery">
            {featured.map(([category, name]) => {
              const list = sketches[category].sketches
              const id = list.findIndex((example) => example.name === name)
              return (
                <Preview
                  key={name}
                  {...list[id]}
                  category={category}
                  id={id}
                  size={480}
                />
              )
            })}
          </div>
        </section>
        <section className={`wrap ${styles.learn}`}>
          <h2>Learn Solandra</h2>
          <div>
            <Link href="/docs/quickstart">
              Create your first sketch <ArrowUpRightIcon />
            </Link>
            <Link href="/tutorial">
              Draw an animated logo <ArrowUpRightIcon />
            </Link>
            <Link href="/quickstart">
              More tutorials and talks <ArrowUpRightIcon />
            </Link>
            <a href="https://www.amimetic.co.uk/art/">
              Essays on generative art <ArrowUpRightIcon />
            </a>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
