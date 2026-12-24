import Link from '@/components/Link'
import siteMetadata from '@/data/siteMetadata'

const link = 'font-semibold underline decoration-2 underline-offset-4'

// "Written" and "said" carry the colours used for posts and talks, so the sentence is the legend
export default function Intro({ since, className = '' }) {
  return (
    <p className={`text-lg leading-7 text-gray-600 dark:text-gray-400 ${className}`}>
      {siteMetadata.description} Still, this is what I have{' '}
      <Link href="/posts" className={`lambda-post ${link}`}>
        written
      </Link>{' '}
      and{' '}
      <Link href="/talks" className={`lambda-talk ${link}`}>
        said
      </Link>{' '}
      about Android, Kotlin and tooling since {since}.
    </p>
  )
}
