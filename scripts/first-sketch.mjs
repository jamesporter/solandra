import { readFileSync } from "node:fs"

// Show the same function the preview runs, with the public npm import.
export function getStaticProps() {
  const sketch = readFileSync("src/firstSketch.ts", "utf8")
    .replaceAll("\r\n", "\n")
    .replace('from "./lib"', 'from "solandra"')
  return { props: { sketch } }
}
