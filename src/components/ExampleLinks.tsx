import Link from "next/link"
import sketches, { sketchKinds } from "../examples/sketches"
import { useRouter } from "next/router"

const categories = [
  ...sketchKinds.map((name) => ({ name, path: sketches[name].path })),
  { name: "Shaders", path: "/shaders" },
]

export default function ExampleLinks() {
  const { pathname } = useRouter()
  return (
    <nav className="categories" aria-label="Example categories">
      {categories.map(({ name, path }) => (
        <Link
          key={path}
          href={path}
          aria-current={path === pathname ? "page" : undefined}
        >
          {name}
        </Link>
      ))}
    </nav>
  )
}
