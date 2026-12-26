import LongWayHero, { TYPES } from '@/components/home/LongWayHero'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import talks from '@/data/talks'
import { COUNT } from '@/lib/long-way-program'
import { dateSortDesc, getAllFilesFrontMatter } from '@/lib/mdx'

const tools = [
  {
    title: 'FIRE calculator',
    note: 'When you can stop working, in Indonesia',
    href: '/tools/fire-calculator',
  },
  {
    title: 'Saham DCA calculator',
    note: 'What to buy to reach your average price',
    href: '/tools/saham-dca',
  },
  { title: 'Monthly expense', note: 'Where the money goes', href: '/tools/monthly-expense' },
  { title: 'Wanderlist', note: 'Where we have been, and where next', href: '/wanderlist' },
]

export async function getStaticProps() {
  const posts = await getAllFilesFrontMatter('posts')

  const entries = [
    ...posts.map(({ title, slug, date }) => ({
      kind: 'post',
      title,
      href: `/posts/${slug}`,
      date,
    })),
    ...talks.map(({ title, links, date }) => ({
      kind: 'talk',
      title,
      href: links[0]?.url ?? '/talks',
      date,
    })),
  ].sort((a, b) => dateSortDesc(a.date, b.date))

  // What the program prints for each type argument
  const output = Object.fromEntries(
    TYPES.map((type) => [
      type,
      entries
        .filter(({ kind }) => type === 'Work' || kind === type.toLowerCase())
        .slice(0, COUNT)
        .map(({ date, title, href }) => ({ year: date.slice(0, 4), title, href })),
    ])
  )

  return {
    props: {
      output,
    },
  }
}

const RECENT_TALKS = 4

const formatMonth = (date) =>
  new Date(date).toLocaleDateString(siteMetadata.locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

const recentTalks = talks.slice(0, RECENT_TALKS).map(({ title, event, links, date }) => ({
  title,
  note: `${event}, ${formatMonth(date)}`,
  href: links[0]?.url ?? '/talks',
}))

function Shelf({ title, href, all, items }) {
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          {title}
        </h2>
        <Link
          href={href}
          className="font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400"
        >
          {all}
        </Link>
      </div>
      <ul className="mt-6 space-y-6">
        {items.map(({ title, note, href }) => (
          <li key={title}>
            <Link
              href={href}
              className="font-semibold leading-snug text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
            >
              {title}
            </Link>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{note}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Home({ output }) {
  return (
    <>
      <PageSEO title={siteMetadata.title} description={siteMetadata.description} />
      <LongWayHero output={output} />
      <div className="mt-20 grid gap-x-16 gap-y-16 lg:grid-cols-2">
        <Shelf title="Tools" href="/tools" all="All tools" items={tools} />
        <Shelf title="Talks" href="/talks" all="All talks" items={recentTalks} />
      </div>
    </>
  )
}
