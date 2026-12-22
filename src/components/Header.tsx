import {
  ArrowDownTrayIcon,
  Bars2Icon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import Link from "next/link"
import { useRouter } from "next/router"
import { useState } from "react"
import { useCommandMenu, useIsApple } from "./CommandMenu"
import { ThemeSwitcher } from "./ThemeSwitcher"
import { Logo } from "./Logo"

export const repository = "https://github.com/jamesporter/solandra"

export default function Header() {
  const { open } = useCommandMenu()
  const isApple = useIsApple()
  const [expanded, setExpanded] = useState(false)
  const { pathname } = useRouter()

  return (
    <header className="site-header print:hidden">
      <div className="wrap flex items-center">
        <Link href="/" className="brand">
          <Logo />
          Solandra
        </Link>
        <div className="site-links" id="site-links" data-open={expanded}>
          <Link
            href="/main"
            aria-current={pathname === "/main" ? "page" : undefined}
          >
            Examples
          </Link>
          <Link href="/editor" prefetch={false}>
            Editor
          </Link>
          <Link
            href="/docs/introduction"
            aria-current={pathname.startsWith("/docs/") ? "page" : undefined}
          >
            Docs
          </Link>
          <Link href="/viewAll">Slideshow</Link>
          <a href="/solandra-book.epub" download>
            Book <ArrowDownTrayIcon className="size-4" />
          </a>
        </div>
        <div className="ml-auto flex items-center gap-3 md:gap-5">
          <button
            onClick={open}
            aria-label="Search Solandra"
            className="site-search"
          >
            <MagnifyingGlassIcon className="size-[18px]" />
            <span className="max-lg:hidden">Search</span>
            <kbd className="max-lg:hidden">{isApple ? "⌘" : "Ctrl"} K</kbd>
          </button>
          <ThemeSwitcher />
          <a href={repository} aria-label="GitHub" className="max-sm:hidden">
            <svg
              viewBox="0 0 24 24"
              width="23"
              height="23"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 .4A11.9 11.9 0 0 0 8.2 23.6c.6.1.8-.3.8-.6v-2.3c-3.3.7-4-1.4-4-1.4-.5-1.4-1.3-1.8-1.3-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.9 2.8 1.4 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.2-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.3 2.9.2 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.8 1.1.8 2.2V23c0 .3.2.7.8.6A11.9 11.9 0 0 0 12 .4Z" />
            </svg>
          </a>
          <button
            className="md:hidden"
            aria-label="Menu"
            aria-expanded={expanded}
            aria-controls="site-links"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <XMarkIcon className="size-6" />
            ) : (
              <Bars2Icon className="size-6" />
            )}
          </button>
        </div>
      </div>
    </header>
  )
}
