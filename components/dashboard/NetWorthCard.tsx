'use client'

import { useApp } from '@/components/providers/AppProvider'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react'

interface NetWorthCardProps {
  totalBalance: number      // in LKR
  monthlyChange: number     // in LKR (positive = income over expense)
  monthlyExpenses: number   // in LKR
}

export default function NetWorthCard({ totalBalance, monthlyChange, monthlyExpenses }: NetWorthCardProps) {
  const { formatMoney, currency } = useApp()
  const isPositive = monthlyChange >= 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="pulse-glow"
      style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #1e293b 60%, #0f172a 100%)',
        border: '1px solid rgba(79,70,229,0.4)',
        borderRadius: 'var(--radius-xl)',
        padding: '1.75rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Background decoration */}
      <div style={{
        position: 'absolute',
        top: '-40px',
        right: '-40px',
        width: '160px',
        height: '160px',
        background: 'radial-gradient(circle, rgba(79,70,229,0.2) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
            Account Balance
          </p>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 800, color: 'white', lineHeight: 1.1 }}>
            {formatMoney(totalBalance)}
          </div>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
            {currency !== 'LKR' && `≈ Rs.${totalBalance.toLocaleString('en', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`}
          </p>
        </div>
        <div style={{
          width: '48px', height: '48px',
          background: 'rgba(79,70,229,0.2)',
          borderRadius: '14px',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Wallet size={22} color="#6366f1" />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <div style={{
          flex: 1,
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '10px',
          padding: '0.75rem',
        }}>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>This Month</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
            {isPositive
              ? <TrendingUp size={14} color="var(--success)" />
              : <TrendingDown size={14} color="var(--danger)" />
            }
            <span style={{
              fontSize: '0.95rem',
              fontWeight: 600,
              color: isPositive ? 'var(--success)' : 'var(--danger)',
            }}>
              {isPositive ? '+' : ''}{formatMoney(monthlyChange)}
            </span>
          </div>
        </div>
        <div style={{
          flex: 1,
          background: 'rgba(255,255,255,0.05)',
          borderRadius: '10px',
          padding: '0.75rem',
        }}>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.25rem' }}>Spent</p>
          <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            {formatMoney(monthlyExpenses)}
          </span>
        </div>
      </div>
    </motion.div>
  )
}
