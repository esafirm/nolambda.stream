import { KeyboardEvent, useEffect, useState } from 'react'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { Answer, Heading, linkStyle, Note, Sentence } from '@/components/Sentence'
import ToolHeader from '@/components/ToolHeader'
import siteMetadata from '@/data/siteMetadata'
import { monthlyAmount } from '@/lib/expense-amount'
import { formatIDR, formatNumber } from '@/lib/format'

const STORAGE_KEY = 'monthly-expenses'

// What is saved in the browser. Expenses saved before `text` existed only have the amount.
interface Expense {
  category: string
  group: string
  amount: number
  text?: string
}

const SAVINGS = 'Savings'

// `category` is the name an expense is saved under, so it can't change
const GROUPS = [
  {
    key: 'Housing',
    label: 'Housing',
    items: [
      { category: 'Rent', label: 'Rent or mortgage' },
      { category: 'Utilities', label: 'Utilities', hint: 'Electricity, water, gas' },
      { category: 'Internet', label: 'Internet and phone' },
    ],
  },
  {
    key: 'Food',
    label: 'Food',
    items: [
      { category: 'Groceries', label: 'Groceries' },
      { category: 'Eating Out', label: 'Eating out' },
      { category: 'Coffee', label: 'Coffee and snacks' },
    ],
  },
  {
    key: 'Transport',
    label: 'Transport',
    items: [
      { category: 'Fuel', label: 'Fuel or public transport' },
      { category: 'Parking', label: 'Parking and tolls' },
      { category: 'Ride Share', label: 'Ojek and taxis' },
    ],
  },
  {
    key: 'Insurance',
    label: 'Insurance',
    items: [
      { category: 'Health Insurance', label: 'Health insurance' },
      { category: 'Life Insurance', label: 'Life and other insurance' },
    ],
  },
  {
    key: 'Debt',
    label: 'Debt',
    items: [{ category: 'Debt', label: 'Credit cards and loans' }],
  },
  {
    key: 'Lifestyle',
    label: 'Lifestyle',
    items: [
      { category: 'Entertainment', label: 'Entertainment', hint: 'Movies, concerts, hobbies' },
      { category: 'Shopping', label: 'Shopping', hint: 'Clothes, gadgets' },
      { category: 'Subscriptions', label: 'Subscriptions', hint: 'Netflix, Spotify, cloud' },
    ],
  },
  {
    key: 'Health',
    label: 'Health',
    items: [{ category: 'Health', label: 'Gym, medical and wellness' }],
  },
  { key: 'Other', label: 'Other', items: [{ category: 'Other', label: 'Anything else' }] },
  {
    key: SAVINGS,
    label: 'Savings',
    items: [{ category: SAVINGS, label: 'Saved or invested', hint: 'Not counted as spending' }],
  },
]

const totalOf = (expenses: Expense[]) => expenses.reduce((sum, { amount }) => sum + amount, 0)

function load(): Expense[] {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []
    const isKnown = ({ group }: Expense) => GROUPS.some(({ key }) => key === group)
    return saved.map((expense) => (isKnown(expense) ? expense : { ...expense, group: 'Other' }))
  } catch {
    return []
  }
}

function save(expenses: Expense[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  } catch {
    // Private windows can refuse. The page still works, it just won't remember.
  }
}

// Enter goes to the next amount, like answering the next question
function focusNext(e: KeyboardEvent<HTMLInputElement>) {
  if (e.key !== 'Enter') return
  e.preventDefault()
  const inputs = Array.from(document.querySelectorAll<HTMLInputElement>('[data-amount]'))
  inputs[inputs.indexOf(e.currentTarget) + 1]?.focus()
}

interface AmountRowProps {
  label: string
  hint?: string
  expense?: Expense
  onChange: (text: string) => void
}

function AmountRow({ label, hint, expense, onChange }: AmountRowProps) {
  const text = expense ? expense.text ?? formatNumber(expense.amount) : ''
  const isUnreadable = text.trim() !== '' && !/^[\s0]*$/.test(text) && !expense.amount
  // A tidy number already says it. Anything else shows what it was read as.
  const isWorkedOut = expense?.amount > 0 && text.trim() !== formatNumber(expense.amount)

  return (
    <li>
      <label className="flex items-start justify-between gap-4 py-2">
        <span className="min-w-0 pt-1 leading-6 text-gray-900 dark:text-gray-100">
          {label}
          <span
            className={`block text-sm ${
              isUnreadable ? 'text-red-700 dark:text-red-400' : 'text-gray-500 dark:text-gray-400'
            }`}
          >
            {isUnreadable
              ? 'Try something like 500rb'
              : isWorkedOut
              ? `${formatIDR(expense.amount)} a month`
              : hint}
          </span>
        </span>
        <input
          type="text"
          data-amount
          value={text}
          aria-invalid={isUnreadable}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={focusNext}
          className="code-slot page-slot amount-slot w-36 shrink-0 tabular-nums sm:w-44"
        />
      </label>
    </li>
  )
}

function Breakdown({ expenses }: { expenses: Expense[] }) {
  const total = totalOf(expenses)
  const groups = GROUPS.map(({ key, label }) => ({
    label,
    amount: totalOf(expenses.filter((expense) => expense.group === key)),
  })).filter(({ amount }) => amount > 0)
  const biggest = Math.max(...groups.map(({ amount }) => amount))

  return (
    <ul className="mt-4 space-y-4">
      {groups.map(({ label, amount }) => (
        <li key={label}>
          <div className="flex items-baseline justify-between gap-4 tabular-nums text-gray-600 dark:text-gray-400">
            <span className="text-gray-900 dark:text-gray-100">{label}</span>
            <span>
              {formatIDR(amount)}
              <span className="ml-3 inline-block w-9 text-right">
                {formatNumber((amount / total) * 100, 0)}%
              </span>
            </span>
          </div>
          <div
            className="mt-1.5 h-2 rounded-r bg-primary-600 transition-[width] duration-300 motion-reduce:transition-none dark:bg-primary-500"
            style={{ width: `${(amount / biggest) * 100}%` }}
          />
        </li>
      ))}
    </ul>
  )
}

export default function MonthlyExpense() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [cleared, setCleared] = useState<Expense[] | null>(null)

  // After the page loads, because the server doesn't know what is saved in this browser
  useEffect(() => setExpenses(load()), [])

  const change = (next: Expense[]) => {
    setExpenses(next)
    save(next.filter(({ text, amount }) => amount || text?.trim()))
  }

  const update = (category: string, group: string, text: string) => {
    const amount = monthlyAmount(text)
    const expense = {
      category,
      group,
      text,
      amount: Number.isFinite(amount) ? Math.max(amount, 0) : 0,
    }
    const isKnown = expenses.some((item) => item.category === category)
    setCleared(null)
    change(
      isKnown
        ? expenses.map((item) => (item.category === category ? expense : item))
        : [...expenses, expense]
    )
  }

  const spending = expenses.filter(({ group }) => group !== SAVINGS)
  const total = totalOf(spending)
  const saved = totalOf(expenses) - total
  const fire = new URLSearchParams({
    expense: String(total),
    ...(saved > 0 && { monthly: String(saved) }),
  })

  return (
    <>
      <PageSEO
        title={`Monthly Expense Calculator - ${siteMetadata.author}`}
        description="Add up what you spend in a month and see where the money goes. It understands sums, rb, jt and yearly amounts."
      />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <ToolHeader
          title="Monthly Expense Calculator"
          description="Fill in what you know and leave the rest empty. It is saved in this browser only."
        />

        <section className="py-8">
          <Sentence>
            I spend <Answer>{total > 0 ? formatIDR(total) : 'Rp …'}</Answer> a month
            {saved > 0 && (
              <>
                {' '}
                and save <Answer>{formatIDR(saved)}</Answer>
              </>
            )}
            .
          </Sentence>
          <Note>
            {total > 0 ? (
              <>
                That is {formatIDR(total * 12)} a year.{' '}
                <Link href={`/tools/fire-calculator?${fire}`} className={linkStyle}>
                  See when you could stop working
                </Link>{' '}
                with these numbers.
              </>
            ) : (
              'Start with the biggest one, usually rent or food.'
            )}
          </Note>
        </section>

        <div className="gap-16 py-8 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem]">
          <section>
            <Heading>What I pay for</Heading>
            <p className="mt-1 max-w-prose leading-7 text-gray-600 dark:text-gray-400">
              Type 500rb, 3,5jt, 25rb * 22 or 12jt setahun. Press Enter for the next one.
            </p>
            <div className="mt-4 divide-y divide-gray-100 dark:divide-gray-800">
              {GROUPS.map(({ key, label, items }) => {
                const known = items.map(({ category }) => category)
                // Older versions let you name your own
                const own = expenses.filter(
                  (expense) => expense.group === key && !known.includes(expense.category)
                )
                return (
                  <div
                    key={key}
                    className="py-4 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6"
                  >
                    <h3 className="font-semibold leading-6 text-gray-900 dark:text-gray-100 sm:pt-3">
                      {label}
                    </h3>
                    <ul>
                      {[
                        ...items,
                        ...own.map(({ category }) => ({ category, label: category })),
                      ].map((item) => (
                        <AmountRow
                          key={item.category}
                          {...item}
                          expense={expenses.find(({ category }) => category === item.category)}
                          onChange={(text) => update(item.category, key, text)}
                        />
                      ))}
                    </ul>
                  </div>
                )
              })}
            </div>
          </section>

          {(total > 0 || cleared) && (
            <section className="mt-10 self-start lg:sticky lg:top-8 lg:mt-0">
              {total > 0 && (
                <>
                  <Heading>Where it goes</Heading>
                  <Breakdown expenses={spending} />
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setCleared(cleared ? null : expenses)
                  change(cleared ?? [])
                }}
                className="mt-6 text-gray-600 underline underline-offset-4 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
              >
                {cleared ? 'Bring my amounts back' : 'Clear everything'}
              </button>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
