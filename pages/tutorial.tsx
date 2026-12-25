import Head from "next/head"
import Link from "next/link"
import Header from "../src/components/Header"
import Footer from "../src/components/Footer"
import {
  One,
  Two,
  Three,
  Four,
  Five,
  Six,
} from "../src/components/CodeAndSketchExamples"

export default function Tutorial() {
  return (
    <>
      <Head>
        <title>Drawing with Solandra</title>
      </Head>
      <Header />
      <main className="article-page wrap max-w-3xl">
        <h1>Draw an animated logo</h1>
        <p>
          Build a logo from a series of polygons, starting with its background.
          Colours use HSL: hue (0–360), saturation (0–100) and lightness
          (0–100), with optional alpha (0–1) for opacity.
        </p>

        <p>
          A sketch is a function that takes an SCanvas, called p in these
          examples.
        </p>

        <One />

        <p>
          Set a fill colour, then pass a shape to fill. To stroke its outline,
          use draw instead.
        </p>

        <Two />

        <p>
          Points use [x, y] coordinates. Common options have short names, such
          as w for width.
        </p>

        <p>Use forTiling to repeat the shape across a grid:</p>

        <Three />

        <p>
          The configuration sets ten square tiles across, with a margin around
          the canvas.
        </p>

        <p>
          The callback receives each tile&apos;s position, size, centre and
          index. Here, the index determines its colour.
        </p>

        <p>
          Next, use forHorizontal to draw a row of polygons. It takes the same
          callback arguments as forTiling:
        </p>

        <Four />

        <p>
          Use p.t, the time in seconds, to animate the polygons. Sine and cosine
          make their properties vary smoothly:
        </p>

        <Five />

        <p>Combine these steps to draw the animated logo:</p>

        <Six />

        <h2>Principles</h2>

        <p>
          I built Solandra to make sketches easy to change and experiment with.
          My{" "}
          <a
            href="https://archive.amimetic.co.uk/art/"
            className="text-blue-700 underline dark:text-sky-400"
          >
            essays
          </a>{" "}
          describe the ideas behind it.
        </p>
        <ul className="list-inside list-disc">
          <li className="pb-1">
            Use TypeScript for autocomplete and type checking.
          </li>
          <li className="pb-1">
            Assume some JavaScript or TypeScript experience.
          </li>
          <li className="pb-1">
            Work with tiles, rows and shapes in drawing loops.
          </li>
          <li className="pb-1">
            Prioritise quick experimentation over rendering speed.
          </li>
          <li className="pb-1">
            Provide helpers for common tasks such as seeded randomness.
          </li>
          <li className="pb-1">
            Describe shapes with configuration objects and draw them with
            ordinary functions and loops.
          </li>
        </ul>

        <h2>Practice</h2>
        <p>Some of the practical implications:</p>

        <ul className="list-inside list-disc">
          <li className="pb-1">
            Sketches always have width 1, height depends on aspect ratio.
          </li>
          <li className="pb-1">Angles in radians.</li>
          <li className="pb-1">Points are [number, number].</li>
          <li className="pb-1">Colours in hsl(a).</li>
          <li className="pb-1">
            Describe curves by their size, direction and shape.
          </li>
        </ul>

        <Link className="btn primary" href="/main">
          Explore the examples
        </Link>
      </main>
      <Footer />
    </>
  )
}
