import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import UniFeesList from '@/components/uni-fees/UniFeesList'
import PageTransition from '@/components/layout/PageTransition'
import { GraduationCap, CheckCircle2, AlertCircle, Calendar } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'University Fees — WealthHealth' }

export default async function UniFeesPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase.from('family_members').select('family_id, role').eq('user_id', user.id).single()
  const familyId = member?.family_id
  const isOwner = member?.role === 'owner'

  const { data: fees } = familyId
    ? await supabase.from('uni_fees').select('*').eq('family_id', familyId).order('due_date', { ascending: true })
    : { data: [] }

  const allFees = (fees ?? []) as any[]
  const totalPaid = allFees.filter(f => f.status === 'paid').reduce((s: number, f: any) => s + f.amount_aud, 0)
  const totalOwed = allFees.filter(f => f.status === 'unpaid' || f.status === 'overdue').reduce((s: number, f: any) => s + f.amount_aud, 0)
  const nextFee = allFees.find(f => f.status === 'unpaid')

  return (
    <PageTransition>
      <div>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>University Fees</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Track tuition payments, upcoming due dates, and receipts
          </p>
        </div>

        {/* Summary cards */}
        <div className="stats-3" style={{ marginBottom: '1.5rem' }}>
          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
              <CheckCircle2 size={14} color="var(--success)" />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Total Paid</p>
            </div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: 'var(--success)' }}>
              A${totalPaid.toLocaleString('en', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
              <AlertCircle size={14} color="var(--warning)" />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Outstanding</p>
            </div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700, color: totalOwed > 0 ? 'var(--warning)' : 'var(--text-primary)' }}>
              A${totalOwed.toLocaleString('en', { minimumFractionDigits: 2 })}
            </p>
          </div>

          <div className="glass-card" style={{ padding: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.625rem' }}>
              <Calendar size={14} color="var(--primary-light)" />
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Next Due</p>
            </div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {nextFee
                ? new Date(nextFee.due_date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })
                : '—'}
            </p>
            {nextFee && <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.15rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{nextFee.description}</p>}
          </div>
        </div>

        <UniFeesList fees={allFees} isOwner={isOwner} familyId={familyId ?? ''} />
      </div>
    </PageTransition>
  )
}
