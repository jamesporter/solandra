export function Logo() {
  return (
    <svg
      viewBox="0 0 40 40"
      width="36"
      height="36"
      aria-hidden="true"
      fill="var(--orange)"
    >
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          transform={`rotate(${22.5 * i} 20 20)`}
          d="M18 0h4l-1 15h-2z"
        />
      ))}
    </svg>
  )
}
