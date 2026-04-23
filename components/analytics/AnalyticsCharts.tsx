'use client'

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts'
import { CATEGORY_COLORS } from '@/lib/category-icons'
import { useApp } from '@/components/providers/AppProvider'

interface Transaction {
  amount_lkr: number
  category: string
  transaction_date: string
}

export default function AnalyticsCharts({ transactions }: { transactions: Transaction[] }) {
  const { formatMoney } = useApp()

  const { currentMonthData, comparisonData, totalCurrentMonth } = useMemo(() => {
    const today = new Date()
    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()
    
    // Previous month logic
    const prevMonth = currentMonth === 0 ? 11 : currentMonth - 1
    const prevMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear

    const currentTxns = transactions.filter(t => {
      const d = new Date(t.transaction_date)
      return d.getMonth() === currentMonth && d.getFullYear() === currentYear
    })

    const prevTxns = transactions.filter(t => {
      const d = new Date(t.transaction_date)
      return d.getMonth() === prevMonth && d.getFullYear() === prevMonthYear
    })

    // PIE CHART: Current Month by Category
    const catMap: Record<string, number> = {}
    currentTxns.forEach(t => {
      catMap[t.category] = (catMap[t.category] || 0) + t.amount_lkr
    })
    
    const pieData = Object.entries(catMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)

    // BAR CHART: This month vs Last month
    const totalCurrentMonth = currentTxns.reduce((s,t) => s + t.amount_lkr, 0)
    const totalPrevMonth = prevTxns.reduce((s,t) => s + t.amount_lkr, 0)

    const barData = [
      { name: 'Last Month', amount: totalPrevMonth },
      { name: 'This Month', amount: totalCurrentMonth }
    ]

    return { currentMonthData: pieData, comparisonData: barData, totalCurrentMonth }
  }, [transactions])

  if (transactions.length === 0) {
    return (
      <div className="glass-card" style={{ padding: '3rem', textAlign: 'center' }}>
        <p style={{ color: 'var(--text-secondary)' }}>Log some transactions to see analytics</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* Category Breakdown (Pie) */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>This Month by Category</h3>
        
        {currentMonthData.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', textAlign: 'center', padding: '2rem 0' }}>No spending yet this month.</p>
        ) : (
          <>
            <div style={{ height: '220px', width: '100%', position: 'relative' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={currentMonthData}
                    cx="50%" cy="50%"
                    innerRadius={60} outerRadius={85}
                    paddingAngle={5} dataKey="value" stroke="none"
                  >
                    {currentMonthData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name as keyof typeof CATEGORY_COLORS] ?? '#64748b'} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    formatter={(val: any) => formatMoney(val as number)} 
                    contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8rem', color: '#fff' }} 
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              {/* Center Text */}
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center', pointerEvents: 'none' }}>
                <span style={{ display: 'block', fontSize: '0.65rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px' }}>Total</span>
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {formatMoney(totalCurrentMonth)}
                </span>
              </div>
            </div>
            
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1rem', justifyContent: 'center' }}>
              {currentMonthData.map(d => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: CATEGORY_COLORS[d.name as keyof typeof CATEGORY_COLORS] ?? '#64748b' }} />
                  {d.name} <span style={{ fontWeight: 600 }}>{((d.value / totalCurrentMonth) * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      {/* Monthly Comparison (Bar) */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card" style={{ padding: '1.25rem' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', color: 'var(--text-primary)' }}>Spend Comparison</h3>
        <div style={{ height: '200px', width: '100%', marginLeft: '-15px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#94a3b8' }} dy={10} />
              <YAxis 
                axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} 
                tickFormatter={(val) => `Rs.${(val/1000).toFixed(0)}k`} 
              />
              <RechartsTooltip 
                formatter={(val: any) => formatMoney(val as number)} 
                cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '0.8rem', color: '#fff' }} 
              />
              <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} maxBarSize={60} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

    </div>
  )
}
