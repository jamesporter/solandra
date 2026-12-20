import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState } from "react"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { LinearFilter } from "three"
import SCanvas from "../../lib/sCanvas"
import sketches, { type SketchKind } from "../../examples/sketches"
import {
  cabinet,
  contactShadow,
  glassFragment,
  glassVertex,
  texture,
} from "./materials"

function channel(category: SketchKind, name: string, live = false) {
  const entry = sketches[category].sketches.find((s) => s.name === name)!
  return { ...entry, live }
}

const monitors = [
  {
    x: -2.47,
    y: 0,
    z: -0.38,
    width: 2.28,
    yaw: 0.48,
    dark: true,
    shows: [
      channel("Animated", "Lissajous", true),
      channel("Animated", "Low Resolution 3", true),
    ],
  },
  {
    x: 0,
    y: 0,
    z: 0.36,
    width: 2.34,
    yaw: -0.14,
    dark: false,
    shows: [
      channel("Highlights", "Sunburst", true),
      channel("Highlights", "Central Curves"),
    ],
  },
  {
    x: 2.5,
    y: 0,
    z: -0.33,
    width: 2.28,
    yaw: -0.52,
    dark: true,
    shows: [
      channel("Randomness and Noise", "Stacked Curves 2"),
      channel("Highlights", "Record Cover"),
    ],
  },
  {
    x: -1.27,
    y: 1.98,
    z: 0.22,
    width: 2.34,
    yaw: 0.31,
    dark: false,
    shows: [
      channel("Highlights", "Transforms Demo 2", true),
      channel("Advanced APIs", "Kaleidoscope"),
    ],
  },
  {
    x: 1.28,
    y: 1.98,
    z: -0.1,
    width: 2.02,
    yaw: -0.43,
    dark: true,
    shows: [
      channel("Randomness and Noise", "Curl Streamers"),
      channel("Isometric", "Isometric 3", true),
    ],
  },
  {
    x: -0.48,
    y: 3.96,
    z: 0.03,
    width: 1.82,
    yaw: -0.27,
    dark: false,
    shows: [
      channel("Highlights", "Curves"),
      channel("Highlights", "Dividing 2"),
    ],
  },
]
type Controls = { playing: boolean; shuffle: number }

function Screen({ index, shuffle, playing }: Controls & { index: number }) {
  const [art] = useState(() => {
    const map = texture(384, 272)
    map.generateMipmaps = false
    map.minFilter = LinearFilter
    return { artwork: { value: map } }
  })
  useEffect(() => () => art.artwork.value.dispose(), [art])
  const previous = useRef(-1)
  const elapsed = useRef(0)
  useFrame((_, delta) => {
    if (playing) elapsed.current += Math.min(0.1, delta)
    // Stagger tuning so only one of the six images changes at a time.
    const step = shuffle + Math.floor((elapsed.current + index * 2.5) / 18)
    const { shows } = monitors[index]
    const show = shows[step % shows.length]
    if (!show.live && previous.current === step) return
    previous.current = step
    const map = art.artwork.value
    const ctx = map.image.getContext("2d")!
    const { width, height } = map.image
    ctx.resetTransform()
    ctx.fillStyle = "#fff"
    ctx.fillRect(0, 0, width, height)
    show.sketch(
      new SCanvas(
        ctx,
        { width, height },
        1 + step,
        elapsed.current * 0.7 + index * 0.35
      )
    )
    map.needsUpdate = true
  })
  return (
    <mesh position={[0, 0.034, 0.322]}>
      <planeGeometry args={[0.836, 0.588, 24, 16]} />
      <shaderMaterial
        uniforms={art}
        fragmentShader={glassFragment}
        vertexShader={glassVertex}
      />
    </mesh>
  )
}

function Installation({
  playing,
  shuffle,
  onReady,
}: Controls & { onReady: () => void }) {
  const rendered = useRef(false)
  useFrame(() => {
    if (!rendered.current) {
      rendered.current = true
      onReady()
    }
  })
  const invalidate = useThree((s) => s.invalidate)
  const geometry = useMemo(
    () => new RoundedBoxGeometry(1, 0.82, 0.64, 4, 0.029),
    []
  )
  const [finishes] = useState(() => [cabinet(false), cabinet(true)])
  const [shadow] = useState(contactShadow)
  useEffect(
    () => () => {
      geometry.dispose()
      for (const { side, face } of finishes) {
        side.dispose()
        face.dispose()
      }
      shadow.dispose()
    },
    [geometry, finishes, shadow]
  )
  useEffect(() => {
    invalidate()
    if (!playing) return
    const timer = window.setInterval(() => invalidate(), 1000 / 24)
    return () => window.clearInterval(timer)
  }, [playing, shuffle, invalidate])
  return (
    <group position={[0, -2.66, 0]}>
      <hemisphereLight args={["#fffdfa", "#d5c9ae", 1.65]} />
      <directionalLight
        position={[-4, 9, 4]}
        intensity={2.6}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.024}
        shadow-radius={6}
      />
      <directionalLight position={[4, 4, -4]} intensity={1.3} />
      {monitors.map(({ x, y, z, width, yaw, dark }, i) => {
        const { face, body, side } = finishes[Number(dark)]
        return (
          <group
            key={i}
            scale={width}
            rotation={[0, yaw, 0]}
            position={[x, y + width * 0.44, z]}
          >
            {y === 0 && (
              <mesh position={[0, -0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[1.56, 1.4]} />
                <meshBasicMaterial
                  transparent
                  depthWrite={false}
                  map={shadow}
                />
              </mesh>
            )}
            <mesh position={[0, -0.41, 0]}>
              <boxGeometry args={[0.88, 0.06, 0.56]} />
              <meshStandardMaterial color="#242420" />
            </mesh>
            <mesh geometry={geometry} castShadow receiveShadow>
              {[side, side, null, null, face, null].map((map, j) => (
                <meshStandardMaterial
                  key={j}
                  attach={`material-${j}`}
                  map={map}
                  color={map ? "white" : body}
                  roughness={0.62}
                />
              ))}
            </mesh>
            <Screen index={i} playing={playing} shuffle={shuffle} />
          </group>
        )
      })}
    </group>
  )
}

export default function Stack(props: Controls & { onReady: () => void }) {
  return (
    <Canvas
      flat
      frameloop="demand"
      shadows="percentage"
      dpr={[1.5, 2]}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false
        gl.shadowMap.needsUpdate = true
      }}
      camera={{ position: [0, 2, 18], fov: 19.6 }}
    >
      <Installation {...props} />
    </Canvas>
  )
}
