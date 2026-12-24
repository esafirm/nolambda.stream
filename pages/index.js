import LongWayHero, { COUNT, TYPES } from '@/components/home/LongWayHero'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import talks from '@/data/talks'
import { dateSortDesc, getAllFilesFrontMatter } from '@/lib/mdx'

const MAX_DISPLAY = 4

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
        .map(({ kind, title, href }) => ({ kind, title, href })),
    ])
  )

  return {
    props: {
      since: entries[entries.length - 1].date.slice(0, 4),
      output,
      latestPosts: posts
        .slice(0, MAX_DISPLAY)
        .map(({ title, slug, date }) => ({ title, date, href: `/posts/${slug}` })),
      latestTalks: talks.slice(0, MAX_DISPLAY).map(({ title, event, date, links }) => ({
        title,
        event,
        date,
        href: links[0]?.url ?? '/talks',
      })),
    },
  }
}

const formatMonth = (date) =>
  new Date(date).toLocaleDateString(siteMetadata.locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })

function Column({ title, href, more, items }) {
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
          {more}
        </Link>
      </div>
      <ul className="mt-6 space-y-5">
        {items.map((item) => (
          <li key={item.title}>
            <Link
              href={item.href}
              className="font-semibold leading-snug text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
            >
              {item.title}
            </Link>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{item.note}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function Home({ since, output, latestPosts, latestTalks }) {
  return (
    <>
      <PageSEO title={siteMetadata.title} description={siteMetadata.description} />
      <LongWayHero since={since} output={output} />
      <div className="mt-20 grid gap-x-16 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        <Column
          title="Posts"
          href="/posts"
          more="All posts"
          items={latestPosts.map((post) => ({ ...post, note: formatMonth(post.date) }))}
        />
        <Column
          title="Talks"
          href="/talks"
          more="All talks"
          items={latestTalks.map((talk) => ({
            ...talk,
            note: `${talk.event}, ${formatMonth(talk.date)}`,
          }))}
        />
        <Column title="Tools" href="/tools" more="All tools" items={tools} />
      </div>
    </>
  )
}
