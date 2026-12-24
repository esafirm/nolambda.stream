// Every post as a mark, stacked on the year it was written. Posts that don't match the search fade.
// Picking a year filters the list to it, and picking it again shows every year. The mark of
// the post you point at in the list is white. It sits on the dark code panel, so the colours are the
// same in both themes.
export default function PostYears({ posts, found, pointed, year: picked, onPick, className = '' }) {
  const postYears = posts.map((post) => Number(post.date.slice(0, 4)))
  const firstYear = Math.min(...postYears)
  const years = Array.from({ length: Math.max(...postYears) - firstYear + 1 }, (_, i) =>
    String(firstYear + i)
  )

  return (
    <div
      role="group"
      aria-label="Filter by year"
      className={`grid items-stretch gap-1 sm:gap-1.5 ${className}`}
      style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}
    >
      {years.map((year) => {
        const marks = posts.filter((post) => post.date.startsWith(year))
        const count = marks.filter((post) => found.has(post)).length
        const isPicked = picked === year
        const isOn = !picked || isPicked

        return (
          <button
            key={year}
            type="button"
            aria-pressed={isPicked}
            aria-label={`${year}, ${count} ${count === 1 ? 'post' : 'posts'}`}
            disabled={!count && !isPicked}
            onClick={() => onPick(isPicked ? '' : year)}
            className="group flex flex-col justify-end"
          >
            <span aria-hidden="true" className="flex w-full flex-col gap-0.5">
              {marks.map((post) => (
                <span
                  key={post.slug}
                  className={`h-1 transition-colors ${
                    post === pointed
                      ? 'bg-white'
                      : !found.has(post)
                      ? 'bg-gray-700'
                      : isOn
                      ? 'bg-primary-500 group-hover:bg-primary-300'
                      : 'bg-primary-800 group-hover:bg-primary-500'
                  }`}
                />
              ))}
            </span>
            <span
              className={`mt-1.5 w-full text-center font-sans text-[0.6875rem] tabular-nums tracking-tighter transition-colors sm:text-sm sm:tracking-normal ${
                isPicked
                  ? 'font-semibold text-white'
                  : count
                  ? 'text-gray-400 group-hover:text-white'
                  : 'text-gray-600'
              }`}
            >
              {year}
            </span>
          </button>
        )
      })}
    </div>
  )
}
