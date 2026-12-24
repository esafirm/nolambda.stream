export type Question = 'average' | 'lots' | 'price'

export interface Holding {
  lots: number
  price: number
}

export const costOf = ({ lots, price }: Holding) => lots * price

export const averageOf = (held: Holding, bought: Holding) =>
  (costOf(held) + costOf(bought)) / (held.lots + bought.lots)

// How many to buy at `price` to bring the average to `target`, rounded up to a whole one.
// Null when that price can't do it, because the average never goes past the price you buy at.
export function lotsFor(held: Holding, target: number, price: number) {
  const lots = (held.lots * (held.price - target)) / (target - price)
  if (held.price === target) return 0
  // The small number keeps a rounding error from adding one more
  return Number.isFinite(lots) && lots > 0 ? Math.ceil(lots - 1e-6) : null
}

// The price at which buying `lots` brings the average to `target`. Below zero, no price is low enough.
export const priceFor = (held: Holding, target: number, lots: number) =>
  (target * (held.lots + lots) - costOf(held)) / lots
