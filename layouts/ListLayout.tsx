import PostListItem from '@/components/PostListItem'
import type { FrontMatter } from './types'

interface ListLayoutProps {
  posts: FrontMatter[]
  title: string
}

const yearOf = (post: FrontMatter) => post.date.slice(0, 4)

// Posts under the year they were written, for the tag pages
export default function ListLayout({ posts, title }: ListLayoutProps) {
  const years = Array.from(new Set(posts.map(yearOf)))

  return (
    <div className="divide-y divide-gray-200 dark:divide-gray-700">
      <h1 className="pb-8 pt-6 text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
        {title}
      </h1>

      {years.map((year) => (
        <section key={year} className="py-6 md:flex md:gap-8">
          <h2 className="w-20 shrink-0 self-start text-2xl font-bold leading-8 tracking-tight text-gray-900 dark:text-gray-100 md:sticky md:top-6 md:pt-2.5">
            {year}
          </h2>
          <ul className="min-w-0 flex-1 divide-y divide-gray-100 dark:divide-gray-800">
            {posts
              .filter((post) => yearOf(post) === year)
              .map((post) => (
                <PostListItem key={post.slug} post={post} />
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
