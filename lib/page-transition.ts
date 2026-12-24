import Router from 'next/router'
import headerNavLinks from '@/data/headerNavLinks'
import isActivePath from '@/lib/utils/isActivePath'

type Direction = 'in' | 'out' | 'next' | 'prev'
type Navigation = { from: string; to: string }

const pathOf = (url: string) =>
  new URL(url, window.location.origin).pathname.replace(/\/$/, '') || '/'

const listPage = (path: string) =>
  path === '/posts' ? 1 : Number(path.match(/^\/posts\/page\/(\d+)$/)?.[1] ?? 0)

const sectionOf = (path: string) =>
  headerNavLinks.findIndex((link) => isActivePath(path, link.href))

const depthOf = (path: string) => {
  if (path === '/') return 0
  return listPage(path) || headerNavLinks.some((link) => link.href === path) ? 1 : 2
}

// Opening something goes in, leaving it goes out. Pages side by side move sideways.
function directionOf({ from, to }: Navigation): Direction {
  const deeper = depthOf(to) - depthOf(from)
  if (deeper) return deeper > 0 ? 'in' : 'out'
  if (depthOf(to) !== 1) return 'in'
  const further = sectionOf(to) - sectionOf(from) || listPage(to) - listPage(from)
  return further > 0 ? 'next' : 'prev'
}

const onScreen = (el: Element) => {
  const { width, height, top, bottom } = el.getBoundingClientRect()
  return width > 0 && height > 0 && bottom > 0 && top < window.innerHeight
}

const textOf = (el: Element) => (el.textContent ?? '').trim().toLowerCase().replace(/\s+/g, '-')

const groundColor = () => getComputedStyle(document.body).backgroundColor

const pageTitle = () => Array.from(document.querySelectorAll('main h1')).find(onScreen)

// The text that links to `path`. A card is one big link, so its heading is used. When several
// links match, only the clicked one will do.
function linkTitle(path: string, clicked: Element | null, text?: string) {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('main a[href^="/"]')
  ).filter((link) => pathOf(link.href) === path)
  const titles = links
    .map((link) => ({ link, title: link.querySelector('h2, h3, [data-title]') ?? link }))
    .filter(({ title }) => onScreen(title) && (!text || textOf(title) === text))
  const match = titles.find(({ link }) => link === clicked) ?? (titles.length === 1 && titles[0])
  return match ? match.title : undefined
}

/**
 * Animates client-side navigation with the View Transitions API. The new page is only swapped in
 * once its data is there, so a slow connection never freezes the old page.
 */
export function installPageTransitions() {
  const router = Router.router
  if (!router || !document.startViewTransition) return

  const root = document.documentElement
  const render = router.sub
  const still = window.matchMedia('(prefers-reduced-motion: reduce)')
  let pending: Navigation | null = null
  let clicked: Element | null = null
  let animatedByBrowser = false
  let current: ViewTransition | null = null

  const mark = (el?: Element) => el?.setAttribute('data-morph', '')
  const clear = () => {
    root.removeAttribute('data-nav')
    root.removeAttribute('data-nav-marker')
    document.querySelectorAll('[data-morph]').forEach((el) => el.removeAttribute('data-morph'))
  }

  const onClick = (e: MouseEvent) => {
    clicked = e.target instanceof Element ? e.target.closest('a') : null
  }
  // Swiping back in Safari already slides the page
  const onPopState = (e: PopStateEvent) => {
    clicked = null
    animatedByBrowser = e.hasUAVisualTransition
  }
  const onStart = (url: string) => {
    pending = animatedByBrowser ? null : { from: pathOf(router.asPath), to: pathOf(url) }
    animatedByBrowser = false
  }

  // The router calls `sub` to put a loaded page on screen, and waits for it
  router.sub = (info, App, scroll) => {
    const swap = () => render(info, App, scroll)
    const nav = pending
    pending = null
    // The mobile menu slides away by itself and uncovers the new page
    const menuOpen = document.querySelector('[aria-controls="mobile-nav"][aria-expanded="true"]')
    if (!nav || nav.from === nav.to || still.matches || menuOpen) return swap()

    clear()
    const direction = directionOf(nav)
    root.dataset.nav = direction
    root.toggleAttribute('data-nav-marker', sectionOf(nav.from) >= 0 && sectionOf(nav.to) >= 0)
    // Going in, the title in the list becomes the heading. Going out, the heading returns to the list.
    const source = direction === 'out' ? undefined : linkTitle(nav.to, clicked)
    const oldTitle = source ?? pageTitle()
    const text = oldTitle && textOf(oldTitle)
    mark(oldTitle)
    root.style.setProperty('--nav-from', groundColor())

    const transition = document.startViewTransition(async () => {
      await swap()
      root.style.setProperty('--nav-to', groundColor())
      if (!oldTitle || current !== transition) return
      oldTitle.removeAttribute('data-morph')
      const newTitle = source ? pageTitle() : linkTitle(nav.from, null, text)
      if (newTitle && textOf(newTitle) === text) mark(newTitle)
    })
    current = transition
    // Rejects when the browser skips the animation. The page itself is still swapped.
    transition.ready.catch(() => {})
    const done = () => {
      if (current === transition) clear()
    }
    transition.finished.then(done, done)
    return transition.updateCallbackDone
  }

  document.addEventListener('click', onClick, true)
  window.addEventListener('popstate', onPopState, true)
  Router.events.on('routeChangeStart', onStart)

  return () => {
    router.sub = render
    document.removeEventListener('click', onClick, true)
    window.removeEventListener('popstate', onPopState, true)
    Router.events.off('routeChangeStart', onStart)
  }
}
