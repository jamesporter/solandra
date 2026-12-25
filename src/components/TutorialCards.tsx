import { ArrowUpRightIcon } from "@heroicons/react/24/outline"

const tutorials = [
  ["sol", "Draw from instructions by Sol LeWitt", "solving-sol-with-solandra"],
  [
    "icons",
    "Design generative app icons",
    "generative-icon-design-a-solandra-tutorial",
  ],
  [
    "wallpaper",
    "Create wallpapers inspired by iOS 13",
    "apple-style-wallpaper",
  ],
  ["watercolour", "Paint with watercolour effects", "watercolour"],
]

export function TutorialCards() {
  return (
    <div className="grid grid-cols-2 gap-4 sm:gap-7">
      {tutorials.map(([image, title, path]) => (
        <a
          href={`https://archive.amimetic.co.uk/art/${path}/`}
          key={image}
          className="tutorial-card"
        >
          <img
            src={`/images/${image}.png`}
            alt=""
            loading="lazy"
            className="aspect-square w-full rounded-lg object-cover"
          />
          <span className="mt-3 flex items-start justify-between gap-2 text-sm font-semibold sm:text-base">
            {title}
            <ArrowUpRightIcon className="size-5 shrink-0" />
          </span>
        </a>
      ))}
    </div>
  )
}
