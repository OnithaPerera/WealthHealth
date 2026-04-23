'use client'

import { useApp } from '@/components/providers/AppProvider'
import { motion } from 'framer-motion'
import { RefreshCw } from 'lucide-react'

type Currency = 'LKR' | 'AUD' | 'USD'
const CURRENCIES: Currency[] = ['LKR', 'AUD', 'USD']

export default function CurrencyToggle() {
  const { currency, setCurrency, rates } = useApp()

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      {/* Live rate badge — hidden on very small screens */}
      <div
        className="hidden sm:flex"
        style={{
          alignItems: 'center',
          gap: '0.3rem',
          background: 'rgba(79,70,229,0.08)',
          border: '1px solid rgba(79,70,229,0.15)',
          borderRadius: '99px',
          padding: '0.2rem 0.6rem',
          fontSize: '0.68rem',
          color: 'var(--text-muted)',
          whiteSpace: 'nowrap',
        }}
      >
        <RefreshCw size={9} />
        {rates ? `1 AUD = Rs.${rates.AUD_LKR?.toFixed(0)}` : '···'}
      </div>

      {/* Compact toggle pill */}
      <div style={{
        display: 'flex',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        borderRadius: '99px',
        padding: '3px',
        gap: '2px',
      }}>
        {CURRENCIES.map((c) => (
          <button
            key={c}
            id={`currency-${c.toLowerCase()}`}
            onClick={() => setCurrency(c)}
            style={{
              position: 'relative',
              padding: '0.25rem 0.55rem',
              borderRadius: '99px',
              border: 'none',
              cursor: 'pointer',
              fontSize: '0.7rem',
              fontWeight: 600,
              fontFamily: 'var(--font-sans)',
              background: 'transparent',
              color: currency === c ? 'white' : 'var(--text-muted)',
              transition: 'color 0.2s',
              zIndex: 1,
              letterSpacing: '0.02em',
            }}
          >
            {currency === c && (
              <motion.div
                layoutId="currency-active"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'var(--primary)',
                  borderRadius: '99px',
                  zIndex: -1,
                }}
                transition={{ type: 'spring', bounce: 0.2, duration: 0.35 }}
              />
            )}
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
