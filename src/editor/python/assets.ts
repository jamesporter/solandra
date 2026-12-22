import loader from "pyodide-assets/pyodide.mjs?pyodide-asset"
import asm from "pyodide-assets/pyodide.asm.mjs?pyodide-asset"
import lock from "pyodide-assets/pyodide-lock.json?pyodide-asset"
import wasm from "pyodide-assets/pyodide.asm.wasm?pyodide-asset"
import stdlib from "pyodide-assets/python_stdlib.zip?pyodide-asset"

async function fetchAsset(url: string) {
  const response = await fetch(url, { mode: "same-origin" })
  if (!response.ok)
    throw new Error(`Could not load Python (HTTP ${response.status}).`)
  return response.blob()
}

async function download() {
  const [loaderJS, asmJS, lockfile, binary, library] = await Promise.all(
    [loader, asm, lock, wasm, stdlib].map(fetchAsset)
  )
  return { loaderJS, asmJS, lockfile, binary, library }
}

export type Assets = Awaited<ReturnType<typeof download>>

// Blobs are immutable and cheap to clone across fresh sandbox instances.
let pending: Promise<Assets> | undefined
export function loadAssets() {
  return (pending ??= download().catch((error) => {
    pending = undefined
    throw error
  }))
}
