import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { LinearFilter, Vector3, type Group, Quaternion, Euler } from "three"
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
type StackProps = Controls & { onReady: () => void }
const stackY = -2.66

// Bring the selected TV out of the pile so that even the bottom corner
// screens clear their neighbours. The others recede behind it.
function useMonitorZoom(selection: number | null) {
  const camera = useThree((state) => state.camera)
  const invalidate = useThree((state) => state.invalidate)
  const cabinets = useRef<Group[]>([])
  const lastSelection = useRef<number | null>(null)
  const animate = useRef<(() => void) | null>(null)

  useLayoutEffect(() => {
    if (lastSelection.current === selection) return
    lastSelection.current = selection
    const moves = cabinets.current.map((cabinet, index) => {
      const { x, y, z, width, yaw } = monitors[index]
      const from = cabinet.position.clone()
      const rotation = cabinet.quaternion.clone()
      const to = new Vector3(x, y + width * 0.44, z)
      const orientation = new Quaternion().setFromEuler(new Euler(0, yaw, 0))

      if (selection === index) {
        // The front face is 0.32 units from the pivot. Frame 0.94 units
        // vertically using the perspective camera’s vertical focal length.
        const distance =
          width * (0.32 + 0.47 * camera.projectionMatrix.elements[5])
        to.set(0, 0.015 * width, -distance)
          .applyQuaternion(camera.quaternion)
          .add(camera.position)
        to.y -= stackY
        orientation.copy(camera.quaternion)
      } else if (selection !== null) {
        to.set(0, -stackY, -2)
      }
      return (t: number) => {
        cabinet.position.lerpVectors(from, to, t)
        cabinet.quaternion.slerpQuaternions(rotation, orientation, t)
      }
    })
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
    const started = performance.now()
    animate.current = () => {
      const t = reduced ? 1 : Math.min(1, (performance.now() - started) / 500)
      const progress = selection === null ? t ** 2 : 1 - (1 - t) ** 3
      for (const move of moves) move(progress)
      if (t < 1) invalidate()
      else animate.current = null
    }
    invalidate()
  }, [camera, selection, invalidate])

  useFrame(() => animate.current?.())
  return cabinets
}

function Screen({
  index,
  shuffle,
  playing,
  focused,
}: Controls & { index: number; focused: boolean }) {
  const art = useMemo(() => {
    const map = focused ? texture(1152, 816) : texture(384, 272)
    map.generateMipmaps = false
    map.minFilter = LinearFilter
    return { artwork: { value: map } }
  }, [focused])
  const previous = useRef(-1)
  useLayoutEffect(() => {
    previous.current = -1
    return () => art.artwork.value.dispose()
  }, [art])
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
  selection,
  select,
  hover,
}: StackProps & {
  selection: number | null
  select: (selection: number | null) => void
  hover: (over: boolean) => void
}) {
  const cabinets = useMonitorZoom(selection)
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
    <group position={[0, stackY, 0]}>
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
        const focused = selection === i
        return (
          <group
            key={i}
            ref={(cabinet) => {
              if (cabinet) cabinets.current[i] = cabinet
            }}
            scale={width}
            rotation={[0, yaw, 0]}
            position={[x, y + width * 0.44, z]}
          >
            {(y === 0 || focused) && (
              <mesh position={[0, -0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={focused ? [1.23, 0.96] : [1.56, 1.4]} />
                <meshBasicMaterial
                  transparent
                  depthWrite={false}
                  map={shadow}
                />
              </mesh>
            )}
            <group
              onPointerOver={(event) => {
                event.stopPropagation()
                hover(true)
              }}
              onPointerOut={() => hover(false)}
              onClick={(event) => {
                event.stopPropagation()
                select(selection === null ? i : null)
              }}
            >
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
              <Screen
                index={i}
                playing={playing}
                shuffle={shuffle}
                focused={focused}
              />
            </group>
          </group>
        )
      })}
    </group>
  )
}

export default function Stack(props: StackProps) {
  const [selection, select] = useState<number | null>(null)
  const [hovered, hover] = useState(false)
  useEffect(() => {
    if (selection === null) return
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") select(null)
    }
    window.addEventListener("keydown", escape)
    return () => window.removeEventListener("keydown", escape)
  }, [selection])
  return (
    <Canvas
      flat
      data-zoomed={selection !== null}
      style={{
        cursor: selection !== null || hovered ? "pointer" : "auto",
        touchAction: "manipulation",
      }}
      onPointerMissed={() => select(null)}
      frameloop="demand"
      shadows="percentage"
      dpr={[1.5, 2]}
      onCreated={({ gl }) => {
        gl.shadowMap.autoUpdate = false
        gl.shadowMap.needsUpdate = true
      }}
      camera={{ position: [0, 2, 18], fov: 19.6 }}
    >
      <Installation
        {...props}
        selection={selection}
        select={select}
        hover={hover}
      />
    </Canvas>
  )
}
