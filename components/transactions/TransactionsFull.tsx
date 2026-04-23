'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useApp } from '@/components/providers/AppProvider'
import { Search, Trash2, ChevronDown, Building2, Scale, Inbox, Tag, Edit2, Plus, X } from 'lucide-react'
import { CategoryIcon, CATEGORY_COLORS, CategoryKey } from '@/lib/category-icons'

interface Transaction {
  id: string
  merchant: string
  category: string
  amount_lkr: number
  balance_after_lkr?: number
  transaction_date: string
  transaction_type?: string
  bank_name?: string
  source?: string
}

const ALL_CATEGORIES = Object.keys(CATEGORY_COLORS) as CategoryKey[]

export default function TransactionsFull({ transactions: initialTxns, isOwner, familyId }: {
  transactions: Transaction[]
  isOwner: boolean
  familyId: string
}) {
  const [transactions, setTransactions] = useState(initialTxns)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('All')
  const [expanded, setExpanded] = useState<string | null>(null)
  
  // Modal states
  const [showAdd, setShowAdd] = useState(false)
  const [editingTxn, setEditingTxn] = useState<Transaction | null>(null)
  
  // Form state
  const [form, setForm] = useState({ merchant: '', amount_lkr: '', category: 'Other', transaction_date: '' })

  const { formatMoney, user } = useApp()
  const supabase = createClient()

  // Derived arrays
  const uniqueCats = Array.from(new Set(transactions.map(t => t.category)))
  const filterCategories = ['All', ...uniqueCats]
  
  const filtered = transactions
    .filter(t => filterCat === 'All' || t.category === filterCat)
    .filter(t => !search || t.merchant.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.transaction_date).getTime() - new Date(a.transaction_date).getTime())

  async function deleteTxn(id: string) {
    await supabase.from('transactions').delete().eq('id', id)
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  function openEdit(txn: Transaction) {
    setForm({
      merchant: txn.merchant,
      amount_lkr: txn.amount_lkr.toString(),
      category: txn.category,
      transaction_date: txn.transaction_date,
    })
    setEditingTxn(txn)
  }

  function openAdd() {
    setForm({ merchant: '', amount_lkr: '', category: 'Other', transaction_date: new Date().toISOString().split('T')[0] })
    setShowAdd(true)
  }

  function closeModal() {
    setShowAdd(false)
    setEditingTxn(null)
  }

  async function handleSaveForm(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return

    const amount = parseFloat(form.amount_lkr)
    if (isNaN(amount)) return

    if (editingTxn) {
      // Update
      const { error } = await supabase.from('transactions').update({
        merchant: form.merchant,
        amount_lkr: amount,
        category: form.category,
        transaction_date: form.transaction_date,
      }).eq('id', editingTxn.id)

      if (!error) {
        setTransactions(prev => prev.map(t => t.id === editingTxn.id ? {
          ...t, merchant: form.merchant, amount_lkr: amount, category: form.category, transaction_date: form.transaction_date
        } : t))
        closeModal()
      }
    } else {
      // Insert
      const { data, error } = await supabase.from('transactions').insert({
        family_id: familyId,
        user_id: user.id,
        merchant: form.merchant,
        amount_lkr: amount,
        category: form.category,
        transaction_date: form.transaction_date,
        source: 'manual',
        bank_name: 'Cash/Manual',
      }).select().single()

      if (!error && data) {
        setTransactions(prev => [data as Transaction, ...prev])
        closeModal()
      }
    }
  }

  return (
    <div>
      {/* Top action bar */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
          <input
            className="input-dark"
            style={{ paddingLeft: '2.25rem' }}
            placeholder="Search merchant or category..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        {isOwner && (
          <button onClick={openAdd} className="btn-primary" style={{ flexShrink: 0, padding: '0.625rem 1rem' }}>
            <Plus size={16} /> <span className="hidden sm:inline">Add</span>
          </button>
        )}
      </div>

      {/* Category filter pills */}
      <div style={{ display: 'flex', gap: '0.375rem', overflowX: 'auto', paddingBottom: '0.5rem', marginBottom: '0.75rem' }}>
        {filterCategories.map(cat => {
          const color = CATEGORY_COLORS[cat as keyof typeof CATEGORY_COLORS]
          const isActive = filterCat === cat
          return (
            <button
              key={cat}
              onClick={() => setFilterCat(cat)}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.35rem',
                padding: '0.3rem 0.7rem',
                borderRadius: '99px', border: '1px solid',
                borderColor: isActive ? (color ?? 'var(--primary)') : 'var(--border)',
                background: isActive ? `${(color ?? 'var(--primary)')}18` : 'transparent',
                color: isActive ? (color ?? 'var(--primary-light)') : 'var(--text-muted)',
                fontSize: '0.72rem', cursor: 'pointer',
                fontWeight: isActive ? 600 : 400,
                whiteSpace: 'nowrap', flexShrink: 0,
                transition: 'all 0.15s',
              }}
            >
              {cat !== 'All' && <CategoryIcon category={cat} size={11} color={color} />}
              {cat}
            </button>
          )
        })}
      </div>

      {/* Summary bar */}
      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '0.5rem 0', marginBottom: '0.75rem',
        borderBottom: '1px solid var(--border)',
        fontSize: '0.78rem', color: 'var(--text-muted)',
      }}>
        <span>{filtered.length} transaction{filtered.length !== 1 ? 's' : ''}</span>
        <span style={{ color: '#f87171', fontWeight: 600 }}>
          Total: {formatMoney(filtered.reduce((s, t) => s + t.amount_lkr, 0))}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card" style={{ padding: '2.5rem', textAlign: 'center' }}>
          <Search size={36} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No transactions found</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
          {filtered.map((txn, i) => {
            const color = CATEGORY_COLORS[txn.category as keyof typeof CATEGORY_COLORS] ?? '#64748b'
            const isExp = expanded === txn.id
            return (
              <motion.div
                key={txn.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.02, 0.25) }}
                className="glass-card"
                style={{ overflow: 'hidden' }}
              >
                <div
                  onClick={() => setExpanded(isExp ? null : txn.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', cursor: 'pointer', background: isExp ? 'rgba(255,255,255,0.02)' : 'transparent' }}
                >
                  <div style={{
                    width: '40px', height: '40px',
                    background: `${color}18`, borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    <CategoryIcon category={txn.category} size={18} color={color} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 500, fontSize: '0.875rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {txn.merchant}
                    </p>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.1rem' }}>
                      <span style={{ fontSize: '0.62rem', background: `${color}18`, color, border: `1px solid ${color}35`, padding: '1px 6px', borderRadius: '99px', fontWeight: 600 }}>
                        {txn.category}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{txn.transaction_date}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', flexShrink: 0 }}>
                    <span style={{ fontWeight: 600, color: '#f87171', fontSize: '0.875rem' }}>-{formatMoney(txn.amount_lkr)}</span>
                    <ChevronDown size={13} color="var(--text-muted)" style={{ transform: isExp ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                  </div>
                </div>
                <AnimatePresence>
                  {isExp && (
                    <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} style={{ overflow: 'hidden' }}>
                      <div style={{
                        padding: '0 1rem 0.875rem',
                        borderTop: '1px solid var(--border)', paddingTop: '0.75rem',
                        display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.25rem',
                        fontSize: '0.75rem', color: 'var(--text-secondary)',
                        justifyContent: 'space-between', alignItems: 'center',
                      }}>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem 1.25rem' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                            <Building2 size={12} /> {txn.bank_name ?? 'Cash/Manual'}
                          </span>
                          {txn.transaction_type && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <Tag size={12} /> {txn.transaction_type}
                            </span>
                          )}
                          {txn.balance_after_lkr && (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <Scale size={12} /> Rs.{txn.balance_after_lkr.toFixed(2)}
                            </span>
                          )}
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', textTransform: 'capitalize' }}>
                            <Inbox size={12} /> {txn.source ?? 'manual'}
                          </span>
                        </div>
                        {isOwner && (
                          <div style={{ display: 'flex', gap: '0.5rem' }}>
                            <button
                              onClick={(e) => { e.stopPropagation(); openEdit(txn) }}
                              style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: '8px', padding: '0.3rem 0.65rem', fontSize: '0.72rem', cursor: 'pointer' }}
                            >
                              <Edit2 size={11} /> Edit
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); deleteTxn(txn.id) }}
                              style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)', color: '#f87171', borderRadius: '8px', padding: '0.3rem 0.65rem', fontSize: '0.72rem', cursor: 'pointer' }}
                            >
                              <Trash2 size={11} /> Delete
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

      {/* Add / Edit Modal */}
      <AnimatePresence>
        {(showAdd || editingTxn) && (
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
              style={{ width: '100%', maxWidth: '400px', padding: '1.5rem', position: 'relative' }}
            >
              <button onClick={closeModal} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
              
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.25rem', color: 'white' }}>
                {editingTxn ? 'Edit Transaction' : 'New Transaction'}
              </h3>

              <form onSubmit={handleSaveForm} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Merchant Name</label>
                  <input className="input-dark" value={form.merchant} onChange={e => setForm(p => ({ ...p, merchant: e.target.value }))} placeholder="e.g. Uber Eats" required />
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Amount (LKR)</label>
                    <input className="input-dark" type="number" step="0.01" value={form.amount_lkr} onChange={e => setForm(p => ({ ...p, amount_lkr: e.target.value }))} placeholder="1500.00" required />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Date</label>
                    <input className="input-dark" type="date" value={form.transaction_date} onChange={e => setForm(p => ({ ...p, transaction_date: e.target.value }))} required />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Category</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {ALL_CATEGORIES.map(cat => {
                       const isSel = form.category === cat
                       const color = CATEGORY_COLORS[cat]
                       return (
                         <button
                           key={cat} type="button" onClick={() => setForm(p => ({ ...p, category: cat }))}
                           style={{
                             padding: '0.35rem 0.6rem', fontSize: '0.72rem', borderRadius: '8px', cursor: 'pointer',
                             border: `1px solid ${isSel ? color : 'var(--border)'}`,
                             background: isSel ? `${color}18` : 'transparent',
                             color: isSel ? color : 'var(--text-secondary)',
                             display: 'flex', alignItems: 'center', gap: '0.3rem'
                           }}
                         >
                           <CategoryIcon category={cat} size={11} color={isSel ? color : undefined} />
                           {cat}
                         </button>
                       )
                    })}
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', justifyContent: 'center' }}>
                  {editingTxn ? 'Save Changes' : 'Add Transaction'}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
