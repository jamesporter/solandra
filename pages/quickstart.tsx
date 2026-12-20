import Head from "next/head"
import Link from "next/link"
import { ViewAll } from "../src/components/ViewAll"
import { QuickStartExample } from "../src/components/QuickStartExample"
import Header from "../src/components/Header"
import Footer from "../src/components/Footer"
import { TutorialCards } from "../src/components/TutorialCards"

export default function QuickStart() {
  return (
    <>
      <Head>
        <title>Tutorials and talks — Solandra</title>
      </Head>
      <Header />
      <main className="wrap max-w-3xl article-page">
        <h1>Tutorials and talks</h1>
        <p>
          Start with the <Link href="/docs/quickstart">installation guide</Link>{" "}
          or follow the steps to{" "}
          <Link href="/tutorial">draw an animated logo</Link>.
        </p>
        <div className="flex aspect-[4/3] overflow-hidden rounded-xl mb-5">
          <ViewAll />
        </div>
        <p>
          Browse the <Link href="/main">examples</Link> and select{" "}
          <strong>Source Code</strong> to see how each sketch works.
        </p>
        <h2>Tutorials</h2>
        <TutorialCards />
        <h2>Talks</h2>

        <p>
          My October 2019 workshop became{" "}
          <a href="https://algorithmicartmeetup.blogspot.com/2019/10/solandra-hands-on-tutorial-emergent.html">
            an introductory tutorial by Tariq Rashid
          </a>
          .
        </p>

        <p>
          I spoke about TypeScript and Solandra at the London TypeScript Meetup
          on 6 November 2019.
        </p>

        <p>
          At London Creative Code on 15 November 2019, I talked about why I
          created Solandra and the ideas behind it.
        </p>

        <h2>Code and packages</h2>
        <p>
          Try the{" "}
          <a href="https://codesandbox.io/p/sandbox/solandra-0-18-react-example-ll5gjg">
            React CodeSandbox
          </a>{" "}
          with Solandra v0.18, or clone the{" "}
          <a href="https://github.com/jamesporter/solandra">project</a> to run
          this Next.js site locally.
        </p>
        <p>
          Install <a href="https://www.npmjs.com/package/solandra">Solandra</a>{" "}
          with <code>pnpm add solandra</code>, <code>npm i solandra</code> or{" "}
          <code>yarn add solandra</code>.
        </p>
        <p>
          To use the{" "}
          <a href="https://www.npmjs.com/package/solandra-react">
            React wrapper
          </a>
          , run <code>npm i solandra-react solandra react react-dom</code>.
        </p>
        <QuickStartExample />
      </main>
      <Footer />
    </>
  )
}
