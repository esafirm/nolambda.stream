export type Strategy = 'standard' | 'lean' | 'coast' | 'barista'

// Money is in rupiah, rates are in percent
export interface FirePlan {
  strategy: Strategy
  age: number
  retire: number
  expense: number
  savings: number
  monthly: number
  leanExpense: number
  income: number
  growth: number
  inflation: number
  withdrawal: number
}

export interface FireYear {
  age: number
  portfolio: number
  target: number
}

const SEARCH_YEARS = 50

// What has to be invested to live on `monthly` rupiah of today, `years` from now
export const fireTarget = (monthly: number, years: number, inflation = 4, withdrawal = 4) =>
  (monthly * 12 * Math.pow(1 + inflation / 100, years)) / (withdrawal / 100)

export function projectFire(plan: FirePlan) {
  const { strategy, age, retire, expense, savings, growth, inflation, withdrawal } = plan
  const years = retire - age
  if (!(age > 0 && years > 0 && expense > 0 && withdrawal > 0)) return null

  // What the investments have to pay for each month, and what is added to them until then
  const spending = {
    standard: expense,
    coast: expense,
    lean: plan.leanExpense,
    barista: Math.max(expense - plan.income, 0),
  }[strategy]
  const added = strategy === 'coast' ? 0 : plan.monthly * 12
  const rate = 1 + growth / 100

  const projection: FireYear[] = []
  let portfolio = savings
  for (let year = 0; year <= Math.max(years, SEARCH_YEARS); year++) {
    const target = fireTarget(spending, year, inflation, withdrawal)
    projection.push({ age: age + year, portfolio, target })
    portfolio = portfolio * rate + added
  }

  const atRetire = projection[years]
  const gap = Math.max(atRetire.target - atRetire.portfolio, 0)
  // What one rupiah added every year has grown to by then
  const growthOfAdded = rate === 1 ? years : (Math.pow(rate, years) - 1) / (rate - 1)

  return {
    projection,
    atRetire,
    // The age it is first enough, if that happens at all
    freeAt: projection.find((year) => year.portfolio >= year.target)?.age,
    extraMonthly: Math.ceil(gap / growthOfAdded / 12),
    // Enough today to reach the target without adding anything
    coastNumber: atRetire.target / Math.pow(rate, years),
    standardTarget: fireTarget(expense, years, inflation, withdrawal),
  }
}
