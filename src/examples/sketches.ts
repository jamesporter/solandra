import advancedApis from "./advanced-apis"
import advancedPaths from "./advanced-paths"
import animated from "./animated"
import samples from "./api-samples"
import highlights from "./highlights"
import isometric from "./isometric"
import randomness from "./randomness"
import text from "./text"

const sketches = {
  Highlights: {
    sketches: highlights,
    fileName: "highlights.ts",
    path: "/main",
    description:
      "Explore shapes, patterns and animations. Open a sketch to change its seed, read the source code or export an image.",
  },
  "API Samples": {
    sketches: samples,
    fileName: "api-samples.ts",
    path: "/api-samples",
    description:
      "Study individual drawing methods with small, focused examples.",
  },
  Animated: {
    sketches: animated,
    fileName: "animated.ts",
    path: "/animated",
    description:
      "Play a sketch to see how time changes its shapes, colours and motion.",
  },
  "Advanced APIs": {
    sketches: advancedApis,
    fileName: "advanced-apis.ts",
    path: "/advanced-apis",
    description:
      "Explore clipping, symmetry, colour palettes and other ways to combine drawing techniques.",
  },
  "Advanced Paths": {
    sketches: advancedPaths,
    fileName: "advanced-paths.ts",
    path: "/advanced-paths",
    description:
      "Build complex forms by dividing, transforming and combining paths.",
  },
  Isometric: {
    sketches: isometric,
    fileName: "isometric.ts",
    path: "/isometric",
    description:
      "Draw three-dimensional scenes with two-dimensional shapes and isometric projection.",
  },
  "Randomness and Noise": {
    sketches: randomness,
    fileName: "randomness.ts",
    path: "/randomness-and-noise",
    description:
      "Use seeds, probability distributions and noise fields to introduce variation.",
  },
  Text: {
    sketches: text,
    fileName: "text.ts",
    path: "/text",
    description:
      "Draw and measure text, work with custom fonts and arrange labels along a circle.",
  },
}

export default sketches

export const sketchKinds = Object.keys(sketches) as SketchKind[]

export type SketchKind = keyof typeof sketches
