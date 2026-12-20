import Head from "next/head"
import ExampleLinks from "../src/components/ExampleLinks"
import { useEffect, useRef } from "react"
import Footer from "../src/components/Footer"
import Header from "../src/components/Header"
import { RegularPolygon, SCanvas, Sketch, Star, renderShader } from "../src/lib"

const shaderOne = /* glsl */ `
void main() {
  vec2 r_pos = gl_FragCoord.xy / u_resolution;
  gl_FragColor = vec4(r_pos.x, r_pos.y, rand(r_pos), 1.0);
}
`

// A generic noise shader
const noiseShader = /* glsl */ `
vec3 mod289(vec3 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec2 mod289(vec2 x) {
  return x - floor(x * (1.0 / 289.0)) * 289.0;
}

vec3 permute(vec3 x) {
  return mod289(((x*34.0)+10.0)*x);
}

float snoise(vec2 v)
  {
  const vec4 C = vec4(0.211324865405187, 
                      0.366025403784439, 
                     -0.577350269189626, 
                      0.024390243902439);
  vec2 i  = floor(v + dot(v, C.yy) );
  vec2 x0 = v -   i + dot(i, C.xx);

  vec2 i1;
  i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;

  i = mod289(i);
  vec3 p = permute( permute( i.y + vec3(0.0, i1.y, 1.0 ))
		+ i.x + vec3(0.0, i1.x, 1.0 ));

  vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
  m = m*m ;
  m = m*m ;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;

  m *= 1.79284291400159 - 0.85373472095314 * ( a0*a0 + h*h );

  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
    gl_FragColor = vec4(
        snoise(gl_FragCoord.xy * 8.0 / u_resolution),
        snoise(gl_FragCoord.xy * 7.0 / u_resolution),
        snoise(gl_FragCoord.xy * 3.0 / u_resolution),
        1.0);
}
`

// Fixed-size canvas for the shader examples below.
function ShaderExampleCanvas({ sketch }: { sketch: Sketch }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = ref.current?.getContext("2d")
    if (ctx) {
      const s = new SCanvas(ctx, { width: 320, height: 320 })
      sketch(s)
    }
  }, [])

  return (
    <canvas
      className="w-full max-w-[360px] aspect-square mx-auto my-4 rounded-lg"
      ref={ref}
      width={320}
      height={320}
    />
  )
}

export default function Shaders() {
  return (
    <>
      <Header />

      <Head>
        <title>Shaders — Solandra</title>
      </Head>
      <main className="wrap collection">
        <div className="eyebrow">Examples / Preview</div>
        <h1>Shaders</h1>
        <p>
          Render GLSL fragment shaders to images, then draw them in a sketch.
          Use clipping and blend modes to combine them with shapes. You can also
          pass rendered sketches or shader images into another shader.
        </p>

        <ExampleLinks />
        <div className="article-page">
          <p>
            See{" "}
            <a href="https://github.com/jamesporter/solandra/blob/main/pages/shaders.tsx">
              the source code for this page
            </a>{" "}
            for the full examples.
          </p>

          <p>
            These examples draw a shader image, clip it to a polygon, and blend
            noise with a background and star.
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <ShaderExampleCanvas
              sketch={(s) => {
                const gradient = renderShader({
                  shader: shaderOne,
                  includes: ["rand"],
                })
                s.drawImage({ image: gradient })
              }}
            />

            <ShaderExampleCanvas
              sketch={(s) => {
                const gradient = renderShader({
                  shader: shaderOne,
                  includes: ["rand"],
                })

                s.withClipping(
                  new RegularPolygon({ n: 8, r: 0.45, at: s.meta.center }),
                  () => {
                    s.drawImage({ image: gradient })
                  }
                )
              }}
            />

            <ShaderExampleCanvas
              sketch={(s) => {
                const noise = renderShader({ shader: noiseShader })

                s.background(50, 30, 80)

                s.withBlendMode("soft-light", () => {
                  s.drawImage({ image: noise })
                })

                s.setFillColor(210, 60, 40, 0.8)
                s.fill(new Star({ at: s.meta.center, r: 0.4, n: 5 }))
              }}
            />
          </div>
          <h2>Stacking and Combining</h2>

          <ShaderExampleCanvas
            sketch={(s) => {
              const staticBg = renderShader({
                shader: /* glsl */ `void main() {
                vec2 r_pos = gl_FragCoord.xy / u_resolution;
                gl_FragColor = vec4(vec3(rand(r_pos) * vec3(1.0, 0.3, 0.2)), 1.0);
            }`,
                includes: ["rand"],
              })

              const gradient = renderShader({
                shader: /* glsl */ `void main() {
                vec2 r_pos = gl_FragCoord.xy / u_resolution;
                float c = 1.0 - distance(r_pos, vec2(0.5));
                gl_FragColor = vec4(vec3(c), 1.0);
              }`,
              })

              s.withClipping(
                new Star({ at: s.meta.center, r: 0.2, r2: 0.4, n: 12 }),
                () => {
                  s.drawImage({ image: staticBg })
                }
              )

              s.withBlendMode("soft-light", () => {
                s.drawImage({ image: gradient })
              })
            }}
          />
        </div>
      </main>
      <Footer />
    </>
  )
}
