import LongWayHero, { COUNT, TYPES } from '@/components/home/LongWayHero'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import talks from '@/data/talks'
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

export default function Home({ output }) {
  return (
    <>
      <PageSEO title={siteMetadata.title} description={siteMetadata.description} />
      <LongWayHero output={output} />
      <section className="mt-20">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Tools
          </h2>
          <Link
            href="/tools"
            className="font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400"
          >
            All tools
          </Link>
        </div>
        <ul className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {tools.map(({ title, note, href }) => (
            <li key={href}>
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
    </>
  )
}
