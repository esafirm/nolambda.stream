import { FormEvent, useState } from 'react'
import Choices from '@/components/Choices'
import { PageSEO } from '@/components/SEO'
import { Answer, Heading, Note, Sentence } from '@/components/Sentence'
import { MoneySlot, NumberSlot, SelectSlot, TextSlot } from '@/components/Slot'
import ToolHeader from '@/components/ToolHeader'
import siteMetadata from '@/data/siteMetadata'
import { averageOf, costOf, lotsFor, priceFor, type Holding, type Question } from '@/lib/average'
import { formatIDR, formatNumber } from '@/lib/format'
import useQueryInputs from '@/lib/useQueryInputs'

const DEFAULTS = { lots: '10', price: '5000', buyLots: '10', buyPrice: '4000', target: '4500' }

type Field = keyof typeof DEFAULTS

const QUESTIONS: { value: Question; label: string }[] = [
  { value: 'average', label: 'What will my average be?' },
  { value: 'lots', label: 'How many should I buy?' },
  { value: 'price', label: 'What price should I wait for?' },
]

const LOT = 100
const LOWEST_PRICE = 50

const formatPrice = (price: number) => formatIDR(price, 2)

interface Stock {
  symbol: string
  name: string
  price: number
}

function LivePrice({ actions }: { actions: { label: string; onPick: (price: string) => void }[] }) {
  const [ticker, setTicker] = useState('')
  const [stock, setStock] = useState<Stock | null>(null)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const lookUp = async (e: FormEvent) => {
    e.preventDefault()
    if (!ticker.trim() || isLoading) return
    setIsLoading(true)
    setError('')
    setStock(null)
    try {
      const response = await fetch(`/api/stock?ticker=${encodeURIComponent(ticker.trim())}`)
      const data = await response.json().catch(() => null)
      if (response.ok && data) setStock(data)
      else if (response.status === 404 && data)
        setError(`No stock called ${ticker.trim().toUpperCase()} on IDX. Check the code.`)
      else setError('The price didn’t load. Try again in a minute.')
    } catch {
      setError('The price didn’t load. Check your connection and try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section className="py-8">
      <Heading>Live price</Heading>
      <form
        onSubmit={lookUp}
        className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-3 text-lg text-gray-700 dark:text-gray-300"
      >
        <span>
          Look up{' '}
          <TextSlot label="Stock code" value={ticker} onChange={setTicker} placeholder="BBRI" /> on
          IDX
        </span>
        <button
          type="submit"
          disabled={!ticker.trim() || isLoading}
          className="rounded-md bg-primary-700 px-4 py-1.5 text-base font-medium text-white transition-colors hover:bg-primary-800 disabled:opacity-50"
        >
          {isLoading ? 'Looking up' : 'Look up'}
        </button>
      </form>
      <div
        aria-live="polite"
        className="mt-4 leading-7 text-gray-600 empty:hidden dark:text-gray-400"
      >
        {error}
        {stock && (
          <p>
            {stock.name} is at <Answer>{formatPrice(stock.price)}</Answer>.{' '}
            {actions.map(({ label, onPick }) => (
              <button
                key={label}
                type="button"
                onClick={() => onPick(String(stock.price))}
                className="mr-4 font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400"
              >
                {label}
              </button>
            ))}
          </p>
        )}
      </div>
    </section>
  )
}

// Two weights on a beam. The average is the point where it balances, so the bigger side pulls it.
function Balance({ held, bought, unit }: { held: Holding; bought: Holding; unit: string }) {
  const low = Math.min(held.price, bought.price)
  const span = Math.abs(held.price - bought.price)
  const average = averageOf(held, bought)
  const at = (price: number) => (span ? ((price - low) / span) * 100 : 50)
  const biggest = Math.max(held.lots, bought.lots)
  // By area, so twice the lots looks twice as big
  const sizeOf = (lots: number) => Math.max(Math.sqrt(lots / biggest) * 3.5, 0.6)

  return (
    <div>
      <div className="relative mx-7 h-14 border-b-2 border-gray-300 dark:border-gray-600">
        {[
          { ...held, className: 'bg-gray-400 dark:bg-gray-500' },
          { ...bought, className: 'bg-primary-600 dark:bg-primary-500' },
        ].map(({ lots, price, className }, index) => (
          <span
            key={index}
            className={`absolute bottom-0 -translate-x-1/2 rounded-t-sm transition-[left,width,height] duration-300 motion-reduce:transition-none ${className}`}
            style={{
              left: `${at(price)}%`,
              width: `${sizeOf(lots)}rem`,
              height: `${sizeOf(lots)}rem`,
            }}
          />
        ))}
      </div>
      <div className="relative mx-7 h-4">
        <span
          className="absolute top-0 h-0 w-0 -translate-x-1/2 border-x-[0.6rem] border-b-[1rem] border-x-transparent border-b-gray-900 transition-[left] duration-300 motion-reduce:transition-none dark:border-b-gray-100"
          style={{ left: `${at(average)}%` }}
        />
      </div>
      <p className="mt-3 text-gray-600 dark:text-gray-400">
        The grey block is the {formatNumber(held.lots)} {unit} you have, the teal one is what you
        buy. They balance at your new average.
      </p>
    </div>
  )
}

export default function SahamDca() {
  const [question, setQuestion] = useState<Question>('average')
  const [unit, setUnit] = useState('lots')
  const [values, setValues] = useState(DEFAULTS)

  const set = (field: Field) => (value: string) =>
    setValues((current) => ({ ...current, [field]: value }))
  const slot = (field: Field) => ({ value: values[field], onChange: set(field) })

  useQueryInputs({
    price: set('price'),
    lots: set('lots'),
    buyPrice: set('buyPrice'),
    buyLots: set('buyLots'),
  })

  const held = { lots: Number(values.lots), price: Number(values.price) }
  const target = Number(values.target)
  const isAsked = held.lots > 0 && held.price > 0 && (question === 'average' || target > 0)

  // The two numbers you give, and the one worked out from them
  const typedLots = Number(values.buyLots)
  const typedPrice = Number(values.buyPrice)
  const lots =
    question !== 'lots'
      ? typedLots
      : isAsked && typedPrice > 0
      ? lotsFor(held, target, typedPrice)
      : 0
  const price =
    question !== 'price'
      ? typedPrice
      : isAsked && typedLots > 0
      ? priceFor(held, target, typedLots)
      : 0
  const bought = { lots, price }
  const isSolved = isAsked && lots > 0 && price > 0

  const perUnit = unit === 'lots' ? LOT : 1
  const total = { lots: held.lots + lots, price: isSolved ? averageOf(held, bought) : 0 }

  let note = 'Fill in every number to see the answer.'
  if (isSolved) {
    note =
      question === 'lots' && total.price === target
        ? `Your average becomes ${formatPrice(target)}.`
        : question === 'lots'
        ? `Rounded up to whole ${unit}, so your average becomes ${formatPrice(total.price)}.`
        : question === 'price' && price < LOWEST_PRICE
        ? `Most stocks on IDX can’t go below ${formatPrice(
            LOWEST_PRICE
          )}, so this price may never come. Try buying more ${unit}.`
        : total.price === held.price
        ? 'Your average stays the same.'
        : `Your average goes ${total.price < held.price ? 'down' : 'up'} by ${formatPrice(
            Math.abs(total.price - held.price)
          )}, or ${formatNumber((Math.abs(total.price - held.price) / held.price) * 100)}%.`
  } else if (question === 'lots' && isAsked && typedPrice > 0) {
    note =
      lots === 0
        ? 'That is already your average, so there is nothing to buy.'
        : `Buying at ${formatPrice(typedPrice)} can’t bring your average to ${formatPrice(
            target
          )}. The price has to be ${target < held.price ? 'below' : 'above'} your target.`
  } else if (question === 'price' && isAsked && typedLots > 0) {
    note = `${formatNumber(
      typedLots
    )} ${unit} is too few to get there, even at Rp 0. Try buying more.`
  }

  const rows = [
    { name: 'You have', ...held },
    { name: 'You buy', ...bought },
    { name: 'After', ...total },
  ]

  return (
    <>
      <PageSEO
        title={`Saham DCA Calculator - ${siteMetadata.author}`}
        description="Work out the average price of a stock after buying more, or how much to buy and at what price to reach the average you want."
      />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <ToolHeader
          title="Saham DCA Calculator"
          description="See what buying more does to your average price, or start from the average you want."
        />

        <section className="py-8">
          <Choices label="Question" value={question} onChange={setQuestion} options={QUESTIONS} />
          <div className="mt-6">
            <Sentence>
              I have <NumberSlot label={`${unit} you have`} {...slot('lots')} maxLength={11} />{' '}
              <SelectSlot
                label="Unit"
                value={unit}
                onChange={setUnit}
                options={['lots', 'shares']}
              />{' '}
              at{' '}
              <MoneySlot
                label="Average price you paid"
                {...slot('price')}
                maxLength={10}
                decimals
                after={question === 'average' ? '.' : ''}
              />{' '}
              {question !== 'average' && (
                <>
                  and want an average of{' '}
                  <MoneySlot
                    label="Average you want"
                    {...slot('target')}
                    maxLength={10}
                    decimals
                    after="."
                  />{' '}
                </>
              )}
              {question === 'average' && (
                <>
                  If I buy{' '}
                  <NumberSlot label={`${unit} to buy`} {...slot('buyLots')} maxLength={11} /> more
                  at{' '}
                  <MoneySlot
                    label="Price to buy at"
                    {...slot('buyPrice')}
                    maxLength={10}
                    decimals
                  />{' '}
                  my average becomes <Answer>{isSolved ? formatPrice(total.price) : 'Rp …'}</Answer>
                  .
                </>
              )}
              {question === 'lots' && (
                <>
                  At{' '}
                  <MoneySlot
                    label="Price to buy at"
                    {...slot('buyPrice')}
                    maxLength={10}
                    decimals
                  />{' '}
                  I need to buy{' '}
                  <Answer>
                    {lots === null || !isAsked || !typedPrice ? '…' : formatNumber(lots)} {unit}
                  </Answer>{' '}
                  more.
                </>
              )}
              {question === 'price' && (
                <>
                  If I buy{' '}
                  <NumberSlot label={`${unit} to buy`} {...slot('buyLots')} maxLength={11} /> more,
                  the price has to be <Answer>{isSolved ? formatPrice(price) : 'Rp …'}</Answer>.
                </>
              )}
            </Sentence>
            <Note>{note}</Note>
          </div>
        </section>

        {isSolved && (
          <section className="grid gap-10 py-8 lg:grid-cols-2 lg:items-center lg:gap-14">
            <Balance held={held} bought={bought} unit={unit} />
            <table className="w-full text-right tabular-nums text-gray-600 dark:text-gray-400">
              <thead className="text-gray-500 dark:text-gray-400">
                <tr className="border-b border-gray-300 dark:border-gray-600">
                  <td />
                  <th className="py-2 pl-3 font-medium">{unit === 'lots' ? 'Lots' : 'Shares'}</th>
                  <th className="py-2 pl-3 font-medium">Price</th>
                  <th className="py-2 pl-3 font-medium">Cost</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => (
                  <tr
                    key={row.name}
                    className={
                      index === 2
                        ? 'border-t border-gray-300 font-semibold text-gray-900 dark:border-gray-600 dark:text-gray-100'
                        : ''
                    }
                  >
                    <th className="py-2 text-left [font-weight:inherit]">{row.name}</th>
                    <td className="py-2 pl-3">{formatNumber(row.lots)}</td>
                    <td className="py-2 pl-3">{formatNumber(row.price)}</td>
                    <td className="py-2 pl-3">{formatIDR(costOf(row) * perUnit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        <LivePrice
          actions={[
            ...(question === 'price'
              ? []
              : [{ label: 'Buy at this price', onPick: set('buyPrice') }]),
            { label: 'Use it as what I paid', onPick: set('price') },
          ]}
        />
      </div>
    </>
  )
}
