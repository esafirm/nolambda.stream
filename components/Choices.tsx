interface ChoicesProps<T extends string> {
  label: string
  value: T
  onChange: (value: NoInfer<T>) => void
  options: { value: T; label: string }[]
}

// Which version of the sentence to show. The picked one is marked like the current page in the menu.
export default function Choices<T extends string>({
  label,
  value,
  onChange,
  options,
}: ChoicesProps<T>) {
  return (
    <fieldset className="flex flex-wrap gap-x-7 gap-y-2">
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label key={option.value} className="relative cursor-pointer">
          <input
            type="radio"
            name={label}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="peer sr-only"
          />
          <span className="block border-b-2 border-transparent py-1.5 font-medium text-gray-600 transition-colors hover:text-gray-900 peer-checked:border-primary-600 peer-checked:text-primary-700 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary-500 dark:text-gray-400 dark:hover:text-gray-100 dark:peer-checked:border-primary-500 dark:peer-checked:text-primary-500">
            {option.label}
          </span>
        </label>
      ))}
    </fieldset>
  )
}
