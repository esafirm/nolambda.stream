import Link from '@/components/Link'
import Tag from '@/components/Tag'
import formatDate from '@/lib/utils/formatDate'

// One row in a post list. The whole title is the link, so no separate "Read more".
export default function PostListItem({ post, headingLevel = 'h2' }) {
  const { slug, date, title, summary, tags = [] } = post
  const Heading = headingLevel

  return (
    <li className="py-8">
      <article className="space-y-2 xl:grid xl:grid-cols-4 xl:items-baseline xl:space-y-0">
        <dl>
          <dt className="sr-only">Published on</dt>
          <dd className="text-sm font-medium leading-6 text-gray-500 dark:text-gray-400">
            <time dateTime={date}>{formatDate(date)}</time>
          </dd>
        </dl>
        <div className="space-y-3 xl:col-span-3">
          <Heading className="text-2xl font-semibold leading-8 tracking-tight">
            <Link
              href={`/posts/${slug}`}
              className="text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
            >
              {title}
            </Link>
          </Heading>
          {summary && (
            <p className="max-w-none leading-7 text-gray-600 dark:text-gray-400">{summary}</p>
          )}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-y-1">
              {tags.map((tag) => (
                <Tag key={tag} text={tag} />
              ))}
            </div>
          )}
        </div>
      </article>
    </li>
  )
}
