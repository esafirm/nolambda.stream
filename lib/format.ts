export const formatNumber = (value: number, decimals = 2) =>
  value.toLocaleString('id-ID', { maximumFractionDigits: decimals })

export const formatIDR = (amount: number, decimals = 0) =>
  amount.toLocaleString('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  })

export const listOf = (names: string[]) => new Intl.ListFormat('en').format(names)
