export type Currency = 'LKR' | 'AUD' | 'USD'

export interface ExchangeRates {
  AUD_LKR: number
  AUD_USD: number
  USD_LKR: number
  lastUpdated: string
}

const FALLBACK_RATES: ExchangeRates = {
  AUD_LKR: 245.0,
  AUD_USD: 0.65,
  USD_LKR: 377.0,
  lastUpdated: 'fallback',
}

let cachedRates: ExchangeRates | null = null
let cacheTime = 0
const CACHE_DURATION = 60 * 60 * 1000 // 1 hour

export async function getExchangeRates(): Promise<ExchangeRates> {
  if (cachedRates && Date.now() - cacheTime < CACHE_DURATION) {
    return cachedRates
  }

  try {
    const res = await fetch(
      'https://api.frankfurter.app/latest?from=AUD&to=LKR,USD',
      { next: { revalidate: 3600 } }
    )
    if (!res.ok) throw new Error('Rate fetch failed')
    const data = await res.json()

    const rates: ExchangeRates = {
      AUD_LKR: data.rates.LKR,
      AUD_USD: data.rates.USD,
      USD_LKR: data.rates.LKR / data.rates.USD,
      lastUpdated: data.date,
    }
    cachedRates = rates
    cacheTime = Date.now()
    return rates
  } catch {
    return FALLBACK_RATES
  }
}

/**
 * Convert an LKR amount to target currency
 */
export function convertFromLKR(
  amountLKR: number,
  target: Currency,
  rates: ExchangeRates
): number {
  if (target === 'LKR') return amountLKR
  if (target === 'AUD') return amountLKR / rates.AUD_LKR
  if (target === 'USD') return amountLKR / rates.USD_LKR
  return amountLKR
}

export function formatCurrency(amount: number, currency: Currency): string {
  const formatters: Record<Currency, Intl.NumberFormat> = {
    LKR: new Intl.NumberFormat('en-LK', { style: 'currency', currency: 'LKR', maximumFractionDigits: 2 }),
    AUD: new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', maximumFractionDigits: 2 }),
    USD: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }),
  }
  return formatters[currency].format(amount)
}
