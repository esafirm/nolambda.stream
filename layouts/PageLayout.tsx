import { ReactNode } from 'react'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import type { FrontMatter } from './types'

interface PageLayoutProps {
  frontMatter: FrontMatter
  canonicalPath?: string
  children: ReactNode
}

// A standalone page (Talks, etc.): title and body, without the blog post date, author,
// comments or "back to the blog" chrome.
export default function PageLayout({ frontMatter, children }: PageLayoutProps) {
  const { title, summary } = frontMatter

  return (
    <>
      <PageSEO
        title={`${title} - ${siteMetadata.author}`}
        description={summary || siteMetadata.description}
      />
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-2 pb-8 pt-6 md:space-y-5">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            {title}
          </h1>
          {summary && (
            <p className="text-lg leading-7 text-gray-600 dark:text-gray-400">{summary}</p>
          )}
        </div>
        <div className="prose max-w-none pb-8 pt-8 dark:prose-dark">{children}</div>
      </div>
    </>
  )
}
