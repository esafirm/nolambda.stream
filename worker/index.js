import costOfLiving from './cost-of-living'
import expense from './expense'
import stock from './stock'

const routes = {
  '/api/stock': stock,
  '/api/cost-of-living': costOfLiving,
  '/api/ai/expense': expense,
}

// Only /api/* reaches this Worker, everything else is served from the static export in out/
export default {
  async fetch(request, env) {
    const handler = routes[new URL(request.url).pathname]
    if (!handler) {
      return Response.json({ error: 'Not found' }, { status: 404 })
    }

    try {
      return await handler(request, env)
    } catch (error) {
      console.error('API error:', error)
      return Response.json({ error: 'Internal server error' }, { status: 500 })
    }
  },
}
