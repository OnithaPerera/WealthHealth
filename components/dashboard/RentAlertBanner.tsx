'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { AlertTriangle, X } from 'lucide-react'
import { useState } from 'react'
import { differenceInDays, parseISO } from 'date-fns'

interface RentAlertBannerProps {
  nextDueDate: string   // ISO date
  address: string
  weeklyRentAUD: number
}

export default function RentAlertBanner({ nextDueDate, address, weeklyRentAUD }: RentAlertBannerProps) {
  const [dismissed, setDismissed] = useState(false)
  const daysUntil = differenceInDays(parseISO(nextDueDate), new Date())

  if (dismissed || daysUntil > 2) return null

  const isOverdue = daysUntil < 0
  const isUrgent = daysUntil <= 1

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -12, height: 0 }}
        animate={{ opacity: 1, y: 0, height: 'auto' }}
        exit={{ opacity: 0, y: -12, height: 0 }}
        style={{
          background: isOverdue
            ? 'rgba(239,68,68,0.12)'
            : isUrgent
            ? 'rgba(245,158,11,0.12)'
            : 'rgba(79,70,229,0.12)',
          border: `1px solid ${isOverdue ? 'rgba(239,68,68,0.4)' : isUrgent ? 'rgba(245,158,11,0.4)' : 'rgba(79,70,229,0.4)'}`,
          borderRadius: '12px',
          padding: '0.875rem 1rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          marginBottom: '1.25rem',
        }}
      >
        <AlertTriangle
          size={18}
          color={isOverdue ? '#ef4444' : isUrgent ? '#f59e0b' : '#6366f1'}
          style={{ flexShrink: 0 }}
        />
        <div style={{ flex: 1 }}>
          <p style={{
            fontSize: '0.85rem',
            fontWeight: 600,
            color: isOverdue ? '#f87171' : isUrgent ? '#fbbf24' : '#818cf8',
          }}>
            {isOverdue
              ? `⚠️ Rent overdue by ${Math.abs(daysUntil)} day${Math.abs(daysUntil) !== 1 ? 's' : ''}!`
              : daysUntil === 0
              ? '🚨 Rent is due TODAY!'
              : `🏠 Rent due in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}`
            }
          </p>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            A${weeklyRentAUD} due — {address}
          </p>
        </div>
        <Link href="/rent" style={{
          fontSize: '0.75rem', color: 'var(--primary-light)', textDecoration: 'none',
          whiteSpace: 'nowrap',
        }}>
          View Rent →
        </Link>
        <button onClick={() => setDismissed(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
          <X size={14} />
        </button>
      </motion.div>
    </AnimatePresence>
  )
}
