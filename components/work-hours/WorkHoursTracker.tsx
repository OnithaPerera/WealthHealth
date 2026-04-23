'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { getFortnight, getRemainingHours, calcShiftHours } from '@/lib/kiwi-parser/work-hours'
import { Clock, Briefcase, Trash2, Plus, Calendar as CalendarIcon, CheckCircle2, ChevronLeft, ChevronRight, X } from 'lucide-react'

// Shift definition matching Supabase schema
interface Shift {
  id: string
  fortnight_id: string
  shift_date: string
  start_time: string
  end_time: string
  hours_worked: number
  employer?: string
  notes?: string
}

interface WebFortnight {
  id: string
  start_date: string
  end_date: string
  work_shifts: Shift[]
}

export default function WorkHoursTracker({ fortnights, familyId, isOwner }: { fortnights: WebFortnight[], familyId: string, isOwner: boolean }) {
  // Determine currently selected fortnight text period
  const [currentDate, setCurrentDate] = useState(new Date())
  const fnMeta = getFortnight(currentDate)
  
  // Find matching fortnight row from DB
  const fnData = fortnights.find(f => f.start_date === fnMeta.start)
  const shifts = fnData?.work_shifts ?? []
  
  // Calculate total hours
  const totalHours = shifts.reduce((s, sh) => s + (sh.hours_worked ?? 0), 0)
  const { remaining, percentage, status } = getRemainingHours(totalHours)

  // Modals
  const [showLogShift, setShowLogShift] = useState(false)
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], start_time: '09:00', end_time: '17:00', employer: '' })
  
  const supabase = createClient()

  function changeFortnight(offsetWeeks: number) {
    const nextDate = new Date(currentDate)
    nextDate.setDate(nextDate.getDate() + offsetWeeks * 14)
    setCurrentDate(nextDate)
  }

  async function handleLogShift(e: React.FormEvent) {
    e.preventDefault()
    
    // Calculate which fortnight this shift belongs to
    const targetDate = new Date(form.date)
    const targetMeta = getFortnight(targetDate)
    
    let fortnightRowId = fnData?.id
    
    // If logging into a different fortnight, see if it exists
    if (targetMeta.start !== fnMeta.start) {
      const existing = fortnights.find(f => f.start_date === targetMeta.start)
      if (existing) fortnightRowId = existing.id
      else {
        // Create new fortnight row
        const { data } = await supabase.from('work_fortnights').insert({
          family_id: familyId,
          start_date: targetMeta.start,
          end_date: targetMeta.end,
        }).select().single()
        if (data) fortnightRowId = data.id
      }
    } else if (!fortnightRowId) {
      // Create new fortnight row for current view
      const { data } = await supabase.from('work_fortnights').insert({
        family_id: familyId,
        start_date: targetMeta.start,
        end_date: targetMeta.end,
      }).select().single()
      if (data) fortnightRowId = data.id
    }
    
    if (fortnightRowId) {
      const { error } = await supabase.from('work_shifts').insert({
        fortnight_id: fortnightRowId,
        shift_date: form.date,
        start_time: form.start_time,
        end_time: form.end_time,
        employer: form.employer,
      })
      if (!error) {
        window.location.reload() // Quickest way to update Server Component state for now
      }
    }
  }

  async function deleteShift(shiftId: string) {
    await supabase.from('work_shifts').delete().eq('id', shiftId)
    window.location.reload()
  }

  return (
    <div>
      {/* Navigation & Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <button onClick={() => changeFortnight(-1)} className="btn-ghost" style={{ padding: '0.4rem', border: '1px solid var(--border)' }}>
          <ChevronLeft size={18} />
        </button>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 600, color: 'var(--text-primary)' }}>{fnMeta.label}</h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Fortnightly Cycle</p>
        </div>
        <button onClick={() => changeFortnight(1)} className="btn-ghost" style={{ padding: '0.4rem', border: '1px solid var(--border)' }}>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Hero Stats */}
      <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '1.5rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: '120%', height: '140%', background: `radial-gradient(circle at top, ${status === 'over' ? '#ef444420' : status === 'warning' ? '#f59e0b20' : '#22c55e20'} 0%, transparent 60%)`, pointerEvents: 'none' }} />
        
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '0.4rem', marginBottom: '1rem' }}>
          <span style={{ fontSize: '3rem', fontWeight: 700, lineHeight: 1, color: status === 'over' ? '#f87171' : status === 'warning' ? '#fbbf24' : 'var(--text-primary)' }}>
            {totalHours.toFixed(1)}
          </span>
          <span style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>/ 48h</span>
        </div>

        {/* Progress bar */}
        <div style={{ width: '100%', maxWidth: '300px', margin: '0 auto', background: 'var(--bg-elevated)', border: '1px solid var(--border)', height: '12px', borderRadius: '99px', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ height: '100%', background: status === 'over' ? '#ef4444' : status === 'warning' ? '#f59e0b' : '#22c55e', borderRadius: '99px' }}
          />
        </div>

        <p style={{ marginTop: '0.75rem', fontSize: '0.8rem', fontWeight: 500, color: status === 'over' ? '#ef4444' : 'var(--text-secondary)' }}>
          {status === 'over' ? `Over limit by ${(totalHours - 48).toFixed(1)}h` : `${remaining.toFixed(1)}h remaining`}
        </p>
      </div>

      {isOwner && (
        <button onClick={() => setShowLogShift(true)} className="btn-primary" style={{ width: '100%', marginBottom: '1.5rem', justifyContent: 'center' }}>
          <Plus size={15} /> Log New Shift
        </button>
      )}

      {/* Shifts List */}
      <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.875rem' }}>Logged Shifts</h3>
      {shifts.length === 0 ? (
        <div className="glass-card" style={{ padding: '2rem', textAlign: 'center' }}>
          <CalendarIcon size={32} color="var(--text-muted)" style={{ margin: '0 auto 0.75rem' }} />
          <p style={{ color: 'var(--text-secondary)' }}>No shifts logged for this period.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
          {shifts.sort((a, b) => new Date(b.shift_date).getTime() - new Date(a.shift_date).getTime()).map(shift => (
            <div key={shift.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', padding: '1rem', gap: '1rem' }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.2rem', color: 'var(--text-primary)' }}>
                  {new Date(shift.shift_date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Clock size={11} /> {shift.start_time.slice(0, 5)} - {shift.end_time.slice(0, 5)}</span>
                  {shift.employer && <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}><Briefcase size={11} /> {shift.employer}</span>}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontWeight: 700, fontSize: '1.1rem', color: '#22c55e' }}>{shift.hours_worked.toFixed(1)}h</p>
                {isOwner && (
                  <button onClick={() => deleteShift(shift.id)} style={{ background: 'none', border: 'none', color: '#f87171', cursor: 'pointer', padding: '0.2rem', marginTop: '0.2rem' }}>
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Log Shift Modal */}
      <AnimatePresence>
        {showLogShift && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(8px)', padding: '1rem' }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: 10 }}
              className="glass-card-elevated"
              style={{ width: '100%', maxWidth: '380px', padding: '1.5rem', position: 'relative' }}
            >
              <button onClick={() => setShowLogShift(false)} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
              
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600, marginBottom: '1.25rem', color: 'white' }}>
                Log Shift
              </h3>
              
              <form onSubmit={handleLogShift} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Date</label>
                  <input className="input-dark" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Start Time</label>
                    <input className="input-dark" type="time" value={form.start_time} onChange={e => setForm({ ...form, start_time: e.target.value })} required />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>End Time</label>
                    <input className="input-dark" type="time" value={form.end_time} onChange={e => setForm({ ...form, end_time: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}>Employer (optional)</label>
                  <input className="input-dark" value={form.employer} onChange={e => setForm({ ...form, employer: e.target.value })} placeholder="e.g. Woolworths" />
                </div>
                
                <div style={{ marginTop: '0.5rem', background: 'var(--bg-elevated)', border: '1px solid var(--border)', padding: '0.75rem', borderRadius: '8px', textAlign: 'center' }}>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Shift duration</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-primary)' }}>{calcShiftHours(form.start_time, form.end_time).toFixed(1)} hrs</p>
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }}>
                  <CheckCircle2 size={15} /> Save Shift
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
