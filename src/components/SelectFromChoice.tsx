type SelectFromChoiceProps<T> = {
  value: T
  choices: { label: string; value: T }[]
  onSelect: (choice: T) => void
}

export default function SelectFromChoice<T>({
  value,
  choices,
  onSelect,
}: SelectFromChoiceProps<T>) {
  return (
    <div className="choices flex flex-wrap gap-1.5">
      {choices.map(({ label, value: option }) => (
        <button
          type="button"
          key={label}
          aria-pressed={option === value}
          onClick={() => onSelect(option)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
