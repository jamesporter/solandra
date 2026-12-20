import Head from "next/head"
import { ViewAll } from "../src/components/ViewAll"

export default function ViewAllPage() {
  return (
    <div className="flex flex-col w-full h-dvh">
      <Head>
        <title>Slideshow — Solandra</title>
      </Head>
      <ViewAll fullscreen />
    </div>
  )
}
