import type { NextPage } from "next"
import Head from "next/head"

import Footer from "../src/components/Footer"
import {
  ArrowDownTrayIcon,
  CodeBracketIcon,
  InformationCircleIcon,
} from "@heroicons/react/24/outline"

import { SVGSketch } from "../src/components/SVGSketch"
import Header from "../src/components/Header"

const Other: NextPage = () => {
  return (
    <>
      <Head>
        <title>Solandra - Other Platforms</title>
        <meta
          name="description"
          content="Solandra for SVG graphics and Flutter apps."
        />
        <link rel="icon" type="image/png" href="/images/icon.png" />
      </Head>

      <Header />
      <main className="wrap collection">
        <div className="eyebrow">Solandra</div>
        <h1>Other Platforms</h1>

        <p>Solandra also has versions for SVG graphics and Flutter apps.</p>

        <div className="platforms">
          <section>
            <h2>Solandra Flutter</h2>
            <p>
              Solandra Flutter brings the drawing API to Flutter apps. Use hot
              reload to see changes as you work on a sketch.
            </p>

            <a
              href="https://solandra-flutter.netlify.app/#/"
              target="_blank"
              rel="noreferrer"
            >
              <img
                src="/images/solandra-flutter.png"
                alt="Example of Solandra Flutter App"
                className="w-full object-contain aspect-square"
              />
            </a>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://github.com/jamesporter/solandra-flutter"
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                <CodeBracketIcon />
                Docs and source
              </a>

              <a
                href="https://pub.dev/packages/solandra"
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                <ArrowDownTrayIcon />
                Dart package
              </a>
            </div>
          </section>

          <section>
            <h2>Solandra SVG</h2>
            <p>
              Solandra SVG creates vector graphics with a chained drawing API. I
              built it to make images for pen plotters.
            </p>

            <a
              href="https://solandra-svg.netlify.app/"
              target="_blank"
              rel="noreferrer"
            >
              <SVGSketch
                sketch={(s) => {
                  s.times(40, () => {
                    s.strokedPath((attr) =>
                      attr.fill(s.sample([220, 210, 320, 175]), 90, 50, 0.1)
                    )
                      .moveTo(s.randomPoint())
                      .arcTo(s.randomPoint())
                  })
                }}
                width={100}
                height={100}
                className="w-full bg-white"
              />
            </a>

            <div className="flex flex-wrap gap-3">
              <a
                href="https://github.com/jamesporter/solandra-svg"
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                <CodeBracketIcon />
                Source code
              </a>

              <a
                href="https://solandra-svg.netlify.app/"
                target="_blank"
                rel="noreferrer"
                className="btn"
              >
                <InformationCircleIcon />
                Documentation
              </a>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Other
