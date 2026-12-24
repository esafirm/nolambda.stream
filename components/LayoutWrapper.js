import { useRouter } from 'next/router'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import isActivePath from '@/lib/utils/isActivePath'
import Link from './Link'
import SectionContainer from './SectionContainer'
import Footer from './Footer'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'

const LayoutWrapper = ({ children }) => {
  const { asPath, pathname } = useRouter()

  const isHome = pathname === '/'

  return (
    <SectionContainer wide={isHome}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary-700 focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <div className="flex min-h-screen flex-col justify-between">
        <header className="flex items-center justify-between py-6 sm:py-10">
          <Link
            href="/"
            aria-label={`${siteMetadata.headerTitle}, home`}
            className="vt-brand text-xl font-semibold tracking-tight text-gray-900 dark:text-gray-100 sm:text-2xl"
          >
            {siteMetadata.headerTitle}
          </Link>
          <div className="vt-menu flex items-center text-base leading-5">
            <nav aria-label="Main" className="hidden sm:flex sm:items-center sm:gap-1">
              {headerNavLinks.map((link) => {
                const active = isActivePath(asPath, link.href)
                return (
                  <Link
                    key={link.title}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-md px-3 py-2 font-medium transition-colors ${
                      active
                        ? 'text-primary-700 dark:text-primary-500'
                        : 'text-gray-700 hover:text-gray-900 dark:text-gray-300 dark:hover:text-gray-100'
                    }`}
                  >
                    {link.title}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="vt-marker absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-primary-600 dark:bg-primary-500"
                      />
                    )}
                  </Link>
                )
              })}
            </nav>
            <ThemeSwitch />
            <MobileNav />
          </div>
        </header>
        <main id="main-content" className="mb-auto">
          {children}
        </main>
        <Footer />
      </div>
    </SectionContainer>
  )
}

export default LayoutWrapper
