import { useRouter } from "next/router"
import sketches from "../examples/sketches"
import { getNumber, getSketchCategory, getSketchIdx } from "../util"
import { INDEX_KEY } from "../components/Canvas"

// Static exports don't have the query string until the router hydrates.
export function useSelectedSketch() {
  const { isReady } = useRouter()
  const category = isReady ? getSketchCategory() : "Highlights"
  const collection = sketches[category]
  const requested = isReady ? (getSketchIdx() ?? getNumber(INDEX_KEY) ?? 0) : 0
  const index = collection.sketches[requested] ? requested : 0
  return { category, collection, index, example: collection.sketches[index] }
}
