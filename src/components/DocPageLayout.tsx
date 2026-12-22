import Head from "next/head"
import { ReactNode, useState } from "react"
import Header from "./Header"
import Link from "next/link"
import { usePathname } from "next/navigation"
import cx from "classnames"
import { ChevronDownIcon } from "@heroicons/react/24/outline"
import Footer from "./Footer"

const links = [
  {
    href: "/docs/introduction",
    name: "Introduction",
  },
  {
    href: "/docs/quickstart",
    name: "Get Started",
  },
  {
    href: "/docs/canvas-basics",
    name: "Canvas Basics",
  },
  {
    href: "/docs/shapes",
    name: "Shapes",
  },
  {
    href: "/docs/paths",
    name: "Paths & Curves",
  },
  {
    href: "/docs/iteration",
    name: "Iteration",
  },
  {
    href: "/docs/randomness",
    name: "Randomness & Noise",
  },
  {
    href: "/docs/colors",
    name: "Colour & Palettes",
  },
  {
    href: "/docs/transforms",
    name: "Transforms & Clipping",
  },
  {
    href: "/docs/text",
    name: "Text",
  },
  {
    href: "/docs/animation",
    name: "Animation & Time",
  },
  {
    href: "/docs/vectors-and-utilities",
    name: "Vectors & Utilities",
  },
  {
    href: "/docs/shaders",
    name: "Shaders & Images",
  },
  {
    href: "/docs/python",
    name: "Python",
  },
  {
    href: "/docs/release-notes",
    name: "Release Notes",
  },
]

export function DocLinks() {
  const pathname = usePathname()
  // Collapse the contents on narrow screens to keep the article visible.
  const [open, setOpen] = useState(false)

  const current = links.find(({ href }) => pathname.includes(href))

  return (
    <nav className="contents-list print:hidden">
      <h3 className="eyebrow max-lg:hidden">Contents</h3>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="doc-contents"
        className="lg:hidden flex flex-row items-center gap-2 text-left"
      >
        <span>Contents</span>
        {current && (
          <span className="text-[var(--muted)] font-normal truncate">
            {current.name}
          </span>
        )}
        <ChevronDownIcon
          className={cx("h-5 w-5 ml-auto shrink-0 transition-transform", {
            "rotate-180": open,
          })}
        />
      </button>

      <div
        id="doc-contents"
        className={cx("flex flex-col", { "max-lg:hidden": !open })}
      >
        {links.map(({ href, name }, _i) => {
          const active = pathname.includes(href)
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? "page" : undefined}
            >
              {name}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}

export function DocPageLayout({ children }: { children: ReactNode }) {
  const path = usePathname()
  const index = links.findIndex((l) => l.href === path)
  const next = links[index + 1]
  const prev = links[index - 1]
  return (
    <>
      <Head>
        <title>
          {links[index]
            ? `${links[index].name} — Solandra docs`
            : "Solandra docs"}
        </title>
      </Head>
      <Header />
      <div className="wrap docs-layout">
        <DocLinks />
        <main className="article-page @container min-w-0">
          {children}
          <div className="article-links print:hidden">
            {prev && <Link href={prev.href}>← {prev.name}</Link>}
            {next && (
              <Link className="ml-auto text-right" href={next.href}>
                {next.name} →
              </Link>
            )}
          </div>
        </main>
      </div>
      <Footer />
    </>
  )
}
