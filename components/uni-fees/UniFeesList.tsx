'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import {
  Plus, Upload, CheckCircle2, Clock, AlertTriangle, ChevronDown,
  FileText, Trash2, PauseCircle, GraduationCap, Edit2, X
} from 'lucide-react'

interface UniFee {
  id: string
  institution: string
  description: string
  amount_aud: number
  due_date: string
  paid_date?: string
  status: 'unpaid' | 'paid' | 'overdue' | 'deferred'
  receipt_url?: string
  notes?: string
}

interface UniFeesListProps {
  fees: UniFee[]
  isOwner: boolean
  familyId: string
}

const STATUS_CONFIG = {
  paid:     { label: 'Paid',     Icon: CheckCircle2,  className: 'badge-paid'     },
  unpaid:   { label: 'Unpaid',   Icon: Clock,         className: 'badge-unpaid'   },
  overdue:  { label: 'Overdue',  Icon: AlertTriangle, className: 'badge-overdue'  },
  deferred: { label: 'Deferred', Icon: PauseCircle,   className: 'badge-deferred' },
}

export default function UniFeesList({ fees: initialFees, isOwner, familyId }: UniFeesListProps) {
  const [fees, setFees] = useState<UniFee[]>(initialFees)
  const [showForm, setShowForm] = useState(false)
  const [editingFee, setEditingFee] = useState<UniFee | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState({
    institution: '',
    description: '',
    amount_aud: '',
    due_date: '',
    notes: '',
  })
  const [uploading, setUploading] = useState<string | null>(null)
  const supabase = createClient()

  function openAdd() {
    setForm({ institution: '', description: '', amount_aud: '', due_date: '', notes: '' })
    setEditingFee(null)
    setShowForm(true)
  }

  function openEdit(fee: UniFee) {
    setForm({
      institution: fee.institution,
      description: fee.description,
      amount_aud: fee.amount_aud.toString(),
      due_date: fee.due_date,
      notes: fee.notes || '',
    })
    setEditingFee(fee)
    setShowForm(true)
  }

  function closeModal() {
    setShowForm(false)
    setEditingFee(null)
  }

  async function handleSaveFee(e: React.FormEvent) {
    e.preventDefault()
    
    if (editingFee) {
      const { error } = await supabase.from('uni_fees').update({
        institution: form.institution,
        description: form.description,
        amount_aud: parseFloat(form.amount_aud),
        due_date: form.due_date,
        notes: form.notes,
      }).eq('id', editingFee.id)

      if (!error) {
        setFees(prev => prev.map(f => f.id === editingFee.id ? {
          ...f, institution: form.institution, description: form.description,
          amount_aud: parseFloat(form.amount_aud), due_date: form.due_date, notes: form.notes
        } : f).sort((a, b) => a.due_date.localeCompare(b.due_date)))
        closeModal()
      }
    } else {
      const { data, error } = await supabase.from('uni_fees').insert({
        family_id: familyId,
        institution: form.institution,
        description: form.description,
        amount_aud: parseFloat(form.amount_aud),
        due_date: form.due_date,
        notes: form.notes,
        status: 'unpaid',
      }).select().single()

      if (!error && data) {
        setFees(prev => [...prev, data as UniFee].sort((a, b) => a.due_date.localeCompare(b.due_date)))
        closeModal()
      }
    }
  }

  async function markAsPaid(fee: UniFee) {
    const today = new Date().toISOString().split('T')[0]
    const { error } = await supabase.from('uni_fees').update({ status: 'paid', paid_date: today }).eq('id', fee.id)
    if (!error) setFees(prev => prev.map(f => f.id === fee.id ? { ...f, status: 'paid', paid_date: today } : f))
  }

  async function uploadReceipt(fee: UniFee, file: File) {
    setUploading(fee.id)
    const path = `uni-fees/${fee.id}/${file.name}`
    const { error: upErr } = await supabase.storage.from('receipts').upload(path, file, { upsert: true })
    if (!upErr) {
      const { data: { publicUrl } } = supabase.storage.from('receipts').getPublicUrl(path)
      await supabase.from('uni_fees').update({ receipt_path: path, receipt_url: publicUrl }).eq('id', fee.id)
      setFees(prev => prev.map(f => f.id === fee.id ? { ...f, receipt_url: publicUrl } : f))
    }
    setUploading(null)
  }

  async function deleteFee(id: string) {
    const { error } = await supabase.from('uni_fees').delete().eq('id', id)
    if (!error) setFees(prev => prev.filter(f => f.id !== id))
  }

  return (
    <div>
      {isOwner && (
        <button
          onClick={openAdd}
          className="btn-primary"
          style={{ marginBottom: '1.25rem' }}
        >
          <Plus size={15} /> Add Fee Installment
        </button>
      )}

      {/* Add / Edit Form Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{
              position: 'fixed', inset: 0, zIndex: 100,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', padding: '1rem'
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
              className="glass-card-elevated"
              style={{ width: '100%', maxWidth: '450px', padding: '1.5rem', position: 'relative', overflowY: 'auto', maxHeight: '90vh' }}
            >
              <button onClick={closeModal} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
              
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.25rem', color: 'white' }}>
                {editingFee ? 'Edit Fee Installment' : 'New Fee Installment'}
              </h3>
              
              <form onSubmit={handleSaveFee} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.875rem' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Institution</label>
                  <input className="input-dark" value={form.institution} onChange={e => setForm(p => ({ ...p, institution: e.target.value }))} placeholder="e.g. UNSW, UTS, University of Sydney" required />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Description</label>
                  <input className="input-dark" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} placeholder="e.g. Semester 1 2026 Tuition" required />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Amount (AUD)</label>
                  <input className="input-dark" type="number" step="0.01" value={form.amount_aud} onChange={e => setForm(p => ({ ...p, amount_aud: e.target.value }))} placeholder="4500.00" required />
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Due Date</label>
                  <input className="input-dark" type="date" value={form.due_date} onChange={e => setForm(p => ({ ...p, due_date: e.target.value }))} required />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>Notes (optional)</label>
                  <input className="input-dark" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} placeholder="e.g. HECS-HELP, scholarship applied" />
                </div>
                <div style={{ gridColumn: '1 / -1', marginTop: '0.5rem' }}>
                  <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                    <CheckCircle2 size={14} /> {editingFee ? 'Save Changes' : 'Save Fee'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fee list */}
      {fees.length === 0 ? (
        <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <GraduationCap size={48} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <p style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>No fees added yet</p>
          {isOwner && <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Click "Add Fee Installment" above to start tracking</p>}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {fees.map((fee, i) => {
            const cfg = STATUS_CONFIG[fee.status]
            const StatusIcon = cfg.Icon
            const isExp = expanded === fee.id
            return (
              <motion.div
                key={fee.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card"
                style={{ overflow: 'hidden' }}
              >
                <div
                  onClick={() => setExpanded(isExp ? null : fee.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.875rem', padding: '1rem 1.25rem', cursor: 'pointer', background: isExp ? 'rgba(255,255,255,0.02)' : 'transparent' }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem', flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                        {fee.description}
                      </span>
                      {/* Status badge with Lucide icon */}
                      <span
                        className={cfg.className}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.3rem',
                          fontSize: '0.65rem', padding: '2px 8px', borderRadius: '99px',
                          fontWeight: 600,
                        }}
                      >
                        <StatusIcon size={10} strokeWidth={2.5} />
                        {cfg.label}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      {fee.institution} · Due {new Date(fee.due_date).toLocaleDateString('en', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <p style={{ fontWeight: 700, fontSize: '1rem', color: fee.status === 'paid' ? 'var(--success)' : 'var(--text-primary)' }}>
                      A${fee.amount_aud.toFixed(2)}
                    </p>
                    <ChevronDown size={15} color="var(--text-muted)" style={{ transform: isExp ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                  </div>
                </div>

                <AnimatePresence>
                  {isExp && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} style={{ overflow: 'hidden' }}>
                      <div style={{ padding: '0 1.25rem 1.25rem', borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                        {fee.notes && (
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <FileText size={13} /> {fee.notes}
                          </p>
                        )}
                        {fee.paid_date && (
                          <p style={{ fontSize: '0.8rem', color: 'var(--success)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                            <CheckCircle2 size={13} /> Paid on {new Date(fee.paid_date).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' })}
                          </p>
                        )}
                        {isOwner && (
                          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                            {fee.status !== 'paid' && (
                              <button id={`mark-paid-${fee.id}`} onClick={() => markAsPaid(fee)} className="btn-primary" style={{ fontSize: '0.78rem', padding: '0.45rem 0.875rem' }}>
                                <CheckCircle2 size={13} /> Mark Paid
                              </button>
                            )}
                            <button onClick={() => openEdit(fee)} className="btn-ghost" style={{ fontSize: '0.78rem', padding: '0.45rem 0.875rem' }}>
                              <Edit2 size={13} /> Edit
                            </button>
                            <label htmlFor={`receipt-${fee.id}`} className="btn-ghost" style={{ fontSize: '0.78rem', padding: '0.45rem 0.875rem', cursor: 'pointer' }}>
                              <Upload size={13} />
                              {uploading === fee.id ? '...' : fee.receipt_url ? 'Replace Receipt' : 'Upload Receipt'}
                            </label>
                            <input id={`receipt-${fee.id}`} type="file" accept=".pdf,image/*" style={{ display: 'none' }} onChange={e => { if (e.target.files?.[0]) uploadReceipt(fee, e.target.files[0]) }} />
                            {fee.receipt_url && (
                              <a href={fee.receipt_url} target="_blank" rel="noopener noreferrer" className="btn-ghost" style={{ fontSize: '0.78rem', padding: '0.45rem 0.875rem', textDecoration: 'none' }}>
                                <FileText size={13} /> View Receipt
                              </a>
                            )}
                            <button onClick={() => deleteFee(fee.id)} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', borderRadius: 'var(--radius-md)', padding: '0.45rem 0.875rem', fontSize: '0.78rem', cursor: 'pointer', marginLeft: 'auto' }}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}
