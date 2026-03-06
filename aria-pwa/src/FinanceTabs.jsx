import { useState, useRef } from 'react'
import { GOLD, GOLD_DIM, BORDER, SURFACE, BG, TEXT_DIM, RED, CAT_COLORS, CATEGORIES, fmt, fmtDate, todayStr, thisMonth, store, callAria } from './utils.js'
import { Card, SectionLabel, DonutChart, BudgetBar, Btn, Input, Select, Modal } from './components.jsx'
import { SYSTEM_PROMPT } from './prompt.js'

// ── Spending Tab ───────────────────────────────────────────────────────────────
export function SpendingTab({ transactions, budgets, onImport, onAddTx, onDeleteTx, filterMonth, setFilterMonth, availMonths, onAnalyze }) {
  const monthTxs = transactions.filter(t=>t.date?.startsWith(filterMonth))
  const totalSpent = monthTxs.reduce((s,t)=>s+(t.amount||0),0)
  const byCategory = CATEGORIES.map(cat=>({
    cat,color:CAT_COLORS[cat],
    v:monthTxs.filter(t=>t.category===cat).reduce((s,t)=>s+t.amount,0)
  })).filter(d=>d.v>0).sort((a,b)=>b.v-a.v)

  return (
    <div style={{flex:1,overflowY:'auto',padding:'16px 14px',WebkitOverflowScrolling:'touch'}}>
      {/* Header */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
        <div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,color:GOLD}}>Spending</div>
          <div style={{fontSize:10,color:TEXT_DIM,fontFamily:"'DM Mono',monospace"}}>{monthTxs.length} transactions</div>
        </div>
        <div style={{display:'flex',gap:7,alignItems:'center'}}>
          <select value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}
            style={{padding:'6px 10px',background:'#0d0d1c',border:`1px solid ${BORDER}`,borderRadius:6,color:'#aaa',fontSize:11,fontFamily:"'DM Mono',monospace",outline:'none'}}>
            {availMonths.map(m=><option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>

      {/* Donut + legend */}
      <Card style={{display:'flex',gap:18,alignItems:'center',marginBottom:14,flexWrap:'wrap'}}>
        <DonutChart segments={byCategory.map(c=>({v:c.v,color:c.color}))} size={120}/>
        <div style={{flex:1,minWidth:140}}>
          {byCategory.slice(0,6).map(c=>(
            <div key={c.cat} style={{display:'flex',justifyContent:'space-between',marginBottom:6,fontSize:12}}>
              <span style={{display:'flex',alignItems:'center',gap:6,color:'#999'}}>
                <span style={{width:7,height:7,borderRadius:'50%',background:c.color,display:'inline-block'}}/>
                {c.cat}
              </span>
              <span style={{fontFamily:"'DM Mono',monospace",color:'#ccc'}}>{fmt(c.v)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Budget bars */}
      <Card style={{marginBottom:14}}>
        <SectionLabel>vs Budget</SectionLabel>
        {byCategory.length===0
          ? <div style={{color:'#333',fontSize:13,textAlign:'center',padding:'24px 0'}}>No transactions yet.<br/>Upload a statement or tap + Add.</div>
          : byCategory.map(c=><BudgetBar key={c.cat} label={c.cat} spent={c.v} budget={budgets[c.cat]||0} color={c.color}/>)
        }
      </Card>

      {/* AI Analysis button */}
      <Btn variant='ghost' onClick={onAnalyze} style={{width:'100%',marginBottom:14,textAlign:'center'}}>
        ✦ Ask ARIA to analyze this month
      </Btn>

      {/* Recent */}
      <Card>
        <SectionLabel>Recent</SectionLabel>
        {monthTxs.length===0
          ? <div style={{color:'#333',fontSize:13,textAlign:'center',padding:'16px 0'}}>No transactions for {filterMonth}</div>
          : monthTxs.slice().sort((a,b)=>(b.date||'').localeCompare(a.date||'')).slice(0,12).map(tx=>(
            <div key={tx.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 0',borderBottom:'1px solid rgba(255,255,255,0.04)'}}>
              <div style={{display:'flex',gap:10,alignItems:'center',flex:1,minWidth:0}}>
                <span style={{width:7,height:7,borderRadius:'50%',background:CAT_COLORS[tx.category]||'#666',flexShrink:0}}/>
                <div style={{minWidth:0}}>
                  <div style={{fontSize:13,color:'#bbb',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>{tx.description}</div>
                  <div style={{fontSize:10,color:'#484030',fontFamily:"'DM Mono',monospace"}}>{fmtDate(tx.date)} · {tx.category}</div>
                </div>
              </div>
              <div style={{display:'flex',gap:8,alignItems:'center',flexShrink:0}}>
                <span style={{fontFamily:"'DM Mono',monospace",fontSize:13,color:'#ccc'}}>{fmt(tx.amount)}</span>
                <button onClick={()=>onDeleteTx(tx.id)} style={{background:'none',border:'none',color:'#2a2010',cursor:'pointer',fontSize:15,padding:2}} onMouseEnter={e=>e.target.style.color=RED} onMouseLeave={e=>e.target.style.color='#2a2010'}>×</button>
              </div>
            </div>
          ))
        }
        {monthTxs.length>12&&<div style={{fontSize:11,color:TEXT_DIM,textAlign:'center',paddingTop:10}}>+{monthTxs.length-12} more in Ledger</div>}
      </Card>
    </div>
  )
}

// ── Budget Tab ─────────────────────────────────────────────────────────────────
export function BudgetTab({ transactions, budgets, setBudgets, filterMonth, setFilterMonth, availMonths, onAdvice }) {
  const [showEdit, setShowEdit] = useState(false)
  const [draft, setDraft] = useState({})
  const monthTxs = transactions.filter(t=>t.date?.startsWith(filterMonth))
  const totalBudgeted = Object.values(budgets).reduce((s,v)=>s+v,0)
  const totalSpent = monthTxs.reduce((s,t)=>s+(t.amount||0),0)
  const overCats = CATEGORIES.filter(cat=>budgets[cat]&&monthTxs.filter(t=>t.category===cat).reduce((s,t)=>s+t.amount,0)>budgets[cat])

  function save() {
    const b={}; Object.entries(draft).forEach(([k,v])=>{ if(parseFloat(v)>0) b[k]=parseFloat(v) })
    setBudgets(b); store.set('aria-budgets',b); setShowEdit(false)
  }

  return (
    <div style={{flex:1,overflowY:'auto',padding:'16px 14px',WebkitOverflowScrolling:'touch'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:18}}>
        <div>
          <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:24,color:GOLD}}>Budget</div>
          <div style={{fontSize:10,color:TEXT_DIM,fontFamily:"'DM Mono',monospace"}}>{filterMonth}</div>
        </div>
        <div style={{display:'flex',gap:7}}>
          <select value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}
            style={{padding:'6px 10px',background:'#0d0d1c',border:`1px solid ${BORDER}`,borderRadius:6,color:'#aaa',fontSize:11,fontFamily:"'DM Mono',monospace",outline:'none'}}>
            {availMonths.map(m=><option key={m} value={m}>{m}</option>)}
          </select>
          <Btn variant='primary' small onClick={()=>{setDraft({...budgets});setShowEdit(true)}}>Edit</Btn>
        </div>
      </div>

      {/* Summary cards */}
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,marginBottom:14}}>
        {[{l:'Spent',v:fmt(totalSpent)},{l:'Budgeted',v:fmt(totalBudgeted)},{l:'Remaining',v:fmt(Math.max(0,totalBudgeted-totalSpent))},{l:'Used',v:totalBudgeted>0?`${Math.round((totalSpent/totalBudgeted)*100)}%`:'—'}].map((c,i)=>(
          <Card key={i} style={{padding:'14px 16px'}}>
            <div style={{fontSize:10,color:TEXT_DIM,fontFamily:"'DM Mono',monospace",letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:6}}>{c.l}</div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:22,color:GOLD}}>{c.v}</div>
          </Card>
        ))}
      </div>

      {/* Over budget alert */}
      {overCats.length>0&&(
        <div style={{marginBottom:14,background:'rgba(224,123,84,0.07)',border:'1px solid rgba(224,123,84,0.22)',borderRadius:12,padding:'14px 16px'}}>
          <div style={{fontSize:10,color:RED,fontFamily:"'DM Mono',monospace",letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:8}}>⚠ Over Budget</div>
          {overCats.map(cat=>{
            const s=monthTxs.filter(t=>t.category===cat).reduce((a,t)=>a+t.amount,0)
            return <div key={cat} style={{fontSize:13,color:'#bbb',marginBottom:4}}>{cat}: <span style={{color:RED}}>over by {fmt(s-budgets[cat])}</span></div>
          })}
          <button onClick={onAdvice} style={{marginTop:10,padding:'7px 14px',background:'rgba(224,123,84,0.12)',border:'1px solid rgba(224,123,84,0.28)',borderRadius:6,color:RED,cursor:'pointer',fontSize:12}}>
            Get ARIA's advice →
          </button>
        </div>
      )}

      {/* Budget bars */}
      <Card>
        {Object.keys(budgets).length===0
          ? <div style={{textAlign:'center',color:'#3a3020',padding:'32px 0',fontSize:14}}>
              No budgets set.<br/>
              <button onClick={()=>{setDraft({});setShowEdit(true)}} style={{marginTop:12,padding:'9px 20px',background:GOLD_DIM,border:`1px solid ${BORDER}`,borderRadius:8,color:GOLD,cursor:'pointer',fontSize:13}}>Set Up Budgets</button>
            </div>
          : CATEGORIES.filter(c=>budgets[c]).map(cat=>{
              const s=monthTxs.filter(t=>t.category===cat).reduce((a,t)=>a+t.amount,0)
              return <BudgetBar key={cat} label={cat} spent={s} budget={budgets[cat]} color={CAT_COLORS[cat]}/>
            })
        }
      </Card>

      {/* Edit modal */}
      <Modal open={showEdit} onClose={()=>setShowEdit(false)} title="Monthly Budgets" subtitle="Leave blank to skip a category" maxWidth={480}>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
          {CATEGORIES.map(cat=>(
            <div key={cat}>
              <div style={{fontSize:10.5,color:CAT_COLORS[cat],fontFamily:"'DM Mono',monospace",marginBottom:5}}>{cat}</div>
              <div style={{position:'relative'}}>
                <span style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'#4a4030',fontSize:13}}>$</span>
                <input type="number" value={draft[cat]||''} onChange={e=>setDraft(p=>({...p,[cat]:e.target.value}))} placeholder="0"
                  style={{width:'100%',padding:'9px 12px 9px 22px',background:'rgba(255,255,255,0.04)',border:`1px solid ${BORDER}`,borderRadius:8,color:'#ddd',fontSize:13,outline:'none',boxSizing:'border-box'}}/>
              </div>
            </div>
          ))}
        </div>
        <div style={{display:'flex',gap:8,justifyContent:'flex-end',marginTop:20}}>
          <Btn variant='muted' onClick={()=>setShowEdit(false)}>Cancel</Btn>
          <Btn variant='primary' onClick={save}>Save Budgets</Btn>
        </div>
      </Modal>
    </div>
  )
}
