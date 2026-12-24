function parseDecimalStr(s: string): number {
  if (s.includes(',')) {
    return parseFloat(s.replace(/\./g, '').replace(',', '.')) || 0
  }
  if (/\.\d{1,2}$/.test(s)) {
    return parseFloat(s) || 0
  }
  return parseFloat(s.replace(/\./g, '')) || 0
}

function evalMathExpression(val: string): number {
  let s = val.trim()
  if (!s) return 0

  s = s.replace(/\s*[Rr][Pp]\s*/g, ' ').trim()

  s = s.replace(/([\d.,]+)\s*(miliar|milyar|m|juta|jt|ribu|rb|k)\b/gi, (_m, num, suffix) => {
    const sfx = suffix.toLowerCase()
    let mult = 1
    if (sfx === 'miliar' || sfx === 'milyar' || sfx === 'm') mult = 1_000_000_000
    else if (sfx === 'juta' || sfx === 'jt') mult = 1_000_000
    else if (sfx === 'ribu' || sfx === 'rb' || sfx === 'k') mult = 1_000
    return String(Math.round(parseDecimalStr(num) * mult))
  })

  s = s.replace(/([\d.,]+)/g, (_m, num) => String(parseDecimalStr(num)))
  s = s.replace(/[^\d+\-*/().\s]/g, '')

  if (!s) return 0

  try {
    return Math.round(new Function('return (' + s + ')')())
  } catch {
    return 0
  }
}

// "25rb * 22" is 550000, "12jt setahun" is 1000000
export function monthlyAmount(val: string): number {
  const lower = val.toLowerCase()
  const hasYearlyKeyword = /\b(tahun|tahunan|yearly|annual|annually|pertahun|setahun)\b/.test(lower)
  const hasDivision = /\/\s*\d/.test(val)

  // The slash goes too, so 60jt/tahun is 60jt
  const expr = val.replace(
    /(?:\/\s*)?\b(tahun|tahunan|yearly|annual|annually|pertahun|setahun|bulan|bulanan|monthly|month)\b/gi,
    ''
  )

  const amount = evalMathExpression(expr)

  return hasYearlyKeyword && !hasDivision ? Math.round(amount / 12) : amount
}
