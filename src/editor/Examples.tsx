import { useRef, useState } from "react"
import {
  CheckIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  Squares2X2Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline"
import styles from "./Editor.module.css"

export type Example = {
  name: string
  code: string
  category: string
  index: number
}

export default function Examples({
  examples,
  selected,
  choose,
}: {
  examples: Example[]
  selected: Example
  choose: (value: Example) => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [search, setSearch] = useState("")
  const [open, setOpen] = useState(false)
  const groups = new Map<string, Example[]>()
  for (const item of open ? examples : []) {
    if (
      !`${item.category} ${item.name}`
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    )
      continue
    if (!groups.has(item.category)) groups.set(item.category, [])
    groups.get(item.category)!.push(item)
  }
  return (
    <>
      <button
        className={styles.examples}
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
        aria-haspopup="dialog"
      >
        <Squares2X2Icon /> Examples <ChevronDownIcon />
      </button>
      <dialog
        ref={dialog}
        className={styles.picker}
        aria-label="Examples"
        onClose={() => {
          setSearch("")
          setOpen(false)
        }}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <div className={styles.search}>
            <MagnifyingGlassIcon />
            <input
              type="search"
              autoFocus
              value={search}
              placeholder="Search examples…"
              aria-label="Search examples"
              onChange={(event) => setSearch(event.target.value)}
            />
            <button
              aria-label="Close examples"
              onClick={() => dialog.current?.close()}
            >
              <XMarkIcon />
            </button>
          </div>
          <div className={styles.list} key={search}>
            {!groups.size && <p>No matching examples</p>}
            {Array.from(groups, ([category, items]) => (
              <section key={category}>
                <h2>{category}</h2>
                {items.map((item) => (
                  <button
                    key={item.index}
                    aria-current={item === selected}
                    onClick={() => {
                      choose(item)
                      dialog.current?.close()
                    }}
                  >
                    {item.name}
                    {item === selected && <CheckIcon />}
                  </button>
                ))}
              </section>
            ))}
          </div>
        </div>
      </dialog>
    </>
  )
}
