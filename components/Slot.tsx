import { ChangeEvent } from 'react'

const slotClass = 'code-slot page-slot tabular-nums'
// Dots, commas and spaces are about half as wide as a digit
const widthOf = (text: string) => {
  const narrow = (text.match(/[., ]/g) ?? []).length
  return { width: `calc(${Math.max(text.length - narrow / 2, 2)}ch + 0.9em)` }
}

interface SlotProps {
  label: string
  value: string
  onChange: (value: string) => void
}

// A word in a sentence that you can change
export function TextSlot({
  label,
  value,
  onChange,
  placeholder = '',
}: SlotProps & { placeholder?: string }) {
  return (
    <input
      type="text"
      aria-label={label}
      value={value}
      placeholder={placeholder}
      autoCapitalize="none"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      onChange={(e) => onChange(e.target.value)}
      className={slotClass}
      style={widthOf(value || placeholder)}
    />
  )
}

// 1234567.5 is shown the Indonesian way, 1.234.567,5
function format(value: string) {
  const [whole, decimals] = value.split('.')
  if (!whole) return ''
  const grouped = Number(whole).toLocaleString('id-ID')
  return decimals === undefined ? grouped : `${grouped},${decimals}`
}

// Keeps a plain number, like 1234567.5. A dot typed at the end starts the decimals too.
function parse(text: string, decimals: boolean) {
  const [whole, ...rest] = text
    .replace(/\.$/, ',')
    .replace(/[^\d,]/g, '')
    .split(',')
  return decimals && rest.length && whole ? `${whole}.${rest.join('').slice(0, 2)}` : whole
}

export function NumberSlot({
  label,
  value,
  onChange,
  decimals = false,
  maxLength = 17,
}: SlotProps & { decimals?: boolean; maxLength?: number }) {
  const text = format(value)

  // The dots move as you type, so put the caret back where it was, counted from the end
  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>) => {
    const fromEnd = target.value.length - target.selectionStart
    onChange(parse(target.value, decimals))
    requestAnimationFrame(() => {
      const caret = Math.max(target.value.length - fromEnd, 0)
      if (document.activeElement === target) target.setSelectionRange(caret, caret)
    })
  }

  return (
    <input
      type="text"
      inputMode={decimals ? 'decimal' : 'numeric'}
      aria-label={label}
      value={text}
      maxLength={maxLength}
      autoComplete="off"
      onChange={handleChange}
      className={slotClass}
      style={widthOf(text)}
    />
  )
}

// `after` is the punctuation that has to stay on the same line
export function MoneySlot({
  after,
  ...slot
}: Parameters<typeof NumberSlot>[0] & { after?: string }) {
  return (
    <span className="whitespace-nowrap">
      Rp <NumberSlot {...slot} />
      {after}
    </span>
  )
}

export function SelectSlot({ label, value, onChange, options }: SlotProps & { options: string[] }) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={slotClass}
      style={widthOf(value)}
    >
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </select>
  )
}
