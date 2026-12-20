import React from "react"
import SyntaxHighlighter from "react-syntax-highlighter"

export default function Source({ code }: { code: string }) {
  return (
    <div className="text-gray-300 [&_pre]:bg-[#1f2028]">
      <SyntaxHighlighter language="typescript" useInlineStyles={false}>
        {code}
      </SyntaxHighlighter>
    </div>
  )
}
