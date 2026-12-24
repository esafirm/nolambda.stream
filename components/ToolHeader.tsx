import Link from '@/components/Link'

interface ToolHeaderProps {
  title: string
  description: string
}

// Shared page header for everything under /tools, so each tool opens the same way
export default function ToolHeader({ title, description }: ToolHeaderProps) {
  return (
    <div className="space-y-3 pb-8 pt-6">
      <Link
        href="/tools"
        className="inline-flex items-center gap-1 text-sm font-medium text-gray-500 transition-colors hover:text-primary-700 dark:text-gray-400 dark:hover:text-primary-400"
      >
        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        All tools
      </Link>
      <h1 className="text-3xl font-extrabold leading-9 tracking-tight text-gray-900 dark:text-gray-100 sm:text-4xl sm:leading-10 md:text-5xl md:leading-14">
        {title}
      </h1>
      <p className="max-w-3xl text-lg leading-7 text-gray-600 dark:text-gray-400">{description}</p>
    </div>
  )
}
