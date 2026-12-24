import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'

// Self-hosted and preloaded by Next, with a size-matched fallback so text doesn't jump on swap
const plexSans = IBM_Plex_Sans({ subsets: ['latin'], display: 'swap' })

// Code only. Not preloaded, so pages without code don't download it.
const plexMono = IBM_Plex_Mono({
  weight: ['400', '600'],
  subsets: ['latin'],
  display: 'swap',
  preload: false,
})

// Next's generated fallback is resized Arial, even for a monospace font. Keep only the real font
// name, so code uses the system monospace from the Tailwind config until Plex Mono loads.
const [plexMonoFamily] = plexMono.style.fontFamily.split(',')

export const fontVariables = `:root{--font-sans:${plexSans.style.fontFamily};--font-mono:${plexMonoFamily}}`
