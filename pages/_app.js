import '@/css/tailwind.css'
import '@/css/prism.css'
import '@/css/page-transition.css'

import { ThemeProvider } from 'next-themes'
import Head from 'next/head'
import { useEffect } from 'react'

import siteMetadata from '@/data/siteMetadata'
import Analytics from '@/components/analytics'
import LayoutWrapper from '@/components/LayoutWrapper'
import { fontVariables } from '@/lib/fonts'
import { installPageTransitions } from '@/lib/page-transition'
import { rescueStuckNavigation } from '@/lib/stuck-navigation'

export default function App({ Component, pageProps }) {
  useEffect(installPageTransitions, [])
  useEffect(rescueStuckNavigation, [])

  return (
    <ThemeProvider attribute="class" defaultTheme={siteMetadata.theme}>
      <Head>
        <meta content="width=device-width, initial-scale=1" name="viewport" />
        <style dangerouslySetInnerHTML={{ __html: fontVariables }} />
      </Head>
      <Analytics />
      <LayoutWrapper>
        <Component {...pageProps} />
      </LayoutWrapper>
    </ThemeProvider>
  )
}
