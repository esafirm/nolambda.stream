// True when `path` is `href` or a page under it, e.g. /posts/new-blog is under /posts.
// /tools/fire-calculator stays under /tools; /wanderlist is listed on /tools, so it counts too.
const SECTION_ALIASES = { '/tools': ['/wanderlist'] }

export default function isActivePath(path, href) {
  const clean = path.split(/[?#]/)[0].replace(/\/$/, '') || '/'
  if (href === '/') return clean === '/'
  const prefixes = [href, ...(SECTION_ALIASES[href] || [])]
  return prefixes.some((p) => clean === p || clean.startsWith(`${p}/`))
}
