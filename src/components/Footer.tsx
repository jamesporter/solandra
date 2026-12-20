import Link from "next/link"
import { Logo } from "./Logo"
import { repository } from "./Header"

export default function Footer() {
  return (
    <footer className="site-footer print:hidden">
      <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-4">
        <Link className="brand" href="/">
          <Logo />
          Solandra
        </Link>
        <span className="mr-auto">
          Made by <a href="https://www.amimetic.co.uk">James Porter</a>
        </span>
        <Link href="/other-platforms">Other platforms</Link>
        <Link href="/docs/release-notes">Release notes</Link>
        <a href={repository + "/blob/main/llm.md"}>AI reference</a>
        <a href={repository}>GitHub</a>
      </div>
    </footer>
  )
}
