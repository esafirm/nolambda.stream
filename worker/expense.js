import { askGemini } from './gemini'

export default async function handler(request, env) {
  if (request.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 })
  }

  const { prompt, type } = await request.json()
  if (!prompt) {
    return Response.json({ error: 'Prompt is required' }, { status: 400 })
  }

  const parsePrompt = `You are a financial data parser. Parse the user's expense data into structured JSON.

Rules:
- Extract each expense item with "category" (short name like Rent, Groceries, Transport) and "amount" (monthly amount in IDR as a number)
- If a line has a frequency like "weekly" or "per week", multiply by 4.33 to get monthly
- If "yearly" or "per year", divide by 12
- Handle Indonesian format: dots as thousands separators, commas as decimals. Example: Rp 5.000.000 = 5000000
- If an item is clearly a lump sum for the year or quarter, normalize to monthly
- Return ONLY a valid JSON array, no explanation or markdown formatting

Example input:
Rent: Rp 5.000.000
Listrik: Rp 500.000 per bulan
Makan: 3x seminggu @ Rp 50.000
Transport: Rp 1.200.000

Example output:
[{"category":"Rent","amount":5000000},{"category":"Listrik","amount":500000},{"category":"Makan","amount":650000},{"category":"Transport","amount":1200000}]`

  const grillPrompt = `You are a smart financial coach reviewing someone's monthly expenses.

Current expenses: ${prompt}

Based on this spending profile, ask 2-3 insightful follow-up questions that help the user identify spending leaks, optimize their budget, or discover blind spots.

Rules:
- Each question must be specific and personalized based on their actual numbers
- Don't ask about categories already well-covered
- Focus on areas with unusually high spending ratios or missing common categories
- Return ONLY a valid JSON array of objects with "question" and "context" fields, no explanation

Example output:
[{"question":"Your food spending is 40% of total expenses. How much of that goes to food delivery vs cooking at home?","context":"Food"},{"question":"I notice you have no transportation costs. Do you work from home or use a company vehicle?","context":"Transport"}]`

  const systemPrompt = type === 'grill' ? grillPrompt : parsePrompt

  try {
    const { text, error } = await askGemini(`${systemPrompt}\n\n${prompt}`, env)
    if (error) {
      return error
    }

    const jsonMatch = text.match(/\[[\s\S]*?\]/)
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0])
        return Response.json(type === 'grill' ? { questions: parsed } : parsed)
      } catch (e) {
        // fall through
      }
    }

    return Response.json({ text })
  } catch (error) {
    console.error('Expense API error:', error)
    return Response.json({ error: error.message || 'Internal server error' }, { status: 500 })
  }
}
