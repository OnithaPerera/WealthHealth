'use client'

import { useApp } from '@/components/providers/AppProvider'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'
import { ChevronDown, ArrowUpRight, CreditCard, Building2, Calendar, Tag } from 'lucide-react'
import { CategoryIcon, CATEGORY_COLORS } from '@/lib/category-icons'
import Link from 'next/link'

interface Transaction {
  id: string
  merchant: string
  category: string
  amount_lkr: number
  transaction_date: string
  transaction_type?: string
}

interface TransactionFeedProps {
  transactions: Transaction[]
}

export default function TransactionFeed({ transactions }: TransactionFeedProps) {
  const { formatMoney } = useApp()
  const [expanded, setExpanded] = useState<string | null>(null)

  if (transactions.length === 0) {
    return (
      <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
        <CreditCard size={40} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500 }}>No transactions yet</p>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
          Paste an HNB SMS to add your first one
        </p>
      </div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="glass-card"
      style={{ padding: '1.25rem' }}
    >
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
          Recent Transactions
        </h3>
        <Link href="/transactions" style={{
          textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.2rem',
          fontSize: '0.72rem', color: 'var(--primary-light)',
        }}>
          View all <ArrowUpRight size={11} />
        </Link>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
        {transactions.slice(0, 6).map((txn, i) => {
          const color = CATEGORY_COLORS[txn.category as keyof typeof CATEGORY_COLORS] ?? '#64748b'
          const isExp = expanded === txn.id

          return (
            <motion.div
              key={txn.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <div
                onClick={() => setExpanded(isExp ? null : txn.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.625rem 0.5rem',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  background: isExp ? 'rgba(79,70,229,0.06)' : 'transparent',
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => { if (!isExp) e.currentTarget.style.background = 'rgba(255,255,255,0.03)' }}
                onMouseLeave={e => { if (!isExp) e.currentTarget.style.background = 'transparent' }}
              >
                {/* Category icon */}
                <div style={{
                  width: '38px', height: '38px',
                  background: `${color}18`,
                  borderRadius: '11px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <CategoryIcon category={txn.category} size={17} color={color} />
                </div>

                {/* Merchant + badge */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>
                    {txn.merchant}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.1rem' }}>
                    <span style={{
                      fontSize: '0.62rem', fontWeight: 600,
                      background: `${color}18`, color, border: `1px solid ${color}35`,
                      padding: '1px 7px', borderRadius: '99px',
                    }}>
                      {txn.category}
                    </span>
                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                      {new Date(txn.transaction_date).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                </div>

                {/* Amount */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
                  <span style={{ fontWeight: 600, color: '#f87171', fontSize: '0.875rem' }}>
                    -{formatMoney(txn.amount_lkr)}
                  </span>
                  <ChevronDown
                    size={13} color="var(--text-muted)"
                    style={{ transform: isExp ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
                  />
                </div>
              </div>

              {/* Progressive disclosure */}
              <AnimatePresence>
                {isExp && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: 'hidden' }}
                  >
                    <div style={{
                      padding: '0.5rem 0.5rem 0.625rem 3.25rem',
                      display: 'flex', gap: '1rem', flexWrap: 'wrap',
                      fontSize: '0.72rem', color: 'var(--text-secondary)',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Building2 size={11} /> HNB
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Calendar size={11} /> {txn.transaction_date}
                      </span>
                      {txn.transaction_type && (
                        <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                          <Tag size={11} /> {txn.transaction_type}
                        </span>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}
