import Link from '@/components/Link'
import PostListItem from '@/components/PostListItem'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import { getAllFilesFrontMatter } from '@/lib/mdx'

const MAX_DISPLAY = 5

export async function getStaticProps() {
  const posts = await getAllFilesFrontMatter('posts')

  return { props: { posts } }
}

const arrowLink =
  'font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400'

export default function Home({ posts }) {
  return (
    <>
      <PageSEO title={siteMetadata.title} description={siteMetadata.description} />
      <section className="space-y-4 pb-10 pt-6 md:pb-14">
        <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
          {siteMetadata.title}
        </h1>
        <p className="max-w-2xl text-lg leading-7 text-gray-600 dark:text-gray-400">
          {siteMetadata.description} Notes on Android, Kotlin, tooling and the things I keep
          forgetting.
        </p>
        <div className="flex flex-wrap gap-x-6 gap-y-2 text-base">
          <Link href="/about" className={arrowLink}>
            About me &rarr;
          </Link>
          <Link href="/talks" className={arrowLink}>
            Talks &rarr;
          </Link>
          <Link href="/tools" className={arrowLink}>
            Tools &rarr;
          </Link>
        </div>
      </section>
      <div className="border-t border-gray-200 pt-8 dark:border-gray-700">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
          Latest posts
        </h2>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {!posts.length && <li className="py-8">No posts found.</li>}
          {posts.slice(0, MAX_DISPLAY).map((post) => (
            <PostListItem key={post.slug} post={post} headingLevel="h3" />
          ))}
        </ul>
      </div>
      {posts.length > MAX_DISPLAY && (
        <div className="flex justify-end border-t border-gray-200 pt-6 text-base leading-6 dark:border-gray-700">
          <Link href="/posts" className={arrowLink}>
            All posts &rarr;
          </Link>
        </div>
      )}
    </>
  )
}
