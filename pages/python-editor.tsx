import { readFileSync } from "node:fs"
import type { InferGetStaticPropsType } from "next"
import { build } from "esbuild"
import dynamic from "next/dynamic"
import Head from "next/head"

const PythonEditor = dynamic(() => import("../src/editor/python"), {
  ssr: false,
})

export async function getStaticProps() {
  const bundle = await build({
    entryPoints: ["src/editor/python/worker.ts"],
    bundle: true,
    write: false,
    minify: true,
    format: "esm",
    loader: { ".py": "text" },
  })
  const examples = readFileSync("src/editor/python/examples.py", "utf8")
    .split(/^# %% /m)
    .slice(1)
    .map((cell, index) => {
      const [title, ...lines] = cell.split("\n")
      const [category, name] = title.trim().split(" / ")
      return { name, category, index, code: lines.join("\n").trim() }
    })
  // Use the wrapper's public, single-line signatures as completion hints.
  const wrapper = readFileSync("src/editor/python/solandra.py", "utf8")
  const signatures = Array.from(
    wrapper.matchAll(/^( {4})?def ([A-Za-z]\w*)\((.*)\):/gm),
    ([, indent, label, args]) => ({
      label,
      method: !!indent,
      detail: "(" + args.replace(/^self,? */, "") + ")",
    })
  ).filter(({ label }) => !["prepare", "line_width"].includes(label))
  return {
    props: { runtime: bundle.outputFiles[0].text, examples, signatures },
  }
}

export default function PythonEditorPage(
  props: InferGetStaticPropsType<typeof getStaticProps>
) {
  return (
    <>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
        />
        <title>Python sketch editor — Solandra</title>
      </Head>
      <PythonEditor {...props} />
    </>
  )
}
