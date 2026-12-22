import { askGemini } from './gemini'

const cache = new Map()
const CACHE_TTL = 1000 * 60 * 60

export default async function handler(request, env) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 })
  }

  const { cityA, cityB, salary } = await request.json()
  if (!cityA || !cityB) {
    return Response.json({ error: 'Both cityA and cityB are required' }, { status: 400 })
  }

  const cacheKey = `${cityA.toLowerCase()}|${cityB.toLowerCase()}|${salary || 0}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() - cached.ts < CACHE_TTL) {
    return Response.json(cached.data)
  }

  const prompt = buildPrompt(cityA, cityB, salary)

  try {
    const { text, error } = await askGemini(prompt, env)
    if (error) {
      return error
    }

    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return Response.json({ error: 'Failed to parse AI response' }, { status: 500 })
    }

    const parsed = JSON.parse(jsonMatch[0])
    cache.set(cacheKey, { data: parsed, ts: Date.now() })
    return Response.json(parsed)
  } catch (error) {
    console.error('Cost of living API error:', error)
    return Response.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}

function buildPrompt(cityA, cityB, salary) {
  const salaryLine = salary
    ? `\nThe user earns ${salary} in ${cityA}'s local currency. Calculate the equivalent salary needed in ${cityB} to maintain the same purchasing power.`
    : ''

  return `You are a cost of living data analyst. Compare the cost of living between "${cityA}" and "${cityB}".

Return ONLY a valid JSON object (no markdown, no explanation) with this exact structure:

{
  "cityA": {
    "name": "${cityA}",
    "country": "country name",
    "currency": "currency code (e.g. IDR, SGD)",
    "currencySymbol": "currency symbol (e.g. Rp, $)",
    "costIndex": overall cost of living index (integer, world average = 100),
    "categories": {
      "housing": {
        "rent_1br_center": monthly rent for 1BR in city center (in local currency, as number),
        "rent_1br_outside": monthly rent for 1BR outside center,
        "utilities": monthly basic utilities,
        "internet": monthly internet
      },
      "food": {
        "meal_inexpensive": inexpensive meal cost,
        "meal_midrange": mid-range 3-course meal for 2,
        "groceries": monthly groceries for 1 person,
        "cappuccino": regular cappuccino
      },
      "transport": {
        "monthly_pass": monthly public transport pass,
        "gas_1l": 1 liter of gasoline,
        "taxi_start": taxi start tariff
      },
      "lifestyle": {
        "gym": monthly gym membership,
        "cinema": 1 cinema ticket,
        "beer": domestic beer (0.5L)
      }
    }
  },
  "cityB": { ... same structure for cityB ... }
  ${
    salary
      ? `,
  "salaryComparison": {
    "cityASalary": ${salary},
    "equivalentSalaryInCityB": equivalent salary in cityB's currency,
    "cityBCurrency": "currency code of cityB",
    "purchasingPowerRatio": ratio as decimal (e.g. 0.33 means cityB is 3x more expensive)
  }`
      : ''
  }
}

Rules:
- All prices must be realistic for the current year (2026)
- Use local currency for each city
- Return numbers only (no strings like "50000" — use 50000)
- Be accurate — use widely known cost of living data
- If a city is very small or unknown, do your best estimate based on the country
${salaryLine}`
}
