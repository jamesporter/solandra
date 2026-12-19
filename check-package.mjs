// Smoke test for the built npm package (run `pnpm build:package` first).
// Verifies both entry points load in Node, export the same API surface, and
// that a couple of representative exports actually work.
import { createRequire } from "node:module"
import { readFileSync, unlinkSync, writeFileSync } from "node:fs"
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

// Inside the generated package, NodeNext resolves "solandra" through its
// own exports map. Compile exactly what a reader copies from Canvas Basics.
const docs = readFileSync("./pages/docs/canvas-basics.mdx", "utf8")
const example = docs.match(/^```ts\r?\n([\s\S]*?)^```/m)?.[1]
if (!example?.trim()) throw new Error("Missing Canvas Basics example")

const file = "./package/canvas-basics.mts"
writeFileSync(file, example)
try {
  execFileSync(
    process.execPath,
    [
      "./node_modules/typescript/bin/tsc",
      "--ignoreConfig",
      "--noEmit",
      "--strict",
      "--module",
      "nodenext",
      file,
    ],
    { stdio: "inherit" }
  )
} finally {
  unlinkSync(file)
}

if (!readFileSync("./package/LICENSE", "utf8").includes("Thom Chiovoloni")) {
  throw new Error("Missing pcg-random copyright notice")
}

console.log(
  `Package OK: ${cjsKeys.length} exports, CJS and ESM builds both load and agree`
)
