'use client'

import { motion } from 'framer-motion'
import { getRemainingHours } from '@/lib/kiwi-parser/work-hours'

interface WeekDay {
  label: string       // Mon, Tue...
  hours: number
  date: string
}

interface WeeklyKPIChartProps {
  weekDays: WeekDay[]
  fortnightHours: number
  fortnightLabel: string
}

export default function WeeklyKPIChart({ weekDays, fortnightHours, fortnightLabel }: WeeklyKPIChartProps) {
  const { remaining, percentage, status } = getRemainingHours(fortnightHours)
  const maxHours = Math.max(...weekDays.map(d => d.hours), 8)

  const statusColors = {
    safe:    { bar: '#22c55e', gauge: '#22c55e', glow: 'rgba(34,197,94,0.3)' },
    warning: { bar: '#f59e0b', gauge: '#f59e0b', glow: 'rgba(245,158,11,0.3)' },
    over:    { bar: '#ef4444', gauge: '#ef4444', glow: 'rgba(239,68,68,0.3)' },
  }
  const colors = statusColors[status]

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="glass-card"
      style={{ padding: '1.5rem' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)' }}>
            Work Hours Tracker
          </h3>
          <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
            ⏱ Fortnight: {fortnightLabel}
          </p>
        </div>

        {/* Gauge */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: `conic-gradient(${colors.gauge} ${percentage * 3.6}deg, rgba(51,65,85,0.5) 0deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: `0 0 16px ${colors.glow}`,
          }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: '50%',
              background: 'var(--bg-surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
            }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: colors.gauge, lineHeight: 1 }}>
                {fortnightHours.toFixed(0)}
              </span>
              <span style={{ fontSize: '0.5rem', color: 'var(--text-muted)', lineHeight: 1 }}>/48h</span>
            </div>
          </div>
          <p style={{ fontSize: '0.65rem', color: colors.gauge, marginTop: '0.25rem', fontWeight: 600 }}>
            {status === 'over' ? '🚫 Over limit!' : `${remaining.toFixed(1)}h left`}
          </p>
        </div>
      </div>

      {/* Day bars — Component C style */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '0.5rem',
        alignItems: 'flex-end',
        height: '80px',
      }}>
        {weekDays.map((day, i) => {
          const barHeight = day.hours > 0 ? Math.max(8, (day.hours / maxHours) * 72) : 4
          const isToday = day.date === new Date().toISOString().split('T')[0]
          return (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem', height: '100%', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: '0.6rem', color: colors.bar, fontWeight: 600, opacity: day.hours > 0 ? 1 : 0 }}>
                {day.hours > 0 ? `${day.hours}h` : ''}
              </span>
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: barHeight }}
                transition={{ delay: i * 0.06, type: 'spring', stiffness: 200 }}
                style={{
                  width: '100%',
                  background: day.hours > 0
                    ? isToday
                      ? colors.bar
                      : `${colors.bar}80`
                    : 'rgba(51,65,85,0.4)',
                  borderRadius: '4px 4px 2px 2px',
                  boxShadow: isToday && day.hours > 0 ? `0 0 12px ${colors.glow}` : 'none',
                  cursor: 'default',
                }}
                title={`${day.label}: ${day.hours}h`}
              />
              <span style={{
                fontSize: '0.6rem',
                color: isToday ? 'var(--primary-light)' : 'var(--text-muted)',
                fontWeight: isToday ? 600 : 400,
              }}>
                {day.label}
              </span>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
