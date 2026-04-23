import { autoCategory, CategoryResult } from './auto-category'

export interface HNBParsedSMS {
  bank: 'HNB'
  type: string
  account: string
  merchant: string
  amount_lkr: number
  balance_after: number
  date: string       // ISO format: YYYY-MM-DD
  time: string       // HH:MM
  category: string
  emoji: string
  color: string
  raw: string
}

/**
 * Matches both HNB ALERT formats:
 *   HNB SMS ALERT:INTERNET, Account:0610***8070, Location:...
 *   HNB SMS ALERT: PURCHASE, Debit account:0610***8070, Location:...
 */
const HNB_PATTERN =
  /HNB\s+SMS\s+ALERT\s*:\s*(\w+)\s*,\s*(?:Debit\s+)?[Aa]ccount\s*:\s*(\S+)\s*,\s*Location\s*:\s*(.*?)\s*,\s*(?:[A-Z]{2}\s*,\s*)?Amount\s*\(Approx\.\)\s*:\s*([\d,]+\.?\d*)\s*LKR\s*,\s*Av\.?\s*Bal\s*:\s*([\d,]+\.?\d*)\s*LKR\s*,\s*Date\s*:\s*(\d{2})\.(\d{2})\.(\d{2})\s*,\s*Time\s*:\s*(\d{2}:\d{2})/i

export function parseHNBSms(raw: string): HNBParsedSMS | null {
  const match = raw.match(HNB_PATTERN)
  if (!match) return null

  const [, type, account, locationRaw, amountRaw, balanceRaw, dd, mm, yy, time] = match

  // Clean location — strip trailing country code e.g. ", LK"
  const merchant = locationRaw.replace(/,\s*[A-Z]{2}\s*$/, '').trim()

  // Parse amounts (remove commas)
  const amount_lkr = parseFloat(amountRaw.replace(/,/g, ''))
  const balance_after = parseFloat(balanceRaw.replace(/,/g, ''))

  // Convert DD.MM.YY → YYYY-MM-DD (assuming 20xx)
  const date = `20${yy}-${mm}-${dd}`

  const catResult: CategoryResult = autoCategory(merchant)

  return {
    bank: 'HNB',
    type: type.trim().toUpperCase(),
    account: account.trim(),
    merchant,
    amount_lkr,
    balance_after,
    date,
    time,
    category: catResult.category,
    emoji: catResult.emoji,
    color: catResult.color,
    raw,
  }
}

/** Quick validation — check if text looks like an HNB SMS */
export function isHNBSms(text: string): boolean {
  return /HNB\s+SMS\s+ALERT/i.test(text)
}
