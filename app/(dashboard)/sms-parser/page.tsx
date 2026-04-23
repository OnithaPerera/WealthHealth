'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { useApp } from '@/components/providers/AppProvider'
import {
  Clipboard, CheckCircle2, XCircle, Loader2, Plus, ZapIcon,
  Building2, Tag, Calendar, Clock, CreditCard, Scale, Inbox
} from 'lucide-react'
import { CategoryIcon } from '@/lib/category-icons'
import PageTransition from '@/components/layout/PageTransition'
import type { HNBParsedSMS } from '@/lib/kiwi-parser/hnb-sms'

export default function SMSParserPage() {
  const [rawText, setRawText] = useState('')
  const [parsed, setParsed] = useState<HNBParsedSMS | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const { isOwner, user } = useApp()
  const supabase = createClient()

  async function handleParse() {
    if (!rawText.trim()) return
    setLoading(true); setParsed(null); setError(null); setSaved(false)

    const res = await fetch('/api/parse-sms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_text: rawText }),
    })
    const json = await res.json()
    setLoading(false)

    if (json.success) setParsed(json.data)
    else setError(json.message ?? 'Could not parse SMS — check the format')
  }

  async function handleSave() {
    if (!parsed || !user) return
    setSaved(false)
    const { data: member } = await supabase.from('family_members').select('family_id').eq('user_id', user.id).single()
    if (!member) return

    const { error: insertErr } = await supabase.from('transactions').insert({
      family_id: member.family_id,
      user_id: user.id,
      amount_lkr: parsed.amount_lkr,
      merchant: parsed.merchant,
      category: parsed.category,
      transaction_date: parsed.date,
      source: 'sms',
      bank_name: 'HNB',
      account_masked: parsed.account,
      balance_after_lkr: parsed.balance_after,
      transaction_type: parsed.type,
      raw_sms_text: rawText,
    })

    if (!insertErr) { setSaved(true); setRawText(''); setParsed(null) }
  }

  return (
    <PageTransition>
      <div style={{ maxWidth: '680px' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', fontWeight: 700 }}>
            HNB SMS Parser
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '0.2rem' }}>
            Paste your HNB bank alert and we'll extract transaction details automatically.
          </p>
        </div>

        {/* Format hints */}
        <div className="glass-card" style={{ padding: '1rem 1.25rem', marginBottom: '1.25rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Building2 size={13} /> Supported HNB formats
          </p>
          {[
            'HNB SMS ALERT:INTERNET, Account:0610***8070, Location:...',
            'HNB SMS ALERT: PURCHASE, Debit account:0610***8070, Location:...',
          ].map((fmt, i) => (
            <p key={i} style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'monospace', marginTop: '0.2rem' }}>• {fmt}</p>
          ))}
        </div>

        {/* Paste area */}
        <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
            <label style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <CreditCard size={14} /> Paste SMS text
            </label>
            <button
              onClick={async () => {
                try {
                  const text = await navigator.clipboard.readText()
                  setRawText(text)
                } catch {}
              }}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.375rem',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'var(--primary-light)', fontSize: '0.75rem',
              }}
            >
              <Clipboard size={12} /> From clipboard
            </button>
          </div>

          <textarea
            id="sms-input"
            value={rawText}
            onChange={e => setRawText(e.target.value)}
            placeholder="HNB SMS ALERT: PURCHASE, Debit account:0610***8070, Location:KEELLS SUPER - THURSTAN, LK, Amount(Approx.):200.00 LKR, Av.Bal:5376.59 LKR, Date:22.04.26, Time:14:05, Hot Line:0112462462"
            rows={5}
            className="input-dark"
            style={{ resize: 'vertical', fontFamily: 'monospace', fontSize: '0.78rem', lineHeight: 1.6 }}
          />

          <button
            id="parse-btn"
            onClick={handleParse}
            disabled={loading || !rawText.trim()}
            className="btn-primary"
            style={{ marginTop: '0.875rem', width: '100%', justifyContent: 'center' }}
          >
            {loading
              ? <><Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> Parsing...</>
              : <><ZapIcon size={15} /> Parse SMS</>
            }
          </button>
        </div>

        {/* Error */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '0.75rem',
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
                borderRadius: '12px', padding: '0.875rem 1rem', marginBottom: '1rem',
                color: '#f87171', fontSize: '0.85rem',
              }}
            >
              <XCircle size={17} style={{ flexShrink: 0 }} /> {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Parsed result */}
        <AnimatePresence>
          {parsed && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              className="glass-card-elevated"
              style={{ padding: '1.5rem' }}
            >
              {/* Result header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
                  <CheckCircle2 size={19} color="var(--success)" />
                  <h3 style={{ fontWeight: 600, color: 'var(--success)', fontSize: '0.9rem' }}>
                    Parsed Successfully
                  </h3>
                </div>
                {/* Category icon visual */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  background: 'rgba(255,255,255,0.05)', borderRadius: '10px', padding: '0.5rem 0.875rem',
                }}>
                  <CategoryIcon category={parsed.category} size={20} />
                  <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{parsed.category}</span>
                </div>
              </div>

              {/* Details grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem', marginBottom: '1.25rem' }}>
                {[
                  { label: 'Bank', value: 'HNB', Icon: Building2 },
                  { label: 'Type', value: parsed.type, Icon: Tag },
                  { label: 'Merchant', value: parsed.merchant, Icon: CreditCard },
                  { label: 'Amount', value: `Rs.${parsed.amount_lkr.toFixed(2)}`, Icon: Scale },
                  { label: 'Balance After', value: `Rs.${parsed.balance_after.toFixed(2)}`, Icon: Inbox },
                  { label: 'Date', value: parsed.date, Icon: Calendar },
                  { label: 'Time', value: parsed.time, Icon: Clock },
                  { label: 'Account', value: parsed.account, Icon: Building2 },
                ].map(({ label, value, Icon }) => (
                  <div key={label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '0.625rem 0.875rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginBottom: '0.2rem' }}>
                      <Icon size={11} color="var(--text-muted)" />
                      <p style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{label}</p>
                    </div>
                    <p style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', wordBreak: 'break-all' }}>{value}</p>
                  </div>
                ))}
              </div>

              {isOwner && (
                <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {saved ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontSize: '0.875rem', padding: '0.5rem 0' }}>
                      <CheckCircle2 size={16} /> Transaction saved!
                    </div>
                  ) : (
                    <button id="save-transaction-btn" onClick={handleSave} className="btn-primary">
                      <Plus size={15} /> Add to Transactions
                    </button>
                  )}
                  <button onClick={() => { setParsed(null); setRawText('') }} className="btn-ghost">
                    Clear
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
