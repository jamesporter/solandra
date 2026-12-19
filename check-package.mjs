// Smoke test for the built npm package (run `pnpm build:package` first).
// Verifies both entry points load in Node, export the same API surface, and
// that a couple of representative exports actually work.
import { createRequire } from "node:module"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { getStaticProps } from "./scripts/first-sketch.mjs"
import { execFileSync } from "node:child_process"

const require = createRequire(import.meta.url)

const cjs = require("./package/cjs/index.js")
const esm = await import("./package/esm/index.js")

const cjsKeys = Object.keys(cjs).sort()
const esmKeys = Object.keys(esm)
  .filter((k) => k !== "default")
  .sort()

if (cjsKeys.length === 0) {
  throw new Error("CJS build has no exports")
}

const missingFromEsm = cjsKeys.filter((k) => !esmKeys.includes(k))
const missingFromCjs = esmKeys.filter((k) => !cjsKeys.includes(k))
if (missingFromEsm.length > 0 || missingFromCjs.length > 0) {
  throw new Error(
    `Export mismatch between builds. Missing from ESM: [${missingFromEsm.join(", ")}]. Missing from CJS: [${missingFromCjs.join(", ")}]`
  )
}

for (const mod of [cjs, esm]) {
  for (const name of [
    "SCanvas",
    "RNG",
    "v",
    "c",
    "SimplePath",
    "Circle",
    "render",
    "renderShader",
  ]) {
    if (mod[name] === undefined) {
      throw new Error(`Expected export "${name}" is missing`)
    }
  }
  for (const helpers of [mod.c, mod.v]) {
    for (const [name, fn] of Object.entries(helpers)) {
      if (mod[name] !== fn) {
        throw new Error(`Missing or inconsistent named helper "${name}"`)
      }
    }
  }
  const rng = new mod.RNG(42)
  const n = rng.number()
  if (!(n >= 0 && n < 1)) {
    throw new Error(`RNG.number() returned ${n}, expected [0, 1)`)
  }
  const sum = mod.v.add([1, 2], [3, 4])
  if (sum[0] !== 4 || sum[1] !== 6) {
    throw new Error(
      `v.add([1,2],[3,4]) returned ${JSON.stringify(sum)}, expected [4, 6]`
    )
  }
}

const pkg = JSON.parse(readFileSync("./package/package.json", "utf8"))
for (const field of ["exports", "main", "module", "types"]) {
  if (!pkg[field]) {
    throw new Error(`package.json is missing "${field}"`)
  }
}

// NodeNext resolves "solandra" through the built package's own exports map.
function firstExample(path, language = "ts") {
  const markdown = readFileSync(path, "utf8").replaceAll("\r\n", "\n")
  const block = markdown.split("```" + language + "\n")[1]?.split("\n```")[0]
  if (!block?.trim()) throw new Error("Missing example in " + path)
  return block
}

const starter = firstExample("./package/README.md")
const {
  props: { sketch },
} = getStaticProps()
if (!starter.startsWith(sketch)) {
  throw new Error("The README and the first sketch have drifted apart")
}

const examples = {
  "starter.mts": starter,
  "canvas-basics.mts": firstExample("./pages/docs/canvas-basics.mdx"),
  "cheat-sheet.mts": firstExample("./docs/cheat-sheet.md"),
  "assistant.mts": firstExample("./llm.md"),
  "sketch.ts": sketch,
  "App.tsx": firstExample("./pages/docs/quickstart.mdx", "tsx"),
}

const dir = mkdtempSync("./package/check-")
try {
  const files = Object.entries(examples).map(([name, source]) => {
    const file = dir + "/" + name
    writeFileSync(file, source)
    return file
  })
  execFileSync(
    process.execPath,
    [
      "./node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--noEmit",
      "--strict",
      "--module",
      "nodenext",
      "--jsx",
      "react-jsx",
      ...files,
    ],
    { stdio: "inherit" }
  )
} finally {
  rmSync(dir, { recursive: true })
}

if (!readFileSync("./package/LICENSE", "utf8").includes("Thom Chiovoloni")) {
  throw new Error("Missing pcg-random copyright notice")
}

console.log(
  `Package OK: ${cjsKeys.length} exports, CJS and ESM builds both load and agree`
)
