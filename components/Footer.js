import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import SocialIcon from '@/components/social-icons'

const linkClass = 'transition-colors hover:text-primary-700 dark:hover:text-primary-400'

export default function Footer() {
  return (
    <footer>
      <div className="mb-8 mt-16 flex flex-col items-center">
        <div className="mb-3 flex space-x-4">
          <SocialIcon kind="mail" href={`mailto:${siteMetadata.email}`} size="6" />
          <SocialIcon kind="github" href={siteMetadata.github} size="6" />
          <SocialIcon kind="facebook" href={siteMetadata.facebook} size="6" />
          <SocialIcon kind="youtube" href={siteMetadata.youtube} size="6" />
          <SocialIcon kind="linkedin" href={siteMetadata.linkedin} size="6" />
          <SocialIcon kind="twitter" href={siteMetadata.twitter} size="6" />
        </div>
        <p className="flex flex-wrap justify-center gap-x-2 gap-y-1 text-center text-sm text-gray-500 dark:text-gray-400">
          <span>{`© ${new Date().getFullYear()} ${siteMetadata.author}`}</span>
          <span aria-hidden="true">•</span>
          <Link href="/" className={linkClass}>
            {siteMetadata.title}
          </Link>
          <span aria-hidden="true" className="hidden sm:inline">
            •
          </span>
          <span>
            Built on{' '}
            <Link
              href="https://github.com/timlrx/tailwind-nextjs-starter-blog"
              className={linkClass}
            >
              Tailwind Next.js Starter Blog
            </Link>
          </span>
        </p>
      </div>
    </footer>
  )
}
