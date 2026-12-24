import Link from '@/components/Link'
import siteMetadata from '@/data/siteMetadata'

export default function Intro({ className = '' }) {
  return (
    <p className={`text-lg leading-7 text-gray-600 dark:text-gray-400 ${className}`}>
      I&apos;m{' '}
      <Link
        href="/about"
        className="font-medium text-gray-900 underline decoration-1 underline-offset-4 hover:decoration-2 dark:text-gray-100"
      >
        {siteMetadata.author}
      </Link>
      , a software engineer who mostly works on Android and developer tooling.{' '}
      {siteMetadata.description}
    </p>
  )
}
