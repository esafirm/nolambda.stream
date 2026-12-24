import Link from '@/components/Link'
import TagLinks from '@/components/TagLinks'
import siteMetadata from '@/data/siteMetadata'
import { splitSeries } from '@/lib/series'

// The year is already the group heading
const formatDay = (date) =>
  new Date(date).toLocaleDateString(siteMetadata.locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

// One row in a post list, under the heading of its year
export default function PostListItem({ post }) {
  const { slug, date, title, summary, tags = [] } = post
  const [series, name] = splitSeries(title)

  return (
    <li className="py-3.5 sm:flex sm:items-baseline sm:gap-6">
      <time
        dateTime={date}
        className="block w-14 shrink-0 text-sm tabular-nums text-gray-500 dark:text-gray-400"
      >
        {formatDay(date)}
      </time>
      <div className="min-w-0 flex-1 xl:flex xl:items-baseline xl:gap-8">
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold leading-snug tracking-tight [text-wrap:pretty]">
            <Link
              href={`/posts/${slug}`}
              className="text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
            >
              {series && (
                <span className="font-normal text-gray-500 dark:text-gray-400">{series}</span>
              )}
              {name}
            </Link>
          </h3>
          {summary && (
            <p className="mt-1 max-w-prose leading-7 text-gray-600 dark:text-gray-400">{summary}</p>
          )}
        </div>
        {tags.length > 0 && (
          <p className="mt-1 text-sm leading-6 text-gray-500 dark:text-gray-400 xl:mt-0 xl:w-56 xl:shrink-0">
            <TagLinks tags={tags} />
          </p>
        )}
      </div>
    </li>
  )
}
