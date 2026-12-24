import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import { getTagIndex } from '@/lib/tags'

export async function getStaticProps() {
  const tags = await getTagIndex('posts')

  return { props: { tags } }
}

const rowGrid =
  'grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 md:grid-cols-[11rem_1fr_1.5rem]'
const stripPlacement = 'col-span-2 md:col-span-1 md:col-start-2 md:row-start-1'

function YearGrid({ years, className = '', children }) {
  return (
    <span
      aria-hidden="true"
      className={`grid ${className}`}
      style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}
    >
      {years.map(children)}
    </span>
  )
}

function RecurringTag({ tag, years }) {
  return (
    <li>
      <Link href={`/tags/${tag.slug}`} className={`group py-2.5 ${rowGrid}`}>
        <span
          data-title
          className="text-xl font-bold leading-7 tracking-tight text-gray-900 transition-colors group-hover:text-primary-700 dark:text-gray-100 dark:group-hover:text-primary-400"
        >
          {tag.name}
        </span>
        <span className="text-right tabular-nums text-gray-500 dark:text-gray-400 md:col-start-3">
          {tag.posts.length}
          <span className="sr-only"> posts</span>
        </span>
        <YearGrid years={years} className={stripPlacement}>
          {(year) => (
            <span
              key={year}
              className="flex h-5 gap-px border-l border-gray-200 pl-1 dark:border-gray-800 md:gap-0.5"
            >
              {tag.posts
                .filter((post) => post.year === year)
                .map((post) => (
                  <span
                    key={post.slug}
                    className="w-0.5 bg-primary-600 xl:w-1 dark:bg-primary-500"
                  />
                ))}
            </span>
          )}
        </YearGrid>
      </Link>
    </li>
  )
}

function SingleTag({ tag }) {
  const [post] = tag.posts
  return (
    <li className="grid break-inside-avoid grid-cols-[7.5rem_1fr] gap-x-4 py-2 leading-6 sm:grid-cols-[11rem_1fr] xl:grid-cols-[9rem_1fr]">
      <Link
        href={`/tags/${tag.slug}`}
        className="font-medium text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
      >
        {tag.name}
      </Link>
      <Link
        href={`/posts/${post.slug}`}
        className="text-gray-600 transition-colors hover:text-primary-700 dark:text-gray-400 dark:hover:text-primary-400"
      >
        {post.title}
      </Link>
    </li>
  )
}

export default function Tags({ tags }) {
  const recurring = tags.filter((tag) => tag.posts.length > 1)
  const singles = tags.filter((tag) => tag.posts.length === 1)

  const postYears = recurring.flatMap((tag) => tag.posts.map((post) => post.year)).filter(Boolean)
  const firstYear = Math.min(...postYears)
  const years = postYears.length
    ? Array.from({ length: Math.max(...postYears) - firstYear + 1 }, (_, i) => firstYear + i)
    : []

  return (
    <>
      <PageSEO title={`Tags - ${siteMetadata.author}`} description="Things I blog about" />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-2 pb-8 pt-6 md:space-y-5">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            Tags
          </h1>
          <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
            {`${recurring.length} topics I keep coming back to, and ${singles.length} I’ve written about once.`}
          </p>
        </div>

        {tags.length === 0 && <p className="py-8 text-gray-500 dark:text-gray-400">No tags yet.</p>}

        {recurring.length > 0 && (
          <section className="py-8">
            <h2 className="text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100">
              Recurring
            </h2>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Each mark is a post, placed in the year I wrote it.
            </p>
            <div className={`mt-6 ${rowGrid}`}>
              <YearGrid years={years} className={stripPlacement}>
                {(year) => (
                  <span
                    key={year}
                    className="text-xs tabular-nums text-gray-500 dark:text-gray-400 md:text-sm"
                  >
                    {year}
                  </span>
                )}
              </YearGrid>
            </div>
            <ul className="mt-1">
              {recurring.map((tag) => (
                <RecurringTag key={tag.slug} tag={tag} years={years} />
              ))}
            </ul>
          </section>
        )}

        {singles.length > 0 && (
          <section className="py-8">
            <h2 className="text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100">
              Written about once
            </h2>
            <ul className="mt-4 gap-x-12 xl:columns-2">
              {singles.map((tag) => (
                <SingleTag key={tag.slug} tag={tag} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}
