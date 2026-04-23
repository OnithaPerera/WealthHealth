import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NetWorthCard from '@/components/dashboard/NetWorthCard'
import SpendingChart from '@/components/dashboard/SpendingChart'
import TransactionFeed from '@/components/dashboard/TransactionFeed'
import WeeklyKPIChart from '@/components/dashboard/WeeklyKPIChart'
import RentAlertBanner from '@/components/dashboard/RentAlertBanner'
import PageTransition from '@/components/layout/PageTransition'
import Link from 'next/link'
import { getFortnight } from '@/lib/kiwi-parser/work-hours'
import { format, subDays } from 'date-fns'
import { autoCategory } from '@/lib/kiwi-parser/auto-category'
import { MessageSquare, GraduationCap, Clock } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Dashboard — WealthHealth',
  description: 'Your personal finance overview',
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase
    .from('family_members')
    .select('family_id, role')
    .eq('user_id', user.id)
    .single()

  const familyId = member?.family_id

  const [txnResult, rentResult, workResult] = await Promise.all([
    familyId
      ? supabase.from('transactions').select('*').eq('family_id', familyId).order('transaction_date', { ascending: false }).limit(20)
      : Promise.resolve({ data: [] }),
    familyId
      ? supabase.from('rent_cycles').select('*').eq('family_id', familyId).order('created_at', { ascending: false }).limit(1)
      : Promise.resolve({ data: [] }),
    familyId
      ? supabase.from('work_fortnights').select('*, work_shifts(*)').eq('family_id', familyId).order('start_date', { ascending: false }).limit(1)
      : Promise.resolve({ data: [] }),
  ])

  const transactions = (txnResult.data ?? []) as any[]
  const rentCycle = ((rentResult.data ?? []) as any[])[0] ?? null
  const fortnight = ((workResult.data ?? []) as any[])[0] ?? null

  const latestBalance = transactions[0]?.balance_after_lkr ?? 0
  const thisMonth = new Date()
  const monthTxns = transactions.filter((t: any) => {
    const d = new Date(t.transaction_date)
    return d.getMonth() === thisMonth.getMonth() && d.getFullYear() === thisMonth.getFullYear()
  })
  const monthlyExpenses = monthTxns.reduce((s: number, t: any) => s + t.amount_lkr, 0)

  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const dayTxns = transactions.filter((t: any) => t.transaction_date === dateStr)
    return { date: format(d, 'EEE'), amount: dayTxns.reduce((s: number, t: any) => s + t.amount_lkr, 0) }
  })

  const catMap: Record<string, { amount: number; color: string }> = {}
  monthTxns.forEach((t: any) => {
    const cat = t.category ?? 'Other'
    const { color } = autoCategory(t.merchant ?? '')
    if (!catMap[cat]) catMap[cat] = { amount: 0, color }
    catMap[cat].amount += t.amount_lkr
  })
  const categoryData = Object.entries(catMap).map(([category, v]) => ({ category, ...v, emoji: '' }))

  const fnShifts = fortnight?.work_shifts ?? []
  const fortnightHours = fnShifts.reduce((s: number, sh: any) => s + (sh.hours_worked ?? 0), 0)

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(new Date(), 6 - i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const dayShift = fnShifts.find((s: any) => s.shift_date === dateStr)
    return { label: format(d, 'EEEEE'), hours: dayShift?.hours_worked ?? 0, date: dateStr }
  })

  // We will let the components handle the empty states so the user can preview the layout.
  const currentFN = getFortnight()

  return (
    <PageTransition>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {/* Title */}
        <div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.15rem' }}>
            {new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Rent Alert */}
        {rentCycle && (
          <RentAlertBanner
            nextDueDate={rentCycle.next_due_date}
            address={rentCycle.address}
            weeklyRentAUD={rentCycle.weekly_rent_aud}
          />
        )}

        {/* TOP ROW: Net Worth + Spending Chart — responsive grid */}
        <div className="grid-2-responsive">
          <NetWorthCard
            totalBalance={latestBalance}
            monthlyChange={-monthlyExpenses}
            monthlyExpenses={monthlyExpenses}
          />
          <SpendingChart dailyData={last7} categoryData={categoryData} />
        </div>

        {/* Work Hours KPI */}
        <WeeklyKPIChart
          weekDays={weekDays}
          fortnightHours={fortnightHours}
          fortnightLabel={currentFN.label}
        />

        {/* Transaction Feed */}
        <TransactionFeed transactions={transactions} />

        {/* Quick actions — responsive grid */}
        <div className="grid-3-responsive">
          {[
            { href: '/sms-parser',   icon: MessageSquare, label: 'Paste SMS',  color: '#4f46e5' },
            { href: '/uni-fees',     icon: GraduationCap, label: 'Uni Fees',   color: '#06b6d4' },
            { href: '/work-hours',   icon: Clock,         label: 'Log Hours',  color: '#22c55e' },
          ].map(({ href, icon: Icon, label, color }) => (
            <Link key={href} href={href} style={{ textDecoration: 'none' }}>
              <div
                className="glass-card"
                style={{
                  padding: '1.1rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'border-color 0.2s, transform 0.15s'
                }}
              >
                <div style={{
                  width: '40px', height: '40px',
                  background: `${color}18`, borderRadius: '12px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Icon size={18} color={color} />
                </div>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{label}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PageTransition>
  )
}
