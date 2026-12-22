export const starter = {
  name: "Chromatic Tide",
  category: "Start here",
  index: 0,
  code: `// Chromatic Tide
p.background(235, 48, 9)

const lines = 180
const phase = p.random() + p.t * 0.4
p.lineWidth = 0.0016

// Draw a ribbon of shifting hues
p.times(lines, (i) => {
  const t = i / lines
  const path = new SimplePath()

  p.times(301, (j) => {
    const x = j / 300
    const wave = Math.sin(x * 7 + t * 4 + phase)
    const fold = Math.cos(x * 4 - t * 6)
    const y = 0.5 + wave * 0.23 + fold * 0.14

    path.addPoint([x, y * p.meta.bottom])
  })

  p.setStrokeColor(185 + t * 205, 95, 68, 0.8)
  p.draw(path)
})`,
}
