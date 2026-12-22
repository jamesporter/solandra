import { useMemo } from "react"
import { python, pythonLanguage } from "@codemirror/lang-python"
import { indentUnit } from "@codemirror/language"
import { ifNotIn, type CompletionContext } from "@codemirror/autocomplete"
import Editor from "../Editor"
import type { Example } from "../Examples"
import { loadAssets } from "./assets"

type Signature = { label: string; detail: string; method: boolean }

function completions(signatures: Signature[]) {
  const options = (method: boolean, properties: string[]) => [
    ...properties.map((label) => ({
      label,
      type: method ? "property" : "variable",
    })),
    ...signatures
      .filter((item) => item.method === method)
      .map(({ label, detail }) => ({
        label,
        detail,
        type: method ? "method" : "function",
      })),
  ]
  const methods = options(true, [
    "line_width",
    "center",
    "height",
    "meta",
    "t",
    "raw",
  ])
  const globals = options(false, ["p", "s"])
  return ifNotIn(["String", "Comment"], (context: CompletionContext) => {
    const word = context.matchBefore(/[\w.]*/)
    if (!word || (!context.explicit && !word.text)) return null
    const member = /^[ps]\.\w*$/.test(word.text)
    if (!member && word.text.includes(".")) return null
    return {
      from: word.from + (member ? 2 : 0),
      options: member ? methods : globals,
      validFor: /^\w*$/,
    }
  })
}

export default function PythonEditor({
  runtime,
  examples,
  signatures,
}: {
  runtime: string
  examples: Example[]
  signatures: Signature[]
}) {
  const syntax = useMemo(
    () => [
      python(),
      indentUnit.of("    "),
      pythonLanguage.data.of({ autocomplete: completions(signatures) }),
    ],
    [signatures]
  )
  return (
    <Editor
      runtime={runtime}
      language="Python"
      syntax={syntax}
      examples={examples}
      loadAssets={loadAssets}
    />
  )
}
