import { useEffect, useRef } from "react"
import { basicSetup } from "codemirror"
import { EditorView, keymap } from "@codemirror/view"
import { Prec, type Extension } from "@codemirror/state"
import { indentWithTab } from "@codemirror/commands"
import { acceptCompletion } from "@codemirror/autocomplete"
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language"
import { tags as t } from "@lezer/highlight"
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
  language,
  syntax,
  onChange,
  onCursor,
  run,
}: {
  initial: string
  language: string
  syntax: Extension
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
        syntax,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": `${language} code`,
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
  }, [initial, language, syntax, onChange, onCursor, run])
  return <div ref={host} className="min-h-0 flex-1" />
}
