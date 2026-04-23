'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { Home, Calendar, Plus, CheckCircle2, DollarSign, Clock, X, Trash2 } from 'lucide-react'

interface RentCycle {
  id: string
  address: string
  weekly_rent_aud: number
  cycle_type: 'weekly' | 'fortnightly'
  next_due_date: string
  alert_days: number
}

interface RentPayment {
  id: string
  cycle_id: string
  paid_date: string
  amount_aud: number
  receipt_url?: string
  notes?: string
}

export default function RentTracker({ 
  cycles: initialCycles, 
  payments: initialPayments, 
  familyId, 
  isOwner 
}: { 
  cycles: RentCycle[], 
  payments: RentPayment[], 
  familyId: string, 
  isOwner: boolean 
}) {
  const [cycles, setCycles] = useState(initialCycles)
  const [payments, setPayments] = useState(initialPayments)
  
  // Modals
  const [showCycleForm, setShowCycleForm] = useState(false)
  const [showPayForm, setShowPayForm] = useState<string | null>(null) // cycle ID
  
  // Forms
  const [cycleForm, setCycleForm] = useState({ address: '', weekly_rent_aud: '', cycle_type: 'weekly' as const, next_due_date: new Date().toISOString().split('T')[0] })
  const [payForm, setPayForm] = useState({ date: new Date().toISOString().split('T')[0], amount: '' })

  const supabase = createClient()

  async function handleCreateCycle(e: React.FormEvent) {
    e.preventDefault()
    const { data, error } = await supabase.from('rent_cycles').insert({
      family_id: familyId,
      address: cycleForm.address,
      weekly_rent_aud: parseFloat(cycleForm.weekly_rent_aud),
      cycle_type: cycleForm.cycle_type,
      next_due_date: cycleForm.next_due_date,
      alert_days: 2
    }).select().single()

    if (!error && data) {
      setCycles([...cycles, data as RentCycle])
      setShowCycleForm(false)
    }
  }

  async function handleLogPayment(e: React.FormEvent) {
    e.preventDefault()
    if (!showPayForm) return

    const cycleId = showPayForm
    const cycle = cycles.find(c => c.id === cycleId)
    if (!cycle) return

    // 1. Insert Payment
    const { data: payData, error: payErr } = await supabase.from('rent_payments').insert({
      cycle_id: cycleId,
      paid_date: payForm.date,
      amount_aud: parseFloat(payForm.amount)
    }).select().single()

    if (payErr) return

    // 2. Advance next_due_date
    const currentDue = new Date(cycle.next_due_date)
    const daysToAdd = cycle.cycle_type === 'weekly' ? 7 : 14
    currentDue.setDate(currentDue.getDate() + daysToAdd)
    const nextDueStr = currentDue.toISOString().split('T')[0]

    const { error: updateErr } = await supabase.from('rent_cycles')
      .update({ next_due_date: nextDueStr })
      .eq('id', cycleId)

    if (!updateErr) {
      setPayments([payData as RentPayment, ...payments].sort((a,b) => new Date(b.paid_date).getTime() - new Date(a.paid_date).getTime()))
      setCycles(cycles.map(c => c.id === cycleId ? { ...c, next_due_date: nextDueStr } : c))
      setShowPayForm(null)
    }
  }

  async function deleteCycle(id: string) {
    await supabase.from('rent_cycles').delete().eq('id', id)
    setCycles(cycles.filter(c => c.id !== id))
  }

  return (
    <div>
      {/* Current Rent Cycles */}
      {cycles.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', marginBottom: '1.5rem' }}>
          <Home size={36} color="var(--text-muted)" style={{ margin: '0 auto 1rem' }} />
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>No rent cycles active.</p>
          {isOwner && (
            <button onClick={() => setShowCycleForm(true)} className="btn-primary" style={{ margin: '0 auto' }}>
              <Plus size={15} /> Set Up Rent Cycle
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginBottom: '2rem' }}>
          {cycles.map(cycle => {
            const today = new Date()
            today.setHours(0,0,0,0)
            const dueDate = new Date(cycle.next_due_date)
            const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24))
            
            const isDueSoon = diffDays <= cycle.alert_days && diffDays >= 0
            const isOverdue = diffDays < 0
            
            const amountDue = cycle.cycle_type === 'weekly' ? cycle.weekly_rent_aud : cycle.weekly_rent_aud * 2

            return (
              <div key={cycle.id} className="glass-card" style={{ padding: '1.25rem', position: 'relative', overflow: 'hidden' }}>
                {(isDueSoon || isOverdue) && (
                  <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: isOverdue ? '#ef4444' : '#f59e0b' }} />
                )}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.2rem' }}>
                      {cycle.address}
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Calendar size={13} /> {cycle.cycle_type === 'weekly' ? 'Weekly' : 'Fortnightly'} Cycle
                    </p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>A${amountDue.toFixed(2)}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>per cycle</p>
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem', padding: '1rem', background: 'var(--bg-elevated)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Next Payment Due</span>
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: isOverdue ? '#f87171' : isDueSoon ? '#fbbf24' : 'var(--text-primary)' }}>
                      {isOverdue ? `Overdue by ${-diffDays} days` : isDueSoon ? `Due in ${diffDays} days` : dueDate.toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {dueDate.toLocaleDateString('en', { weekday: 'long', month: 'short', day: 'numeric' })}
                  </p>
                </div>

                {isOwner && (
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                    <button onClick={() => {
                       setPayForm({ date: new Date().toISOString().split('T')[0], amount: amountDue.toString() })
                       setShowPayForm(cycle.id)
                    }} className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>
                      <CheckCircle2 size={15} /> Log Payment
                    </button>
                    <button onClick={() => deleteCycle(cycle.id)} className="btn-ghost" style={{ padding: '0.5rem', color: '#f87171' }}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            )
          })}
          
          {isOwner && cycles.length > 0 && (
            <button onClick={() => setShowCycleForm(true)} className="btn-ghost" style={{ justifyContent: 'center' }}>
              <Plus size={15} /> Add Another Cycle
            </button>
          )}
        </div>
      )}

      {/* Payment History */}
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.875rem' }}>Payment History</h3>
      {payments.length === 0 ? (
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <Clock size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No payments logged yet.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {payments.map(pay => (
            <div key={pay.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem' }}>
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                  {new Date(pay.paid_date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' })}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--success)' }}>Paid</p>
              </div>
              <p style={{ fontWeight: 600, color: 'var(--text-primary)' }}>A${pay.amount_aud.toFixed(2)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Create Cycle Modal */}
      <AnimatePresence>
        {showCycleForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', padding: '1rem' }}>
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} className="glass-card-elevated" style={{ width: '100%', maxWidth: '380px', padding: '1.5rem', position: 'relative' }}>
              <button onClick={() => setShowCycleForm(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.25rem', color: 'white' }}>Setup Rent Cycle</h3>
              <form onSubmit={handleCreateCycle} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Address / Property</label>
                  <input className="input-dark" value={cycleForm.address} onChange={e => setCycleForm({ ...cycleForm, address: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Weekly Rent (AUD)</label>
                    <input className="input-dark" type="number" step="0.01" value={cycleForm.weekly_rent_aud} onChange={e => setCycleForm({ ...cycleForm, weekly_rent_aud: e.target.value })} required />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Frequency</label>
                    <select className="input-dark" value={cycleForm.cycle_type} onChange={e => setCycleForm({ ...cycleForm, cycle_type: e.target.value as any })}>
                      <option value="weekly">Weekly</option>
                      <option value="fortnightly">Fortnightly</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>First Due Date</label>
                  <input className="input-dark" type="date" value={cycleForm.next_due_date} onChange={e => setCycleForm({ ...cycleForm, next_due_date: e.target.value })} required />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}><CheckCircle2 size={15} /> Save Cycle</button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Log Payment Modal */}
      <AnimatePresence>
        {showPayForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', padding: '1rem' }}>
            <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }} className="glass-card-elevated" style={{ width: '100%', maxWidth: '350px', padding: '1.5rem', position: 'relative' }}>
              <button onClick={() => setShowPayForm(null)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={20} /></button>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.25rem', color: 'white' }}>Log Payment</h3>
              <form onSubmit={handleLogPayment} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Payment Date</label>
                  <input className="input-dark" type="date" value={payForm.date} onChange={e => setPayForm({ ...payForm, date: e.target.value })} required />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Amount Paid (AUD)</label>
                  <input className="input-dark" type="number" step="0.01" value={payForm.amount} onChange={e => setPayForm({ ...payForm, amount: e.target.value })} required />
                </div>
                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                  <DollarSign size={15} /> Confirm Payment
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
