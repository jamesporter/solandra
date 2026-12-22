import { build } from "esbuild"
import dynamic from "next/dynamic"
import Head from "next/head"
import { useRouter } from "next/router"
import type { InferGetStaticPropsType } from "next"
import sketches, { sketchKinds } from "../src/examples/sketches"
import * as solandra from "../src/lib"

const Editor = dynamic(() => import("../src/editor/javascript"), { ssr: false })

// Only the bundled library and the site's own examples go into the static export.
// No compiler, user input or execution service is needed at request time.
export async function getStaticProps() {
  const bundle = await build({
    entryPoints: ["src/editor/worker.ts"],
    bundle: true,
    write: false,
    minify: true,
    format: "iife",
    globalName: "runtime",
  })
  const names = Object.keys(solandra)
  // The inner block lets examples declare locals that shadow an alias.
  const runtime = `"use strict";\n${bundle.outputFiles[0].text}
const { ${names.join(", ")} } = runtime.api
runtime.start((p, s) => { {
`
  const examples = sketchKinds.flatMap((category) => {
    const collection = sketches[category]
    return collection.sketches.map(({ name }, index) => ({
      name,
      index,
      category,
      file: collection.fileName,
    }))
  })
  return { props: { runtime, examples, names } }
}

export default function EditorPage(
  props: InferGetStaticPropsType<typeof getStaticProps>
) {
  const { isReady, query } = useRouter()
  const initial = props.examples.find(
    (example) =>
      example.category === query.category &&
      String(example.index) === query.sketch
  )
  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
        />
        <title>Sketch editor — Solandra</title>
      </Head>
      {isReady && (
        <Editor
          key={`${initial?.category}-${initial?.index}`}
          {...props}
          initial={initial}
        />
      )}
    </>
  )
}
