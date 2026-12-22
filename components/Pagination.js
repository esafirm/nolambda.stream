import Link from '@/components/Link'

export default function Pagination({ totalPages, currentPage }) {
  const prevPage = parseInt(currentPage) - 1 > 0
  const nextPage = parseInt(currentPage) + 1 <= parseInt(totalPages)

  return (
    <div className="space-y-2 pb-8 pt-6 md:space-y-5">
      <nav className="flex justify-between">
        {!prevPage && (
          <span aria-disabled="true" className="cursor-auto opacity-50">
            Previous
          </span>
        )}
        {prevPage && (
          <Link
            href={currentPage - 1 === 1 ? `/posts/` : `/posts/page/${currentPage - 1}`}
            rel="prev"
          >
            Previous
          </Link>
        )}
        <span>
          {currentPage} of {totalPages}
        </span>
        {!nextPage && (
          <span aria-disabled="true" className="cursor-auto opacity-50">
            Next
          </span>
        )}
        {nextPage && (
          <Link href={`/posts/page/${currentPage + 1}`} rel="next">
            Next
          </Link>
        )}
      </nav>
    </div>
  )
}
