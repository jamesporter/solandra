// Supported package exports. Keep implementation helpers private to their modules.
export { default as SCanvas } from "./sCanvas.js"
export type { Gradientable } from "./sCanvas.js"
export {
  perlin2,
  fbm2,
  curl2,
  worley2,
  worleyCell2,
  type WorleyFeature,
  type WorleyMetric,
} from "./noise.js"
export type { Traceable } from "./paths/index.js"
export {
  default as v,
  add,
  subtract,
  magnitude,
  distance,
  rotate,
  rotateAround,
  normalize,
  scale,
  polarToCartesian,
  pointAlong,
  dot,
  cross,
  heading,
} from "./vectors.js"
export { LinearGradient, RadialGradient } from "./gradient.js"
export {
  default as c,
  pairWise,
  tripleWise,
  zip2,
  sum,
  arrayOf,
} from "./collectionOps.js"
export {
  hsla,
  simpleLinearGradient,
  hueRange,
  saturationRange,
  lightnessRange,
  alphaRange,
  harmony,
  mixColors,
  type ColorSpec,
  type ThemeColorable,
  type HarmonyType,
} from "./colors.js"
export { RNG } from "./rng.js"
export { poissonDiskPoints } from "./poissonDisk.js"
export type {
  Sketch,
  Message,
  StatefulSketch,
  Size,
  Point2D,
  Vector2D,
} from "./types/sol.js"
export {
  clamp,
  lerp,
  scaler,
  scaler2d,
  isoTransform,
  centroid,
  hexTransform,
  triTransform,
  evenProportions,
  convexHull,
} from "./util.js"

export {
  SimplePath,
  asSimplePath,
  type SimplePathLike,
} from "./paths/SimplePath.js"
export { Path, type CurveConfig } from "./paths/Path.js"
export { CompoundPath } from "./paths/CompoundPath.js"
export { Arc } from "./paths/Arc.js"
export { Ellipse } from "./paths/Ellipse.js"
export { Circle } from "./paths/Circle.js"
export { Hatching } from "./paths/Hatching.js"
export { HollowArc } from "./paths/HollowArc.js"
export { Rect } from "./paths/Rect.js"
export { Square } from "./paths/Square.js"
export { RoundedRect } from "./paths/RoundedRect.js"
export { Star } from "./paths/Star.js"
export {
  RegularPolygon,
  Hexagon,
  EquilateralTriangle,
} from "./paths/RegularPolygon.js"
export { Spiral } from "./paths/Spiral.js"
export { Line } from "./paths/Line.js"
export {
  systemFont,
  Text,
  type TextSizing,
  type TextHorizontalAlign,
  type FontStyle,
  type FontVariant,
  type FontWeight,
  type TextConfigWithKind,
  type TextConfig,
} from "./paths/Text.js"
export { palette, palettePreset, type Point3D, type Preset } from "./palette.js"
export type { ShaderInclude } from "./shaderLib.js"
export type { Align } from "./paths/pathUtil.js"
export { renderShader } from "./shade.js"
export { render } from "./render.js"
