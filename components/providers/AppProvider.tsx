'use client'

import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { User } from '@supabase/supabase-js'

type Currency = 'LKR' | 'AUD' | 'USD'

interface ExchangeRates {
  AUD_LKR: number
  AUD_USD: number
  USD_LKR: number
  date: string
}

interface AppContextType {
  user: User | null
  currency: Currency
  setCurrency: (c: Currency) => void
  rates: ExchangeRates | null
  convertFromLKR: (lkr: number, to?: Currency) => number
  formatMoney: (lkr: number, to?: Currency) => string
  role: 'owner' | 'viewer' | null
  isOwner: boolean
}

const AppContext = createContext<AppContextType | null>(null)

const DEFAULT_RATES: ExchangeRates = {
  AUD_LKR: 245.0,
  AUD_USD: 0.65,
  USD_LKR: 377.0,
  date: 'fallback',
}

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  LKR: 'Rs.',
  AUD: 'A$',
  USD: '$',
}

export function AppProvider({ children, initialRole }: { children: ReactNode; initialRole: 'owner' | 'viewer' | null }) {
  const [user, setUser] = useState<User | null>(null)
  const [currency, setCurrency] = useState<Currency>('LKR')
  const [rates, setRates] = useState<ExchangeRates>(DEFAULT_RATES)
  const supabase = createClient()

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
    })
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    fetch('/api/exchange-rates')
      .then(r => r.json())
      .then(setRates)
      .catch(() => setRates(DEFAULT_RATES))
  }, [])

  function convertFromLKR(lkr: number, to: Currency = currency): number {
    if (to === 'LKR') return lkr
    if (to === 'AUD') return lkr / rates.AUD_LKR
    if (to === 'USD') return lkr / rates.USD_LKR
    return lkr
  }

  function formatMoney(lkr: number, to: Currency = currency): string {
    const amount = convertFromLKR(lkr, to)
    const sym = CURRENCY_SYMBOLS[to]
    return `${sym}${amount.toLocaleString('en', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  return (
    <AppContext.Provider value={{
      user,
      currency,
      setCurrency,
      rates,
      convertFromLKR,
      formatMoney,
      role: initialRole,
      isOwner: initialRole === 'owner',
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
