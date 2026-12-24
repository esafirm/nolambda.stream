import { IBM_Plex_Mono } from 'next/font/google'

// For pages that open with code, so the font is preloaded with them. lib/fonts.js sets up the same
// font for the posts, without a preload.
const plexMono = IBM_Plex_Mono({
  weight: '400',
  subsets: ['latin'],
  display: 'swap',
  fallback: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
  adjustFontFallback: false,
})

export default plexMono
