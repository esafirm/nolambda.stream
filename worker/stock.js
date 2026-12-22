export default async function handler(request) {
  const ticker = new URL(request.url).searchParams.get('ticker')
  if (!ticker) {
    return Response.json({ error: 'Ticker query parameter is required' }, { status: 400 })
  }

  // Sanitize ticker: remove whitespace, uppercase, remove any .JK suffix so we can standardize it
  let cleanTicker = ticker.trim().toUpperCase()
  if (cleanTicker.endsWith('.JK')) {
    // Keep it as is
  } else if (cleanTicker.includes('.')) {
    // Other exchange suffix, keep it
  } else {
    // Default to Indonesia Stock Exchange (.JK)
    cleanTicker = `${cleanTicker}.JK`
  }

  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
      cleanTicker
    )}`
    const response = await fetch(url, {
      // Keep successful lookups in Cloudflare's cache for a minute, so repeats skip the upstream
      cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': 60, '300-599': -1 } },
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
      },
    })

    if (!response.ok) {
      if (response.status === 404) {
        return Response.json({ error: 'Stock ticker not found' }, { status: 404 })
      }
      return Response.json({ error: 'Failed to fetch stock data' }, { status: response.status })
    }

    const data = await response.json()
    const result = data?.chart?.result?.[0]
    if (!result) {
      return Response.json({ error: 'Stock ticker not found' }, { status: 404 })
    }

    const meta = result.meta
    return Response.json(
      {
        ticker: cleanTicker.replace('.JK', ''),
        symbol: meta.symbol,
        name: meta.longName || cleanTicker.replace('.JK', ''),
        price: meta.regularMarketPrice,
        currency: meta.currency,
        exchange: meta.exchangeName,
      },
      // Browsers always revalidate, so a price is never held past that minute
      { headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' } }
    )
  } catch (error) {
    return Response.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
