import { useState } from 'react'
import { GOLD, GOLD_DIM, BORDER, SURFACE, BG, TEXT_DIM, RED, GREEN, CAT_COLORS, CATEGORIES, fmt, fmtDate, todayStr, store } from './utils.js'
import { Card, SectionLabel, Btn, Input, Select, Modal } from './components.jsx'

// ── Tasks Tab ──────────────────────────────────────────────────────────────────
export function TasksTab({ tasks, setTasks }) {
  const [newText, setNewText] = useState('')
  const [newDue, setNewDue] = useState('')
  const [newPri, setNewPri] = useState('normal')
  const [filter, setFilter] = useState('active')

  function addTask() {
    if (!newText.trim()) return
    const t = { id: Date.now(), text: newText.trim(), done: false, priority: newPri, dueDate: newDue, createdAt: todayStr() }
    const updated = [t, ...tasks]
    setTasks(updated); store.set('aria-tasks', updated)
    setNewText(''); setNewDue(''); setNewPri('normal')
  }

  function toggle(id) {
    const updated = tasks.map(t => t.id === id ? { ...t, done: !t.done } : t)
    setTasks(updated); store.set('aria-tasks', updated)
  }

  function del(id) {
    const updated = tasks.filter(t => t.id !== id)
    setTasks(updated); store.set('aria-tasks', updated)
  }

  const priColor = { high: RED, normal: GOLD, low: '#555' }
  const priLabel = { high: '!!!', normal: '!', low: '·' }

  const filtered = tasks.filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done)
    .sort((a, b) => { const po = { high: 0, normal: 1, low: 2 }; return (po[a.priority] || 1) - (po[b.priority] || 1) })

  const active = tasks.filter(t => !t.done).length

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 24, color: GOLD }}>Tasks</div>
          <div style={{ fontSize: 10, color: TEXT_DIM, fontFamily: "'DM Mono',monospace" }}>{active} active</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          {['active', 'done', 'all'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: '5px 11px', fontSize: 11, borderRadius: 6, border: `1px solid ${f === filter ? GOLD : BORDER}`, background: f === filter ? GOLD_DIM : 'none', color: f === filter ? GOLD : '#555', cursor: 'pointer', fontFamily: "'DM Mono',monospace" }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Add task */}
      <Card style={{ marginBottom: 14 }}>
        <SectionLabel>New Task</SectionLabel>
        <input value={newText} onChange={e => setNewText(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addTask()}
          placeholder="What needs to be done?"
          style={{ width: '100%', padding: '10px 13px', background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER}`, borderRadius: 8, color: '#ddd', fontSize: 14, fontFamily: 'inherit', outline: 'none', marginBottom: 10, boxSizing: 'border-box' }} />
        <div style={{ display: 'flex', gap: 8 }}>
          <input type="date" value={newDue} onChange={e => setNewDue(e.target.value)}
            style={{ flex: 1, padding: '8px 11px', background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER}`, borderRadius: 8, color: newDue ? '#ddd' : '#3a3020', fontSize: 13, outline: 'none' }} />
          <select value={newPri} onChange={e => setNewPri(e.target.value)}
            style={{ padding: '8px 11px', background: '#0d0d1c', border: `1px solid ${BORDER}`, borderRadius: 8, color: '#ddd', fontSize: 13, outline: 'none' }}>
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="low">Low</option>
          </select>
          <Btn variant='primary' onClick={addTask}>Add</Btn>
        </div>
      </Card>

      {/* Task list */}
      <Card>
        {filtered.length === 0
          ? <div style={{ color: '#3a3020', fontSize: 13, textAlign: 'center', padding: '24px 0' }}>No {filter} tasks</div>
          : filtered.map(t => (
            <div key={t.id} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <button onClick={() => toggle(t.id)}
                style={{ width: 20, height: 20, borderRadius: 5, border: `1.5px solid ${t.done ? GREEN : BORDER}`, background: t.done ? 'rgba(109,191,138,0.2)' : 'none', cursor: 'pointer', flexShrink: 0, marginTop: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, color: GREEN }}>
                {t.done ? '✓' : ''}
              </button>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13.5, color: t.done ? '#444' : '#ccc', textDecoration: t.done ? 'line-through' : 'none' }}>{t.text}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 3, alignItems: 'center' }}>
                  <span style={{ fontSize: 10, color: priColor[t.priority], fontFamily: "'DM Mono',monospace" }}>{priLabel[t.priority]} {t.priority}</span>
                  {t.dueDate && <span style={{ fontSize: 10, color: '#484030', fontFamily: "'DM Mono',monospace" }}>due {fmtDate(t.dueDate)}</span>}
                </div>
              </div>
              <button onClick={() => del(t.id)} style={{ background: 'none', border: 'none', color: '#2a2010', cursor: 'pointer', fontSize: 15, padding: 2 }}
                onMouseEnter={e => e.target.style.color = RED} onMouseLeave={e => e.target.style.color = '#2a2010'}>×</button>
            </div>
          ))
        }
      </Card>
    </div>
  )
}

// ── Ledger Tab ─────────────────────────────────────────────────────────────────
export function LedgerTab({ transactions, onDelete, filterMonth, setFilterMonth, availMonths, onAddTx }) {
  const monthTxs = transactions.filter(t => t.date?.startsWith(filterMonth))
  const total = monthTxs.reduce((s, t) => s + (t.amount || 0), 0)
  const [catFilter, setCatFilter] = useState('All')

  const shown = catFilter === 'All' ? monthTxs : monthTxs.filter(t => t.category === catFilter)

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 24, color: GOLD }}>Ledger</div>
          <div style={{ fontSize: 10, color: TEXT_DIM, fontFamily: "'DM Mono',monospace" }}>{monthTxs.length} entries · {fmt(total)}</div>
        </div>
        <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
          style={{ padding: '6px 10px', background: '#0d0d1c', border: `1px solid ${BORDER}`, borderRadius: 6, color: '#aaa', fontSize: 11, fontFamily: "'DM Mono',monospace", outline: 'none' }}>
          {availMonths.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      {/* Category filter chips */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
        {['All', ...CATEGORIES.filter(c => monthTxs.some(t => t.category === c))].map(c => (
          <button key={c} onClick={() => setCatFilter(c)}
            style={{ padding: '4px 10px', fontSize: 11, borderRadius: 12, border: `1px solid ${c === catFilter ? (CAT_COLORS[c] || GOLD) : BORDER}`, background: c === catFilter ? `${(CAT_COLORS[c] || GOLD)}1a` : 'none', color: c === catFilter ? (CAT_COLORS[c] || GOLD) : '#555', cursor: 'pointer' }}>
            {c}
          </button>
        ))}
      </div>

      <Card style={{ padding: 0, overflow: 'hidden' }}>
        {shown.length === 0
          ? <div style={{ color: '#3a3020', fontSize: 13, textAlign: 'center', padding: '32px 0' }}>No transactions</div>
          : shown.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(tx => (
            <div key={tx.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '11px 16px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <div style={{ display: 'flex', gap: 10, flex: 1, minWidth: 0 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: CAT_COLORS[tx.category] || '#666', flexShrink: 0, marginTop: 5 }} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, color: '#bbb', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{tx.description}</div>
                  <div style={{ fontSize: 10, color: '#484030', fontFamily: "'DM Mono',monospace" }}>{fmtDate(tx.date)} · {tx.category}</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
                <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 13, color: '#ccc' }}>{fmt(tx.amount)}</span>
                <button onClick={() => onDelete(tx.id)} style={{ background: 'none', border: 'none', color: '#2a2010', cursor: 'pointer', fontSize: 15 }}
                  onMouseEnter={e => e.target.style.color = RED} onMouseLeave={e => e.target.style.color = '#2a2010'}>×</button>
              </div>
            </div>
          ))
        }
        <div style={{ padding: '10px 16px', borderTop: `1px solid ${BORDER}`, display: 'flex', justifyContent: 'flex-end', gap: 14, fontSize: 13 }}>
          <span style={{ color: TEXT_DIM, fontFamily: "'DM Mono',monospace" }}>{shown.length} shown</span>
          <span style={{ fontFamily: "'DM Mono',monospace", color: GOLD }}>{fmt(shown.reduce((s, t) => s + t.amount, 0))}</span>
        </div>
      </Card>
    </div>
  )
}

// ── Settings Tab ───────────────────────────────────────────────────────────────
export function SettingsTab({ onClearAll }) {
  const [apiKey, setApiKey] = useState(() => localStorage.getItem('aria-apikey') || '')
  const [saved, setSaved] = useState(false)

  function saveKey() {
    localStorage.setItem('aria-apikey', apiKey)
    // Reload to pick up key
    setSaved(true); setTimeout(() => { setSaved(false); window.location.reload() }, 1200)
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', padding: '16px 14px', WebkitOverflowScrolling: 'touch' }}>
      <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: 24, color: GOLD, marginBottom: 6 }}>Settings</div>
      <div style={{ fontSize: 11, color: TEXT_DIM, fontFamily: "'DM Mono',monospace", marginBottom: 22 }}>Configure your ARIA installation</div>

      <Card style={{ marginBottom: 14 }}>
        <SectionLabel>Anthropic API Key</SectionLabel>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 12, lineHeight: 1.6 }}>
          Required to use ARIA. Get your key at <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: GOLD }}>console.anthropic.com</a>. Your key is stored locally on your device only.
        </div>
        <input type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-ant-..."
          style={{ width: '100%', padding: '10px 13px', background: 'rgba(255,255,255,0.04)', border: `1px solid ${BORDER}`, borderRadius: 8, color: '#ddd', fontSize: 14, fontFamily: "'DM Mono',monospace", outline: 'none', boxSizing: 'border-box', marginBottom: 10 }} />
        <Btn variant='primary' onClick={saveKey}>{saved ? '✓ Saved!' : 'Save & Reload'}</Btn>
      </Card>

      <Card style={{ marginBottom: 14 }}>
        <SectionLabel>Install as App</SectionLabel>
        <div style={{ fontSize: 13, color: '#999', lineHeight: 1.7 }}>
          <strong style={{ color: '#ccc' }}>iOS Safari:</strong> Tap the Share button → "Add to Home Screen"<br />
          <strong style={{ color: '#ccc' }}>Android Chrome:</strong> Tap the menu → "Add to Home Screen" or "Install App"<br />
          <strong style={{ color: '#ccc' }}>Desktop:</strong> Look for the install icon in your browser's address bar.
        </div>
      </Card>

      <Card style={{ marginBottom: 14 }}>
        <SectionLabel>About ARIA</SectionLabel>
        <div style={{ fontSize: 13, color: '#666', lineHeight: 1.7 }}>
          ARIA v2.0 · Personal Agent<br />
          Powered by Claude (Anthropic)<br />
          Data stored locally on your device<br />
          <span style={{ color: '#444' }}>ARIA provides educational guidance, not licensed financial or medical advice.</span>
        </div>
      </Card>

      <Card style={{ background: 'rgba(224,123,84,0.05)', borderColor: 'rgba(224,123,84,0.2)' }}>
        <SectionLabel>Danger Zone</SectionLabel>
        <div style={{ fontSize: 12, color: '#666', marginBottom: 12 }}>This will permanently delete all transactions, budgets, tasks, and chat history.</div>
        <Btn variant='danger' onClick={onClearAll}>Clear All Data</Btn>
      </Card>
    </div>
  )
}
