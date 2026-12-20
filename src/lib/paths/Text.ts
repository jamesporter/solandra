import { Point2D } from "../types/sol.js"
import SCanvas from "../sCanvas.js"

export type TextSizing = "fixed" | "fitted"
export type TextHorizontalAlign = CanvasRenderingContext2D["textAlign"]
export type FontStyle = "normal" | "italic" | "oblique"
export type FontVariant = "normal" | "small-caps"
export type FontWeight =
  | "normal"
  | "bold"
  | "bolder"
  | "lighter"
  | "100"
  | "200"
  | "300"
  | "400"
  | "500"
  | "600"
  | "700"
  | "800"
  | "900"

export type TextConfigWithKind = {
  align?: TextHorizontalAlign
  size: number
  font?: string
  at: Point2D
  kind: "fill" | "stroke"
  style?: FontStyle
  weight?: FontWeight
  variant?: FontVariant
}

export type TextConfig = Omit<TextConfigWithKind, "kind">

/**
 * Default font stack.
 * Quote `-apple-system` so node-canvas accepts the font declaration.
 * An invalid declaration leaves both the previous font and size unchanged.
 */
export const systemFont =
  "'-apple-system', BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

function configToFontSpecString({
  style,
  variant,
  weight,
  size,
  font,
}: Pick<
  TextConfigWithKind,
  "style" | "variant" | "weight" | "size" | "font"
>): string {
  // Omit unset options to keep the font shorthand valid.
  return [style, variant, weight, `${size}px`, font ?? systemFont]
    .filter(Boolean)
    .join(" ")
}

export class Text {
  constructor(
    private config: TextConfigWithKind,
    private text: string
  ) {}

  textIn = (ctx: CanvasRenderingContext2D, _s: SCanvas) => {
    const { size, at, kind, align = "center" } = this.config
    ctx.textAlign = align

    let y: number

    ctx.font = configToFontSpecString(this.config)
    y = at[1] + size / 2

    if (kind === "fill") {
      ctx.fillText(this.text, at[0], y)
    } else {
      ctx.strokeText(this.text, at[0], y)
    }
  }

  measure(ctx: CanvasRenderingContext2D): TextMetrics {
    const { size, align = "center" } = this.config
    ctx.save()
    try {
      ctx.textAlign = align
      if (size >= 1) {
        ctx.font = configToFontSpecString(this.config)
        return ctx.measureText(this.text)
      }

      // Measure at 100x to avoid Safari rounding small fonts. Reset the
      // transform so large canvases don't overflow Pango in node-canvas.
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.font = configToFontSpecString({ ...this.config, size: size * 100 })
      const m = ctx.measureText(this.text)
      // Some canvas implementations omit optional metrics. Preserve missing
      // values instead of turning them into NaN.
      const scale = (value: number) =>
        value === undefined ? value : value / 100
      return {
        actualBoundingBoxAscent: scale(m.actualBoundingBoxAscent),
        actualBoundingBoxDescent: scale(m.actualBoundingBoxDescent),
        actualBoundingBoxLeft: scale(m.actualBoundingBoxLeft),
        actualBoundingBoxRight: scale(m.actualBoundingBoxRight),
        alphabeticBaseline: scale(m.alphabeticBaseline),
        emHeightAscent: scale(m.emHeightAscent),
        emHeightDescent: scale(m.emHeightDescent),
        fontBoundingBoxAscent: scale(m.fontBoundingBoxAscent),
        fontBoundingBoxDescent: scale(m.fontBoundingBoxDescent),
        hangingBaseline: scale(m.hangingBaseline),
        ideographicBaseline: scale(m.ideographicBaseline),
        width: scale(m.width),
      }
    } finally {
      ctx.restore()
    }
  }
}
