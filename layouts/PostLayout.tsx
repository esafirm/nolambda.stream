import React from 'react'
import Link from '@/components/Link'
import { BlogSEO } from '@/components/SEO'
import TagLinks from '@/components/TagLinks'
import siteMetadata from '@/data/siteMetadata'
import ScrollTop from '@/components/ScrollTop'
import { splitSeries } from '@/lib/series'
import formatDate from '@/lib/utils/formatDate'
import type { Author, FrontMatter } from '@/layouts/types'

type NearbyPost = Pick<FrontMatter, 'slug' | 'date' | 'title'>

interface PostLayoutProps {
  frontMatter: FrontMatter
  authorDetails?: Author[]
  nearby: NearbyPost[]
  totalPosts: number
  children: React.ReactNode
}

const editUrl = (fileName: string) => `${siteMetadata.siteRepo}/blob/main/data/posts/${fileName}`
const discussUrl = (url: string) => `https://x.com/search?q=${encodeURIComponent(url)}`

const formatShort = (date: string) =>
  new Date(date).toLocaleDateString(siteMetadata.locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })

const linkStyle =
  'font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500 dark:hover:text-primary-400'

function NearbyRow({ post, isCurrent }: { post: NearbyPost; isCurrent: boolean }) {
  const [series, name] = splitSeries(post.title)
  const title = (
    <>
      {series && <span className="font-normal text-gray-500 dark:text-gray-400">{series}</span>}
      {name}
    </>
  )

  return (
    <li className="py-2.5 sm:flex sm:items-baseline sm:gap-6">
      <time
        dateTime={post.date}
        className="block w-24 shrink-0 text-sm tabular-nums text-gray-500 dark:text-gray-400"
      >
        {formatShort(post.date)}
      </time>
      <span className="block min-w-0 flex-1 font-semibold leading-snug tracking-tight [text-wrap:pretty]">
        {isCurrent ? (
          <span aria-current="page" className="text-primary-700 dark:text-primary-500">
            {title}
          </span>
        ) : (
          <Link
            href={`/posts/${post.slug}`}
            className="text-gray-900 transition-colors hover:text-primary-700 dark:text-gray-100 dark:hover:text-primary-400"
          >
            {title}
          </Link>
        )}
      </span>
    </li>
  )
}

export default function PostLayout({
  frontMatter,
  authorDetails = [],
  nearby,
  totalPosts,
  children,
}: PostLayoutProps) {
  const { slug, fileName, date, title, tags = [] } = frontMatter
  const pageUrl = `${siteMetadata.siteUrl}/posts/${slug}`
  const [series, name] = splitSeries(title)

  return (
    <>
      <BlogSEO
        url={pageUrl}
        title={title}
        summary={frontMatter.summary || ''}
        date={date}
        lastmod={date}
        canonicalUrl={pageUrl}
        authorDetails={authorDetails}
      />
      <ScrollTop />
      <article className="mx-auto max-w-[40rem] pb-8 pt-6">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-gray-900 [text-wrap:balance] dark:text-gray-100 sm:text-[2.5rem] sm:leading-[1.15]">
          {series && (
            <span className="mb-1 block text-lg font-normal leading-7 tracking-normal text-gray-500 dark:text-gray-400 sm:text-xl">
              {series.replace(' - ', '')}
              {/* Page transitions match this title with the one in the list by its text */}
              <span className="sr-only"> - </span>
            </span>
          )}
          {name}
        </h1>
        <div className="mt-4 flex flex-wrap gap-x-6 text-sm leading-6 text-gray-500 dark:text-gray-400">
          <time dateTime={date}>{formatDate(date)}</time>
          {tags.length > 0 && (
            <p>
              <TagLinks tags={tags} />
            </p>
          )}
        </div>

        <div className="prose mt-10 max-w-none break-words text-[1.125rem] dark:prose-dark">
          {children}
        </div>

        <div className="mt-12 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href={discussUrl(pageUrl)} rel="nofollow noopener noreferrer" className={linkStyle}>
            Discuss on X
          </Link>
          <Link href={editUrl(fileName)} className={linkStyle}>
            View on GitHub
          </Link>
        </div>

        <nav
          aria-label="Nearby posts"
          className="mt-10 border-t border-gray-200 pt-5 dark:border-gray-700"
        >
          <ul>
            {nearby.map((post) => (
              <NearbyRow key={post.slug} post={post} isCurrent={post.slug === slug} />
            ))}
          </ul>
          <Link href="/posts" className={`mt-4 inline-block text-sm leading-6 ${linkStyle}`}>
            See all {totalPosts} posts
          </Link>
        </nav>
      </article>
    </>
  )
}
