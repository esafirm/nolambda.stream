import React, { useState } from 'react'
import Pagination from '@/components/Pagination'
import PostListItem from '@/components/PostListItem'
import type { FrontMatter, Pagination as PaginationType } from './types'

interface ListLayoutProps {
  posts: FrontMatter[]
  title: string
  initialDisplayPosts?: FrontMatter[]
  pagination?: PaginationType
}

export default function ListLayout({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const [searchValue, setSearchValue] = useState<string>('')
  const filteredBlogPosts = posts.filter((frontMatter) => {
    const searchContent =
      frontMatter.title + frontMatter.summary + (frontMatter.tags || []).join(' ')
    return searchContent.toLowerCase().includes(searchValue.toLowerCase())
  })

  // If initialDisplayPosts exist, display it if no searchValue is specified
  const displayPosts =
    initialDisplayPosts.length > 0 && !searchValue ? initialDisplayPosts : filteredBlogPosts

  return (
    <>
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        <div className="space-y-4 pb-8 pt-6 md:space-y-5">
          <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-6xl md:leading-14">
            {title}
          </h1>
          <div className="relative max-w-lg">
            <input
              aria-label={`Search ${posts.length} articles`}
              type="search"
              value={searchValue}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchValue(e.target.value)}
              placeholder={`Search ${posts.length} articles`}
              className="block w-full rounded-md border border-gray-300 bg-white py-2 pl-10 pr-4 text-gray-900 focus:border-primary-500 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100"
            />
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-2.5 h-5 w-5 text-gray-400 dark:text-gray-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          {searchValue && (
            <p aria-live="polite" className="text-sm text-gray-500 dark:text-gray-400">
              {filteredBlogPosts.length === 1
                ? '1 article matches'
                : `${filteredBlogPosts.length} articles match`}{' '}
              &ldquo;{searchValue}&rdquo;
            </p>
          )}
        </div>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {!filteredBlogPosts.length && (
            <li className="py-8 text-gray-500 dark:text-gray-400">
              No posts found.{' '}
              <button
                type="button"
                onClick={() => setSearchValue('')}
                className="font-medium text-primary-700 hover:text-primary-800 dark:text-primary-500"
              >
                Clear search
              </button>
            </li>
          )}
          {displayPosts.map((frontMatter) => (
            <PostListItem key={frontMatter.slug} post={frontMatter} />
          ))}
        </ul>
      </div>
      {pagination && pagination.totalPages > 1 && !searchValue && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
      )}
    </>
  )
}
