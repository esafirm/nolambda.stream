const MODEL = 'gemini-2.0-flash'

export async function askGemini(prompt, env) {
  if (!env.GEMINI_API_KEY) {
    return { error: Response.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 }) }
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.GEMINI_API_KEY },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 2048 },
      }),
    }
  )

  if (!response.ok) {
    const details = await response.text()
    console.error('Gemini API error:', response.status, details)
    return {
      error: Response.json({ error: 'Gemini API error', details }, { status: response.status }),
    }
  }

  const data = await response.json()
  return { text: data?.candidates?.[0]?.content?.parts?.[0]?.text || '' }
}
