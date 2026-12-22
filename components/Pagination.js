import Link from '@/components/Link'

const pageHref = (page) => (page === 1 ? '/posts' : `/posts/page/${page}`)

const base = 'inline-flex items-center rounded-md border px-4 py-2 text-sm font-medium'
const enabled = `${base} border-gray-300 text-gray-700 transition-colors hover:border-primary-500 hover:text-primary-700 dark:border-gray-700 dark:text-gray-300 dark:hover:border-primary-400 dark:hover:text-primary-400`
const disabled = `${base} cursor-not-allowed border-gray-200 text-gray-400 dark:border-gray-800 dark:text-gray-600`

export default function Pagination({ totalPages, currentPage }) {
  const current = parseInt(currentPage)
  const total = parseInt(totalPages)
  const hasPrev = current > 1
  const hasNext = current < total

  return (
    <nav aria-label="Pagination" className="flex items-center justify-between pb-8 pt-6">
      {hasPrev ? (
        <Link href={pageHref(current - 1)} rel="prev" className={enabled}>
          &larr; Newer
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>
          &larr; Newer
        </span>
      )}
      <span className="text-sm text-gray-500 dark:text-gray-400">
        Page {current} of {total}
      </span>
      {hasNext ? (
        <Link href={pageHref(current + 1)} rel="next" className={enabled}>
          Older &rarr;
        </Link>
      ) : (
        <span aria-disabled="true" className={disabled}>
          Older &rarr;
        </span>
      )}
    </nav>
  )
}
