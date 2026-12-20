import Head from "next/head"
import Header from "../components/Header"
import ExampleLinks from "../components/ExampleLinks"
import Footer from "../components/Footer"
import sketches, { type SketchKind } from "../examples/sketches"
import Preview from "../components/Preview"

export function Main({ category }: { category: SketchKind }) {
  const { sketches: items, description } = sketches[category]
  return (
    <>
      <Head>
        <title>{category} examples — Solandra</title>
      </Head>
      <Header />
      <main className="wrap collection">
        <div className="eyebrow">Examples / {items.length} sketches</div>
        <h1>{category}</h1>
        <p>{description}</p>
        <ExampleLinks />
        <div className="gallery">
          {items.map((s, id) => (
            <Preview {...s} size={480} id={id} key={id} category={category} />
          ))}
        </div>
      </main>
      <Footer />
    </>
  )
}
