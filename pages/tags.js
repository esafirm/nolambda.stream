import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import { getAllTags } from '@/lib/tags'
import kebabCase from '@/lib/utils/kebabCase'

export async function getStaticProps() {
  const tags = await getAllTags('posts')

  return { props: { tags } }
}

export default function Tags({ tags }) {
  const sortedTags = Object.keys(tags).sort((a, b) => tags[b] - tags[a] || a.localeCompare(b))
  return (
    <>
      <PageSEO title={`Tags - ${siteMetadata.author}`} description="Things I blog about" />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-2 pb-8 pt-6 md:space-y-5">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            Tags
          </h1>
          <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">
            {sortedTags.length} topics, most written about first.
          </p>
        </div>
        <ul className="flex flex-wrap gap-2 py-8">
          {sortedTags.length === 0 && <li>No tags found.</li>}
          {sortedTags.map((t) => (
            <li key={t}>
              <Link
                href={`/tags/${kebabCase(t)}`}
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1 text-sm font-medium uppercase text-primary-700 transition-colors hover:border-primary-500 hover:text-primary-800 dark:border-gray-700 dark:text-primary-500 dark:hover:border-primary-500 dark:hover:text-primary-400"
              >
                {t.split(' ').join('-')}
                <span className="font-normal text-gray-500 dark:text-gray-400">{tags[t]}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
