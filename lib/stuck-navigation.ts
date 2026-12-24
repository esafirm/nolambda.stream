import Router from 'next/router'

const GIVE_UP_AFTER = 5000

/**
 * Loads a page the normal way when the router can't. Next preloads the script of a linked page and
 * drops the preload after 3.8 seconds, but a click that was already waiting for it then waits
 * forever. On a slow connection the link looks dead.
 */
export function rescueStuckNavigation() {
  // Compiling a page can take longer than this
  if (process.env.NODE_ENV === 'development') return

  let timer: number | undefined
  const stop = () => window.clearTimeout(timer)

  const onStart = (url: string, { shallow }: { shallow: boolean }) => {
    stop()
    if (shallow) return
    timer = window.setTimeout(() => {
      const target = new URL(url, window.location.href).href
      // Going back or forward has already changed the address
      if (target === window.location.href) window.location.reload()
      else window.location.assign(target)
    }, GIVE_UP_AFTER)
  }

  Router.events.on('routeChangeStart', onStart)
  Router.events.on('routeChangeComplete', stop)
  Router.events.on('routeChangeError', stop)

  return () => {
    stop()
    Router.events.off('routeChangeStart', onStart)
    Router.events.off('routeChangeComplete', stop)
    Router.events.off('routeChangeError', stop)
  }
}
