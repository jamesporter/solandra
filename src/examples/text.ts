import { Line, SCanvas, v } from "../lib"

const basicSketch = (s: SCanvas) => {
  s.background(210, 90, 80)

  s.setFillColor(210, 80, 30)

  s.fillText(
    {
      at: s.meta.center,
      size: 0.19999,
      align: "center",
      font: "sans-serif",
    },
    "Hi there!"
  )
}

const positions = (s: SCanvas) => {
  s.background(50, 30, 90)

  s.setFillColor(110, 80, 30)

  s.times(11, (i) => {
    s.times(11, (j) => {
      s.fillText(
        {
          at: [i / 10, j / 10],
          size: 0.015,
          align: "center",
          font: "times",
        },
        `${i / 10},${j / 10}`
      )
    })
  })
}

const measure = (s: SCanvas) => {
  s.background(220, 30, 90)

  const label = "Hi there!"
  const style = { size: 0.15, font: "sans-serif", align: "left" } as const
  const { width } = s.measureText(style, label)
  const [x, y] = s.meta.center

  s.setFillColor(310, 80, 30)
  const left = x - width / 2
  s.fillText({ ...style, at: [left, y - 0.06] }, label)
  s.setStrokeColor(310, 80, 30)
  s.draw(new Line([left, y + 0.05], [left + width, y + 0.05]))
  s.fillText(
    { ...style, at: [left, y + 0.12], size: 0.05 },
    `Width ${width.toFixed(2)}`
  )
}

const customFont = (s: SCanvas) => {
  s.background(40, 40, 90)
  s.setFillColor(340, 80, 30)
  s.fillText(
    { at: s.meta.center, size: 0.17, font: "Josefin Sans" },
    `Josefin Sans`
  )

  s.setFillColor(210, 80, 30)
  s.fillText(
    {
      at: v.add(s.meta.center, [0, 0.2]),
      size: 0.1,
      font: "Josefin Sans",
    },
    `A web font`
  )
}

const sketches: { name: string; sketch: (p: SCanvas) => void }[] = [
  { sketch: basicSketch, name: "Basics" },
  { sketch: positions, name: "Positions" },
  { sketch: measure, name: "Measure" },
  { sketch: customFont, name: "Custom Font" },
]

export default sketches
