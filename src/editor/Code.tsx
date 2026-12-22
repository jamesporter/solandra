import { useEffect, useRef } from "react"
import { basicSetup } from "codemirror"
import { EditorView, keymap } from "@codemirror/view"
import { Prec } from "@codemirror/state"
import { indentWithTab } from "@codemirror/commands"
import {
  acceptCompletion,
  type Completion,
  type CompletionContext,
} from "@codemirror/autocomplete"
import {
  javascript,
  javascriptLanguage,
  completionPath,
} from "@codemirror/lang-javascript"
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { tags as t } from "@lezer/highlight"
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

const colors = HighlightStyle.define([
  { tag: t.comment, color: "#8792a6", fontStyle: "italic" },
  { tag: [t.keyword, t.operatorKeyword], color: "#c9a0ff" },
  { tag: t.number, color: "#ffa775" },
  {
    tag: [t.className, t.typeName, t.standard(t.variableName)],
    color: "#65d9c4",
  },
  { tag: t.string, color: "#b6dc8a" },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName)],
    color: "#81baff",
  },
  { tag: t.propertyName, color: "#6ed6d7" },
  { tag: t.operator, color: "#ed9fc8" },
  { tag: t.punctuation, color: "#b5bccb" },
])

export default function Code({
  initial,
  names,
  onChange,
  onCursor,
  run,
}: {
  initial: string
  names: string[]
  onChange: (value: string) => void
  onCursor: (position: string) => void
  run: () => void
}) {
  const host = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const editor = new EditorView({
      parent: host.current!,
      doc: initial,
      extensions: [
        Prec.highest(
          keymap.of([
            {
              key: "Mod-Enter",
              run: () => {
                run()
                return true
              },
            },
            { key: "Tab", run: acceptCompletion },
          ])
        ),
        basicSetup,
        keymap.of([indentWithTab]),
        javascript(),
        javascriptLanguage.data.of({ autocomplete: completions(names) }),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": "JavaScript code",
          autocapitalize: "off",
          autocorrect: "off",
          spellcheck: "false",
        }),
        syntaxHighlighting(colors),
        EditorView.theme({}, { dark: true }),
        EditorView.updateListener.of(({ state, docChanged, selectionSet }) => {
          if (docChanged) onChange(state.doc.toString())
          if (selectionSet || docChanged) {
            const pos = state.selection.main.head
            const line = state.doc.lineAt(pos)
            onCursor(`Ln ${line.number}, Col ${pos - line.from + 1}`)
          }
        }),
      ],
    })
    return () => editor.destroy()
  }, [initial, names, onChange, onCursor, run])
  return <div ref={host} className="min-h-0 flex-1" />
}
