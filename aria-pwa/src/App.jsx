import { useState, useEffect, useRef } from 'react'
import { GOLD, GOLD_DIM, BORDER, BG, TEXT_DIM, RED, CAT_COLORS, CATEGORIES, thisMonth, todayStr, store } from './utils.js'
import { Toast, Modal, Btn } from './components.jsx'
import ChatTab from './ChatTab.jsx'
import { SpendingTab, BudgetTab } from './FinanceTabs.jsx'
import { TasksTab, LedgerTab, SettingsTab } from './OtherTabs.jsx'
import { AddTxModal, parseStatement } from './helpers.jsx'
import { SYSTEM_PROMPT } from './prompt.js'

const NAV = [
  { id:'chat',    label:'Chat',     icon:'💬' },
  { id:'spend',   label:'Spending', icon:'📊' },
  { id:'budget',  label:'Budget',   icon:'🎯' },
  { id:'tasks',   label:'Tasks',    icon:'✓'  },
  { id:'ledger',  label:'Ledger',   icon:'📋' },
  { id:'settings',label:'Settings', icon:'⚙'  },
]

export default function App() {
  const [tab, setTab]               = useState('chat')
  const [transactions, setTxs]      = useState([])
  const [budgets, setBudgets]       = useState({})
  const [tasks, setTasks]           = useState([])
  const [filterMonth, setFilter]    = useState(thisMonth())
  const [toast, setToast]           = useState('')
  const [showAddTx, setShowAddTx]   = useState(false)
  const [fileProc, setFileProc]     = useState(false)
  const [chatAction, setChatAction] = useState(null) // pending message to inject into chat
  const fileRef = useRef(null)

  // ── Bootstrap ──────────────────────────────────────────────────────────────
  useEffect(()=>{
    const apiKey = localStorage.getItem('aria-apikey')
    // Inject api key into env for utils
    if (apiKey) window.__ARIA_KEY = apiKey
    const txs  = store.get('aria-txs')
    const buds = store.get('aria-budgets')
    const tks  = store.get('aria-tasks')
    if (txs)  setTxs(txs)
    if (buds) setBudgets(buds)
    if (tks)  setTasks(tks)
  },[])

  // Patch callAria to use localStorage key
  useEffect(()=>{
    const key = localStorage.getItem('aria-apikey')
    if (key) window.__ARIA_OVERRIDE_KEY = key
  },[])

  const notify = (msg, dur=3000) => { setToast(msg); setTimeout(()=>setToast(''),dur) }

  const availMonths = [...new Set(transactions.map(t=>t.date?.slice(0,7)).filter(Boolean))].sort().reverse()
  if (!availMonths.includes(thisMonth())) availMonths.unshift(thisMonth())

  // ── Transactions ───────────────────────────────────────────────────────────
  function addTx(tx) {
    const updated = [tx, ...transactions]
    setTxs(updated); store.set('aria-txs', updated)
    notify('Transaction added')
  }

  function deleteTx(id) {
    const updated = transactions.filter(t=>t.id!==id)
    setTxs(updated); store.set('aria-txs', updated)
    notify('Deleted')
  }

  async function handleFile(e) {
    const file = e.target.files[0]; if (!file) return
    setFileProc(true); notify('Reading statement…',10000)
    try {
      const { newTxs, summary, count } = await parseStatement(file, transactions, SYSTEM_PROMPT)
      const updated = [...transactions, ...newTxs]
      setTxs(updated); store.set('aria-txs', updated)
      notify(`✓ Imported ${count} transactions`)
      setTab('spend')
      // Inject summary into chat
      const saved = store.get('aria-chat') || []
      const msg = { role:'assistant', content:`**Statement imported:** ${file.name}\n\n${summary}`, id:Date.now() }
      store.set('aria-chat', [...saved, msg].slice(-40))
    } catch(err) {
      notify(`Error: ${err.message}`)
    }
    setFileProc(false); e.target.value=''
  }

  // ── Tasks from AI ──────────────────────────────────────────────────────────
  function handleTasksUpdate(newTasks) {
    setTasks(newTasks); store.set('aria-tasks', newTasks)
    notify(`✓ Tasks updated`)
  }

  // ── Global clear ──────────────────────────────────────────────────────────
  function clearAll() {
    if (!confirm('Delete ALL data — transactions, budgets, tasks, chat history?')) return
    ;['aria-txs','aria-budgets','aria-tasks','aria-chat'].forEach(k=>store.del(k))
    setTxs([]); setBudgets({}); setTasks([])
    notify('All data cleared')
    setTab('chat')
  }

  // ── Nav active indicator ───────────────────────────────────────────────────
  const overBudget = CATEGORIES.filter(cat=>{
    const s=transactions.filter(t=>t.date?.startsWith(filterMonth)&&t.category===cat).reduce((a,t)=>a+t.amount,0)
    return budgets[cat] && s>budgets[cat]
  }).length
  const activeTasks = tasks.filter(t=>!t.done).length

  // ── Handle chat actions from other tabs ───────────────────────────────────
  function goChatWith(msg) { setTab('chat'); setChatAction(msg) }

  return (
    <div style={{ display:'flex',flexDirection:'column',height:'100dvh',background:BG,color:'#cdc5b5',fontFamily:"'Palatino Linotype','Book Antiqua',Palatino,serif",overflow:'hidden' }}>

      <Toast msg={toast}/>

      {/* Top bar */}
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',padding:'10px 14px',borderBottom:`1px solid ${BORDER}`,background:'rgba(8,8,16,0.97)',backdropFilter:'blur(20px)',flexShrink:0 }}>
        <div style={{ display:'flex',alignItems:'center',gap:10 }}>
          <div style={{ width:32,height:32,borderRadius:'50%',background:`linear-gradient(135deg,${GOLD},#7a5810)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:14,fontWeight:700,color:BG,boxShadow:`0 0 16px rgba(201,168,76,0.2)` }}>A</div>
          <div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:18,color:GOLD,letterSpacing:'0.12em',lineHeight:1 }}>ARIA</div>
            <div style={{ fontFamily:"'DM Mono',monospace",fontSize:8,color:'#3a3020',letterSpacing:'0.25em',textTransform:'uppercase' }}>Personal Agent</div>
          </div>
        </div>
        <div style={{ display:'flex',gap:7 }}>
          <button onClick={()=>fileRef.current?.click()} disabled={fileProc}
            style={{ padding:'7px 12px',fontSize:11,background:GOLD_DIM,border:`1px solid ${BORDER}`,borderRadius:7,color:GOLD,cursor:fileProc?'not-allowed':'pointer',fontFamily:"'DM Mono',monospace" }}>
            {fileProc?'…':'↑ Statement'}
          </button>
          <input ref={fileRef} type="file" accept=".csv,.txt,.pdf,.ofx,.qfx" onChange={handleFile} style={{display:'none'}}/>
          <button onClick={()=>setShowAddTx(true)}
            style={{ padding:'7px 12px',fontSize:11,background:`linear-gradient(135deg,${GOLD},#8a6820)`,border:'none',borderRadius:7,color:BG,cursor:'pointer',fontWeight:700,fontFamily:"'DM Mono',monospace" }}>
            + Add
          </button>
        </div>
      </div>

      {/* Content area */}
      <div style={{ flex:1,display:'flex',flexDirection:'column',overflow:'hidden',position:'relative' }}>
        {tab==='chat'    && <ChatTab transactions={transactions} budgets={budgets} tasks={tasks} onTasksUpdate={handleTasksUpdate} pendingMsg={chatAction} onClearPending={()=>setChatAction(null)}/>}
        {tab==='spend'   && <SpendingTab transactions={transactions} budgets={budgets} onDeleteTx={deleteTx} filterMonth={filterMonth} setFilterMonth={setFilter} availMonths={availMonths} onAnalyze={()=>goChatWith(`Analyze my spending for ${filterMonth} in detail and give specific recommendations.`)}/>}
        {tab==='budget'  && <BudgetTab transactions={transactions} budgets={budgets} setBudgets={setBudgets} filterMonth={filterMonth} setFilterMonth={setFilter} availMonths={availMonths} onAdvice={()=>goChatWith(`I'm over budget in several categories for ${filterMonth}. Give me a specific plan to get back on track.`)}/>}
        {tab==='tasks'   && <TasksTab tasks={tasks} setTasks={handleTasksUpdate}/>}
        {tab==='ledger'  && <LedgerTab transactions={transactions} onDelete={deleteTx} filterMonth={filterMonth} setFilterMonth={setFilter} availMonths={availMonths}/>}
        {tab==='settings'&& <SettingsTab onClearAll={clearAll}/>}
      </div>

      {/* Bottom nav */}
      <nav style={{ display:'flex',borderTop:`1px solid ${BORDER}`,background:'rgba(8,8,16,0.97)',backdropFilter:'blur(20px)',flexShrink:0,paddingBottom:'env(safe-area-inset-bottom,0px)' }}>
        {NAV.map(n=>{
          const active = tab===n.id
          const badge = n.id==='budget'&&overBudget>0 ? overBudget : n.id==='tasks'&&activeTasks>0 ? activeTasks : 0
          return (
            <button key={n.id} onClick={()=>setTab(n.id)}
              style={{ flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:2,padding:'8px 2px',background:'none',border:'none',cursor:'pointer',position:'relative',borderTop:`2px solid ${active?GOLD:'transparent'}`,transition:'border-color 0.2s' }}>
              <span style={{ fontSize:16,lineHeight:1 }}>{n.icon}</span>
              <span style={{ fontSize:9,fontFamily:"'DM Mono',monospace",color:active?GOLD:'#3a3020',letterSpacing:'0.05em',transition:'color 0.2s' }}>{n.label}</span>
              {badge>0&&<span style={{ position:'absolute',top:5,right:'calc(50% - 12px)',width:14,height:14,borderRadius:'50%',background:RED,color:'#fff',fontSize:9,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'DM Mono',monospace" }}>{badge}</span>}
            </button>
          )
        })}
      </nav>

      <AddTxModal open={showAddTx} onClose={()=>setShowAddTx(false)} onAdd={addTx}/>

      <style>{`
        @keyframes fadeUp{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:.25;transform:scale(.75)}50%{opacity:1;transform:scale(1.2)}}
        *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
        ::-webkit-scrollbar{width:3px}
        ::-webkit-scrollbar-thumb{background:rgba(201,168,76,0.18);border-radius:2px}
        textarea::placeholder,input::placeholder{color:#2a2010}
        select option{background:#0d0d1c;color:#ccc}
        input[type=date]::-webkit-calendar-picker-indicator{filter:invert(0.3)}
      `}</style>
    </div>
  )
}
