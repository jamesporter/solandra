import { useMemo } from "react"
import Editor from "./Editor"
import type { Example } from "./Examples"
import { starter } from "./starter"
import files from "../data/source.json?javascript"
import {
  type Completion,
  type CompletionContext,
} from "@codemirror/autocomplete"
import {
  javascript,
  javascriptLanguage,
  completionPath,
} from "@codemirror/lang-javascript"
import type { SCanvas } from "../lib"

const signatures: Partial<Record<keyof SCanvas, string>> = {
  background: "(h, s, l, a?)",
  setFillColor: "(h, s, l, a?)",
  setStrokeColor: "(h, s, l, a?)",
  draw: "(shape)",
  fill: "(shape)",
  times: "(count, i => …)",
  forTiling: "({ n, margin? }, (at, size, center, i) => …)",
  forHorizontal: "({ n }, (at, size, center, i) => …)",
  forVertical: "({ n }, (at, size, center, i) => …)",
  aroundCircle: "({ at, r, n }, (point, i) => …)",
  sample: "(items)",
  gaussian: "({ mean?, sd? }?)",
  uniformRandomInt: "({ from, to })",
  withRotation: "(angle, draw)",
  withTranslation: "(offset, draw)",
}

function completions(names: string[]) {
  const options = (labels: string[], type: string) =>
    labels.map((label) => ({ label, type }))
  const properties =
    "aspectRatio originalScale t meta lineWidth lineStyle dash shadow".split(
      " "
    )
  const methods = `updateTime updateSize resetRandomNumberGenerator clearShadow
    background backgroundFromSpec backgroundGradient setStrokeColor setStrokeColorFromSpec
    setFillColor setFillColorFromSpec setStrokeGradient setFillGradient draw fill drawText
    fillText measureText drawImage forMargin forTiling forHorizontal forVertical forGrid
    build withRandomOrder doProportion times downFrom aroundCircle forRadialTiling
    proportionately randomPoint randomAngle forPoissonDiskPoints alongPath range inDrawing
    withClipping withContext withRotation withScale withTranslation withTransform withBlendMode
    withSymmetry random uniformRandomInt uniformGridPoint randomPolarity sample samples shuffle
    perturb gaussian poisson oscillate`.split(/\s+/)
  const scopes = new Map<string, Completion[]>([
    [
      "",
      [
        ...options(
          ["p", "s", "Math", "Array", "Object", "Number", "String"],
          "variable"
        ),
        ...names.map((label) => ({
          label,
          type: /^[A-Z]/.test(label) ? "class" : "function",
        })),
      ],
    ],
    [
      "p",
      [
        ...options(properties, "property"),
        ...methods.map((label) => ({
          label,
          type: "method",
          detail: signatures[label as keyof SCanvas],
        })),
      ],
    ],
    [
      "p.meta",
      options(
        ["top", "bottom", "left", "right", "center", "aspectRatio"],
        "property"
      ),
    ],
    ["Math", options(Object.getOwnPropertyNames(Math), "property")],
    [
      "v",
      options(
        "add subtract magnitude distance rotate rotateAround normalize scale polarToCartesian pointAlong dot cross heading".split(
          " "
        ),
        "method"
      ),
    ],
    [
      "c",
      options(["pairWise", "tripleWise", "zip2", "sum", "arrayOf"], "method"),
    ],
    ["SimplePath", options(["startAt", "withPoints", "flowLine"], "method")],
    ["Path", options(["startAt"], "method")],
    ["CompoundPath", options(["withPaths"], "method")],
  ])
  return (context: CompletionContext) => {
    const match = completionPath(context)
    if (!match) return null
    const path = match.path.join(".").replace(/^s\b/, "p")
    const list = scopes.get(path)
    return list
      ? {
          from: context.pos - match.name.length,
          options: list,
          validFor: /^[\w$]*$/,
        }
      : null
  }
}

type Entry = Omit<Example, "code"> & { file: string }
function withCode(entry: Entry) {
  return { ...entry, code: files[entry.file][entry.name] }
}

export default function JavaScriptEditor({
  runtime,
  names,
  examples,
  initial: requested,
}: {
  runtime: string
  names: string[]
  examples: Entry[]
  initial?: Entry
}) {
  const items = useMemo(() => [starter, ...examples.map(withCode)], [examples])
  const initial =
    items.find(
      (item) =>
        item.category === requested?.category && item.index === requested.index
    ) ?? starter
  const syntax = useMemo(
    () => [
      javascript(),
      javascriptLanguage.data.of({ autocomplete: completions(names) }),
    ],
    [names]
  )
  return (
    <Editor
      language="JavaScript"
      syntax={syntax}
      runtime={runtime}
      examples={items}
      initial={initial}
    />
  )
}
