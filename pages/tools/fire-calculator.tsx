import { useEffect, useState } from 'react'
import Choices from '@/components/Choices'
import FireChart from '@/components/FireChart'
import { PageSEO } from '@/components/SEO'
import { Answer, Heading, Note, Sentence } from '@/components/Sentence'
import { MoneySlot, NumberSlot } from '@/components/Slot'
import ToolHeader from '@/components/ToolHeader'
import siteMetadata from '@/data/siteMetadata'
import { projectFire, type Strategy } from '@/lib/fire'
import { formatIDR, formatNumber } from '@/lib/format'
import useQueryInputs from '@/lib/useQueryInputs'

const DEFAULTS = {
  age: '30',
  retire: '55',
  expense: '5000000',
  savings: '100000000',
  monthly: '2000000',
  leanExpense: '3000000',
  income: '3000000',
  growth: '10',
  inflation: '4',
  withdrawal: '4',
}

type Field = keyof typeof DEFAULTS

const STRATEGIES: { value: Strategy; label: string; note: string }[] = [
  {
    value: 'standard',
    label: 'Standard',
    note: 'Stop working and keep living the way you do now.',
  },
  { value: 'lean', label: 'Lean', note: 'Stop working and live on less, so you need less.' },
  {
    value: 'barista',
    label: 'Barista',
    note: 'Leave your job, and let part-time work pay for some of it.',
  },
  {
    value: 'coast',
    label: 'Coast',
    note: 'Keep working, but stop investing more and let what you have grow.',
  },
]

const yearsOf = (count: number) => `${count} ${count === 1 ? 'year' : 'years'}`

type Result = ReturnType<typeof projectFire>

function Verdict({ result, retire }: { result: Result; retire: number }) {
  const { freeAt } = result
  if (freeAt === undefined) return <>You don’t get there in the next 50 years.</>
  const late = freeAt - retire
  return (
    <>
      You get there at <Answer>{freeAt}</Answer>
      {late > 0
        ? `, ${yearsOf(late)} late.`
        : late < 0
        ? `, ${yearsOf(-late)} early.`
        : ', on time.'}
    </>
  )
}

function CoastVerdict({ result, savings }: { result: Result; savings: number }) {
  const missing = result.coastNumber - savings
  if (missing <= 0) return <>You can stop investing more today.</>
  return (
    <>
      Not yet. You need <Answer>{formatIDR(result.coastNumber)}</Answer> today, which is{' '}
      {formatIDR(missing)} more than you have.
    </>
  )
}

function PercentSlot({ after, ...slot }: Parameters<typeof MoneySlot>[0]) {
  return (
    <span className="whitespace-nowrap">
      <NumberSlot {...slot} decimals maxLength={5} />%{after}
    </span>
  )
}

export default function FireCalculator() {
  const [strategy, setStrategy] = useState<Strategy>('standard')
  const [values, setValues] = useState(DEFAULTS)
  // Set after the page loads, because the page itself is built ahead of time
  const [thisYear, setThisYear] = useState(0)
  useEffect(() => setThisYear(new Date().getFullYear()), [])

  const set = (field: Field) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }))
  const slot = (field: Field) => ({ value: values[field], onChange: set(field) })

  useQueryInputs({
    age: set('age'),
    retire: set('retire'),
    expense: set('expense'),
    monthly: set('monthly'),
  })

  const plan = Object.fromEntries(
    Object.entries(values).map(([field, value]) => [field, Number(value)])
  ) as Record<Field, number>
  const { age, retire, expense, savings, inflation, withdrawal } = plan
  const result = projectFire({ strategy, ...plan })
  const shown = result && result.projection.slice(0, Math.max(retire, result.freeAt ?? 0) - age + 6)
  const target = result?.atRetire.target
  const saved = result ? result.standardTarget - target : 0

  return (
    <>
      <PageSEO
        title={`FIRE Calculator - ${siteMetadata.author}`}
        description="When you can stop working, with the numbers for Indonesia. Standard, Lean, Barista and Coast FIRE, year by year."
      />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <ToolHeader
          title="FIRE Calculator"
          description="Financial independence, retire early. See when your investments can pay for your life."
        />

        <section className="py-8">
          <Choices
            label="Kind of FIRE"
            value={strategy}
            onChange={setStrategy}
            options={STRATEGIES}
          />
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            {STRATEGIES.find(({ value }) => value === strategy).note}
          </p>
          <div className="mt-6">
            <Sentence>
              I’m <NumberSlot label="Your age" {...slot('age')} maxLength={2} /> and spend{' '}
              <MoneySlot label="Monthly spending in rupiah" {...slot('expense')} /> a month. I have{' '}
              <MoneySlot label="Invested now, in rupiah" {...slot('savings')} /> invested
              {strategy === 'coast' ? (
                '. If I add nothing more, can I still stop working at '
              ) : (
                <>
                  {' '}
                  and add <MoneySlot
                    label="Added every month, in rupiah"
                    {...slot('monthly')}
                  />{' '}
                  every month. I want to {strategy === 'barista' ? 'leave my job' : 'stop working'}{' '}
                  at{' '}
                </>
              )}
              <NumberSlot label="Age to stop working" {...slot('retire')} maxLength={2} />
              {strategy === 'standard' && '.'}
              {strategy === 'coast' && '?'}
              {strategy === 'lean' && (
                <>
                  {' '}
                  and live on{' '}
                  <MoneySlot label="Monthly spending after you stop" {...slot('leanExpense')} /> a
                  month.
                </>
              )}
              {strategy === 'barista' && (
                <>
                  {' '}
                  and earn <MoneySlot label="Part-time income a month" {...slot('income')} /> a
                  month part-time.
                </>
              )}
            </Sentence>
          </div>
          <p className="mt-5 leading-9 text-gray-600 dark:text-gray-400">
            Investments grow <PercentSlot label="Yearly growth in percent" {...slot('growth')} /> a
            year, prices rise{' '}
            <PercentSlot label="Yearly inflation in percent" {...slot('inflation')} after="," /> and
            I take out{' '}
            <PercentSlot label="Taken out each year in percent" {...slot('withdrawal')} /> a year
            once I stop.{' '}
            <button
              type="button"
              onClick={() => {
                setValues(DEFAULTS)
                setStrategy('standard')
              }}
              className="underline underline-offset-4 hover:text-gray-900 dark:hover:text-gray-100"
            >
              Reset
            </button>
          </p>
        </section>

        {result ? (
          <>
            <section className="py-8">
              <p className="text-2xl font-bold leading-snug tracking-tight text-gray-900 [text-wrap:pretty] dark:text-gray-100 sm:text-4xl">
                {strategy === 'coast' ? (
                  <CoastVerdict result={result} savings={savings} />
                ) : (
                  <Verdict result={result} retire={retire} />
                )}
              </p>
              <Note>
                {target > 0 ? (
                  <>
                    Stopping at {retire} takes <Answer>{formatIDR(target)}</Answer>
                    {saved > 0 && `, ${formatIDR(saved)} less than the Standard way`}. You have{' '}
                    {formatNumber((savings / target) * 100, 1)}% of that today.
                  </>
                ) : (
                  'Your part-time income already pays for everything.'
                )}
                {strategy !== 'coast' && !(result.freeAt <= retire) && (
                  <>
                    {' '}
                    Add <Answer>{formatIDR(result.extraMonthly)}</Answer> more every month to make
                    it by {retire}.
                  </>
                )}
              </Note>
              <div className="mt-8">
                <FireChart years={shown} retire={retire} freeAt={result.freeAt} />
              </div>
              <details className="mt-8">
                <summary className="w-fit cursor-pointer font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400">
                  See every year as a table
                </summary>
                <table className="mt-4 w-full text-right text-sm tabular-nums sm:text-base">
                  <thead className="text-gray-500 dark:text-gray-400">
                    <tr className="border-b border-gray-300 dark:border-gray-600">
                      <th className="py-2 pr-4 text-left font-medium">Age</th>
                      <th className="hidden py-2 pr-4 text-left font-medium sm:table-cell">Year</th>
                      <th className="hidden py-2 pl-4 font-medium sm:table-cell">
                        Spending a year
                      </th>
                      <th className="py-2 pl-4 font-medium">You have</th>
                      <th className="py-2 pl-4 font-medium">You need</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-600 dark:divide-gray-800 dark:text-gray-400">
                    {shown.map((year, index) => (
                      <tr
                        key={year.age}
                        className={
                          year.age === result.freeAt
                            ? 'bg-primary-50 font-semibold text-primary-800 dark:bg-gray-800 dark:text-primary-300'
                            : ''
                        }
                      >
                        <td className="py-1.5 pr-4 text-left">{year.age}</td>
                        <td className="hidden py-1.5 pr-4 text-left sm:table-cell">
                          {thisYear && thisYear + index}
                        </td>
                        <td className="hidden py-1.5 pl-4 sm:table-cell">
                          {formatIDR((year.target * withdrawal) / 100)}
                        </td>
                        <td className="py-1.5 pl-4">{formatIDR(year.portfolio)}</td>
                        <td className="py-1.5 pl-4">{formatIDR(year.target)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </details>
            </section>

            <section className="py-8">
              <Heading>How it works</Heading>
              <dl className="mt-4 grid gap-x-12 gap-y-6 leading-7 text-gray-600 dark:text-gray-400 md:grid-cols-3">
                <div>
                  <dt className="font-semibold text-gray-900 dark:text-gray-100">What you need</dt>
                  <dd className="mt-1">
                    A year of spending divided by the {formatNumber(withdrawal)}% you take out. That
                    is {formatNumber(100 / withdrawal, 1)} times a year of spending.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-900 dark:text-gray-100">
                    Why it goes up every year
                  </dt>
                  <dd className="mt-1">
                    Prices rise. {formatIDR(expense)} today is{' '}
                    {formatIDR(expense * Math.pow(1 + inflation / 100, retire - age))} when you are{' '}
                    {retire}. In Indonesia, 3% to 5% a year is common.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-gray-900 dark:text-gray-100">
                    Where 4% comes from
                  </dt>
                  <dd className="mt-1">
                    The Trinity Study, which looked at how much people could take out over 30 years
                    in the US. A lower number is safer, and needs more money.
                  </dd>
                </div>
              </dl>
            </section>
          </>
        ) : (
          <p className="py-8 text-lg text-gray-600 dark:text-gray-400">
            {retire > 0 && age > 0 && retire <= age
              ? 'The age you stop has to be later than your age now.'
              : 'Fill in every number to see when you get there.'}
          </p>
        )}
      </div>
    </>
  )
}
