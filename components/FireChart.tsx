import { KeyboardEvent, PointerEvent, useState } from 'react'
import type { FireYear } from '@/lib/fire'
import { formatIDR } from '@/lib/format'

const formatShort = (amount: number) =>
  amount.toLocaleString('id-ID', { notation: 'compact', compactDisplay: 'long' })

// Round steps for the grid, so there are two to four lines
function gridOf(max: number) {
  const power = Math.pow(10, Math.floor(Math.log10(max)))
  const step = [0.25, 0.5, 1, 2.5].map((n) => n * power).find((n) => max / n < 5)
  return Array.from({ length: Math.floor(max / step) }, (_, i) => (i + 1) * step)
}

interface FireChartProps {
  years: FireYear[]
  retire: number
  freeAt?: number
}

// What you have against what you need, by age. The line above it reads out the age you point at.
export default function FireChart({ years, retire, freeAt }: FireChartProps) {
  const [pointed, setPointed] = useState<number | null>(null)

  const first = years[0].age
  const last = years[years.length - 1].age
  const max = Math.max(...years.flatMap((year) => [year.portfolio, year.target])) * 1.05
  const x = (age: number) => ((age - first) / (last - first)) * 100
  const y = (amount: number) => 100 - (amount / max) * 100
  const line = (key: 'portfolio' | 'target') =>
    years.map((year) => `${x(year.age)},${y(year[key])}`).join(' ')

  const age = Math.min(Math.max(pointed ?? retire, first), last)
  const at = years[age - first]
  const crossing = freeAt === undefined ? undefined : years[freeAt - first]
  const ages = years.map((year) => year.age).filter((value) => value % 5 === 0)

  const point = (e: PointerEvent<HTMLDivElement>) => {
    const { left, width } = e.currentTarget.getBoundingClientRect()
    setPointed(Math.round(first + ((e.clientX - left) / width) * (last - first)))
  }

  const step = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]
    if (!by) return
    e.preventDefault()
    setPointed(Math.min(Math.max(age + by, first), last))
  }

  return (
    <div>
      <p className="flex flex-wrap gap-x-6 gap-y-1 text-gray-600 dark:text-gray-400">
        <span className="font-bold tabular-nums text-gray-900 dark:text-gray-100">At {age}</span>
        <span>
          <span
            aria-hidden="true"
            className="mr-2 inline-block w-5 border-t-2 border-primary-600 align-middle dark:border-primary-500"
          />
          you have{' '}
          <span className="font-semibold tabular-nums text-gray-900 dark:text-gray-100">
            {formatIDR(at.portfolio)}
          </span>
        </span>
        <span>
          <span
            aria-hidden="true"
            className="mr-2 inline-block w-5 border-t-2 border-dashed border-gray-500 align-middle dark:border-gray-400"
          />
          and need{' '}
          <span className="font-semibold tabular-nums text-gray-900 dark:text-gray-100">
            {formatIDR(at.target)}
          </span>
        </span>
      </p>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Age"
        aria-valuemin={first}
        aria-valuemax={last}
        aria-valuenow={age}
        aria-valuetext={`At ${age} you have ${formatIDR(at.portfolio)} and need ${formatIDR(
          at.target
        )}`}
        onPointerDown={point}
        onPointerMove={point}
        onPointerLeave={() => setPointed(null)}
        onBlur={() => setPointed(null)}
        onKeyDown={step}
        className="relative ml-[4.5rem] mt-5 h-60 cursor-crosshair touch-pan-y select-none border-b border-gray-300 dark:border-gray-600 sm:h-80"
      >
        {gridOf(max).map((amount) => (
          <div
            key={amount}
            className="absolute inset-x-0 border-t border-gray-200 dark:border-gray-800"
            style={{ top: `${y(amount)}%` }}
          >
            <span className="absolute right-full -translate-y-1/2 whitespace-nowrap pr-2 text-sm text-gray-500 dark:text-gray-400">
              {formatShort(amount)}
            </span>
          </div>
        ))}
        <div
          className="absolute inset-y-0 w-px bg-gray-400 dark:bg-gray-500"
          style={{ left: `${x(age)}%` }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full overflow-visible"
          fill="none"
          strokeWidth={2}
          strokeLinejoin="round"
        >
          <polyline
            points={line('target')}
            vectorEffect="non-scaling-stroke"
            strokeDasharray="5 4"
            className="stroke-gray-500 dark:stroke-gray-400"
          />
          <polyline
            points={line('portfolio')}
            vectorEffect="non-scaling-stroke"
            className="stroke-primary-600 dark:stroke-primary-500"
          />
        </svg>
        {crossing && (
          <span
            className="absolute -ml-1.5 -mt-1.5 h-3 w-3 rounded-full bg-primary-600 ring-2 ring-white dark:bg-primary-500 dark:ring-gray-900"
            style={{ left: `${x(freeAt)}%`, top: `${y(crossing.portfolio)}%` }}
          />
        )}
      </div>
      <div
        aria-hidden="true"
        className="relative ml-[4.5rem] mt-2 h-5 text-sm tabular-nums text-gray-500 dark:text-gray-400"
      >
        {ages.map((value) => (
          <span
            key={value}
            className={`absolute ${
              value === first ? '' : value === last ? '-translate-x-full' : '-translate-x-1/2'
            }`}
            style={{ left: `${x(value)}%` }}
          >
            {value}
          </span>
        ))}
      </div>
    </div>
  )
}
