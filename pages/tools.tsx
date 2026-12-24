import { ReactNode, useState } from 'react'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { Answer, linkStyle, Note, Sentence } from '@/components/Sentence'
import { MoneySlot, NumberSlot, SelectSlot, TextSlot } from '@/components/Slot'
import siteMetadata from '@/data/siteMetadata'
import { monthlyAmount } from '@/lib/expense-amount'
import { averageOf } from '@/lib/average'
import { fireTarget } from '@/lib/fire'
import { formatIDR, listOf } from '@/lib/format'
import { getWanderlist } from '@/lib/wanderlist'

interface Traveller {
  name: string
  countries: number
  provinces: number
  next: string[]
}

interface ToolsProps {
  travellers: Traveller[]
  provinceCount: number
}

export async function getStaticProps() {
  const { nations, provinces, members } = getWanderlist()
  const nameOf = (code: string) => nations.find((nation) => nation.code === code)?.name ?? code

  return {
    props: {
      provinceCount: provinces.length,
      travellers: members.map(({ name, visited, planned }) => ({
        name,
        countries: visited.world.length,
        provinces: visited.indonesia.length,
        next: (planned?.world ?? []).map(nameOf),
      })),
    },
  }
}

interface ToolProps {
  title: string
  href: string
  // The tool in one sentence. The parts you can change are slots.
  children: ReactNode
  note: ReactNode
}

function Tool({ title, href, children, note }: ToolProps) {
  return (
    <section className="py-10 xl:grid xl:grid-cols-[14rem_minmax(0,1fr)] xl:gap-x-8">
      <h2 className="text-xl font-bold leading-7 tracking-tight xl:pt-2">
        <Link
          href={href}
          className="text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
        >
          {title}
        </Link>
      </h2>
      <div className="mt-3 xl:mt-0">
        <Sentence>{children}</Sentence>
        <Note>{note}</Note>
      </div>
    </section>
  )
}

function Fire() {
  const [age, setAge] = useState('30')
  const [retire, setRetire] = useState('55')
  const [expense, setExpense] = useState('5000000')

  const years = Number(retire) - Number(age)
  const isReady = Number(age) > 0 && Number(expense) > 0 && years > 0
  const target = fireTarget(Number(expense), years)
  const href = `/tools/fire-calculator?${new URLSearchParams({ age, retire, expense })}`

  return (
    <Tool
      title="FIRE Calculator"
      href={href}
      note={
        <>
          {isReady || !age || !retire || !expense
            ? 'With 4% inflation, taking out 4% a year. '
            : 'The age you stop has to be later than your age now. '}
          <Link href={href} className={linkStyle}>
            Open it with these numbers
          </Link>{' '}
          to add your savings and see it year by year.
        </>
      }
    >
      I’m <NumberSlot label="Your age" value={age} onChange={setAge} maxLength={2} /> and spend{' '}
      <MoneySlot label="Monthly spending in rupiah" value={expense} onChange={setExpense} /> a
      month. To stop working at{' '}
      <NumberSlot label="Age to stop working" value={retire} onChange={setRetire} maxLength={2} /> I
      need <Answer>{isReady ? formatIDR(target) : 'Rp …'}</Answer>.
    </Tool>
  )
}

function SahamDca() {
  const [lots, setLots] = useState('10')
  const [price, setPrice] = useState('5000')
  const [buyLots, setBuyLots] = useState('10')
  const [buyPrice, setBuyPrice] = useState('4000')

  const values = [lots, price, buyLots, buyPrice].map(Number)
  const [held, paid, more, now] = values
  const average = values.every((value) => value > 0)
    ? formatIDR(averageOf({ lots: held, price: paid }, { lots: more, price: now }), 2)
    : 'Rp …'
  const href = `/tools/saham-dca?${new URLSearchParams({ price, lots, buyPrice, buyLots })}`

  return (
    <Tool
      title="Saham DCA Calculator"
      href={href}
      note={
        <>
          <Link href={href} className={linkStyle}>
            Open it with these numbers
          </Link>{' '}
          to look up a live price, or to start from the average you want.
        </>
      }
    >
      I have <NumberSlot label="Lots you have" value={lots} onChange={setLots} maxLength={9} /> lots
      at{' '}
      <MoneySlot
        label="Average price you paid"
        value={price}
        onChange={setPrice}
        maxLength={9}
        decimals
        after="."
      />{' '}
      If I buy{' '}
      <NumberSlot label="Lots to buy" value={buyLots} onChange={setBuyLots} maxLength={9} /> more at{' '}
      <MoneySlot
        label="Price to buy at"
        value={buyPrice}
        onChange={setBuyPrice}
        maxLength={9}
        decimals
      />{' '}
      my average becomes <Answer>{average}</Answer>.
    </Tool>
  )
}

const COFFEE = '25rb * 22'

function MonthlyExpense() {
  const [coffee, setCoffee] = useState(COFFEE)
  const amount = monthlyAmount(coffee)

  return (
    <Tool
      title="Monthly Expense Calculator"
      href="/tools/monthly-expense"
      note={
        <>
          It understands sums, rb, jt and setahun.{' '}
          <Link href="/tools/monthly-expense" className={linkStyle}>
            Fill in the rest
          </Link>{' '}
          to see where all the money goes.
        </>
      }
    >
      I spend{' '}
      <TextSlot
        label="Spending on coffee"
        value={coffee}
        onChange={setCoffee}
        placeholder={COFFEE}
      />{' '}
      on coffee. That is{' '}
      <Answer>{amount > 0 && Number.isFinite(amount) ? formatIDR(amount) : 'Rp …'}</Answer> a month.
    </Tool>
  )
}

function Wanderlist({ travellers, provinceCount }: ToolsProps) {
  const [name, setName] = useState(travellers[0].name)
  const { countries, provinces, next } = travellers.find((traveller) => traveller.name === name)

  return (
    <Tool
      title="Wanderlist"
      href="/wanderlist"
      note={
        <>
          {next.length > 0 && `Next: ${listOf(next)}. `}
          <Link href="/wanderlist" className={linkStyle}>
            See every place
          </Link>{' '}
          and the photos.
        </>
      }
    >
      <SelectSlot
        label="Traveller"
        value={name}
        onChange={setName}
        options={travellers.map((traveller) => traveller.name)}
      />{' '}
      has been to <Answer>{countries} countries</Answer> and{' '}
      <Answer>
        {provinces} of the {provinceCount} provinces
      </Answer>{' '}
      in Indonesia.
    </Tool>
  )
}

const WFC_MAP = 'https://maps.app.goo.gl/cfhaktcYSnGPpSj27'

export default function Tools(props: ToolsProps) {
  return (
    <>
      <PageSEO
        title={`Tools - ${siteMetadata.author}`}
        description="Small tools I made: a FIRE calculator, a stock average calculator, a monthly expense tracker, a travel list and a map of cafes to work from."
      />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-2 pb-8 pt-6 md:space-y-5">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            Tools
          </h1>
          <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
            Change the underlined parts to try them here.
          </p>
        </div>
        <Fire />
        <SahamDca />
        <MonthlyExpense />
        <Wanderlist {...props} />
        <Tool
          title="WFC Reviews"
          href={WFC_MAP}
          note={
            <Link href={WFC_MAP} className={linkStyle}>
              Open the list in Google Maps
            </Link>
          }
        >
          Cafes that are good to work from, saved on a map.
        </Tool>
      </div>
    </>
  )
}
