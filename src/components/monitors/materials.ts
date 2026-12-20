import { CanvasTexture, SRGBColorSpace } from "three"

// Draw the mouldings and front panel at print resolution once per finish.
// The moving screen has its own, much smaller texture.
export function texture(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}

export function cabinet(dark: boolean) {
  const face = texture(1000, 820)
  const ctx = face.image.getContext("2d")!
  const body = dark ? "#373836" : "#e4dfcd"
  const ink = dark ? "#cbc8bb" : "#47453d"
  const light = dark ? "#585953" : "#faf7e8"
  const shade = dark ? "#191917" : "#918b7f"
  function panel(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    top: string,
    bottom = top
  ) {
    const grad = ctx.createLinearGradient(x, y, x, y + h)
    grad.addColorStop(0, top)
    grad.addColorStop(1, bottom)
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fill()
  }

  panel(0, 0, 1000, 820, 0, body, dark ? "#292a29" : "#c4bdab")
  panel(39, 35, 922, 680, 57, shade, light)
  panel(43, 39, 914, 671, 53, dark ? "#121312" : "#615d53", body)
  panel(62, 61, 876, 629, 76, "#11120f", "#393a36")
  panel(67, 67, 866, 616, 72, "#050504")
  // Speaker slots, engraved maker's plate, adjustment dials and power switch.
  panel(58, 733, 188, 41, 4, shade, light)
  panel(60, 735, 184, 36, 3, "#242522")
  ctx.fillStyle = "#ebe7d8"
  ctx.font = "bold 24px sans-serif"
  ctx.fillText("S O L A N D R A", 65, 762, 171)
  for (let i = 0; i < 23; i++) {
    panel(281 + i * 10, 733, 6, 43, 3, light)
    panel(281 + i * 10, 733, 6, 40, 3, "#141413", shade)
  }
  panel(625, 733, 164, 45, 7, shade, light)
  panel(627, 734, 160, 40, 5, "#141413")
  for (let i = 0; i < 4; i++) {
    panel(636 + i * 38, 739, 27, 29, 14, "#86867d", "#1f201d")
    panel(639 + i * 38, 742, 21, 21, 11, "#3b3d3b")
  }
  ctx.fillStyle = ink
  ctx.font = "bold 11px monospace"
  ctx.fillText("POWER", 812, 742)
  panel(820, 749, 18, 18, 9, "#181918")
  ctx.shadowColor = "#8eff50"
  ctx.shadowBlur = 16
  panel(823, 752, 12, 12, 6, "#caff80", "#64f53a")
  ctx.shadowBlur = 0
  panel(867, 725, 72, 57, 7, shade, light)
  panel(869, 727, 68, 51, 6, "#111")
  panel(874, 731, 58, 40, 4, light, shade)

  const side = texture(640, 820)
  side.anisotropy = 8
  face.anisotropy = 4
  const s = side.image.getContext("2d")!
  const plastic = s.createLinearGradient(0, 0, 0, 820)
  plastic.addColorStop(0, body)
  plastic.addColorStop(1, shade)
  s.fillStyle = plastic
  s.fillRect(0, 0, 640, 820)
  for (const x of [90, 540]) {
    s.fillStyle = light
    s.fillRect(x, 0, 8, 820)
    s.fillStyle = shade
    s.fillRect(x, 0, 5, 820)
  }
  for (let i = 0; i < 29; i++) {
    s.fillStyle = light
    s.fillRect(150 + i * 12, 87, 7, 168)
    s.fillRect(150 + i * 12, 660, 7, 70)
    s.fillStyle = "#171713"
    s.fillRect(150 + i * 12, 84, 6, 166)
    s.fillRect(150 + i * 12, 657, 6, 70)
  }
  return { face, side, body }
}

export function contactShadow() {
  const map = texture(256, 256)
  const ctx = map.image.getContext("2d")!
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, "rgba(26,18,7,.9)")
  gradient.addColorStop(0.55, "rgba(26,18,7,.52)")
  gradient.addColorStop(1, "rgba(26,18,7,0)")
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)
  return map
}

// Bow the glass and bend its image slightly at the edges. The scanlines
// fade at small sizes to avoid aliasing on lower-resolution displays.
export const glassVertex = `
varying vec2 screenUV;
void main() {
  screenUV = uv;
  vec2 p = 2.0 * uv - 1.0;
  vec3 surface = position;
  surface.z += .038 * (1.0 - p.x*p.x) * (1.0 - p.y*p.y);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(surface, 1.0);
}`
export const glassFragment = `
uniform sampler2D artwork;
varying vec2 screenUV;
void main() {
  vec2 p = screenUV * 2.0 - 1.0;
  vec2 q = abs(p) * vec2(1.42, 1.) - vec2(1.15, .73);
  float edge = length(max(q, 0.)) + .045 * dot(p,p);
  if (edge > .32) discard;
  vec3 pixel = texture2D(artwork, .5 + p * (.467 + .017*dot(p,p))).rgb;
  pixel *= 1.15 - .22 * dot(p,p);
  pixel *= 1. - .16 * sin(185.*p.y) * (1.-smoothstep(.012, .026, fwidth(p.y)));
  float reflection = pow(max(0., 1. - distance(p,vec2(-.72,1.1))*.74),4.);
  pixel += .007 + .32 * reflection;
  pixel *= 1. - smoothstep(.215, .33, edge);
  gl_FragColor = vec4(pixel,1.);
  #include <colorspace_fragment>
}`
