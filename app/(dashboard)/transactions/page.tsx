import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TransactionsFull from '@/components/transactions/TransactionsFull'
import PageTransition from '@/components/layout/PageTransition'
import { ArrowLeftRight } from 'lucide-react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Transactions — WealthHealth' }

export default async function TransactionsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: member } = await supabase.from('family_members').select('family_id, role').eq('user_id', user.id).single()
  const familyId = member?.family_id

  const { data: transactions } = familyId
    ? await supabase.from('transactions').select('*').eq('family_id', familyId).order('transaction_date', { ascending: false })
    : { data: [] }

  return (
    <PageTransition>
      <div>
        <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>Transactions</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <ArrowLeftRight size={13} />
              {(transactions ?? []).length} total records
            </p>
          </div>
        </div>
        <TransactionsFull
          transactions={(transactions ?? []) as any[]}
          isOwner={member?.role === 'owner'}
          familyId={familyId ?? ''}
        />
      </div>
    </PageTransition>
  )
}
