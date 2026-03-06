import { useState, useRef } from 'react'
import { GOLD, GOLD_DIM, BORDER, BG, CAT_COLORS, CATEGORIES, todayStr, store, callAria, getApiKey } from './utils.js'
import { Modal, Input, Select, Btn } from './components.jsx'
import { SYSTEM_PROMPT } from './prompt.js'

export function AddTxModal({ open, onClose, onAdd }) {
  const [tx, setTx] = useState({ date: todayStr(), description: '', amount: '', category: 'Other' })
  function submit() {
    if (!tx.description || !tx.amount) return
    onAdd({ ...tx, amount: parseFloat(tx.amount), id: Date.now() })
    setTx({ date: todayStr(), description: '', amount: '', category: 'Other' })
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title="Add Transaction">
      <Input label="Date" type="date" value={tx.date} onChange={e=>setTx(p=>({...p,date:e.target.value}))}/>
      <Input label="Description" value={tx.description} onChange={e=>setTx(p=>({...p,description:e.target.value}))} placeholder="e.g. Whole Foods Market"/>
      <Input label="Amount ($)" type="number" value={tx.amount} onChange={e=>setTx(p=>({...p,amount:e.target.value}))} placeholder="0.00"/>
      <div style={{marginBottom:14}}>
        <div style={{fontSize:10,color:'#6a6050',fontFamily:"'DM Mono',monospace",marginBottom:5,letterSpacing:'0.12em',textTransform:'uppercase'}}>Category</div>
        <select value={tx.category} onChange={e=>setTx(p=>({...p,category:e.target.value}))}
          style={{width:'100%',padding:'10px 13px',background:'rgba(255,255,255,0.04)',border:`1px solid ${BORDER}`,borderRadius:8,color:'#ddd',fontSize:14,outline:'none'}}>
          {CATEGORIES.map(c=><option key={c}>{c}</option>)}
        </select>
      </div>
      <div style={{display:'flex',gap:8,justifyContent:'flex-end'}}>
        <Btn variant='muted' onClick={onClose}>Cancel</Btn>
        <Btn variant='primary' onClick={submit}>Add Transaction</Btn>
      </div>
    </Modal>
  )
}

export async function parseStatement(file, existingTx, SYSTEM) {
  let reply = ''
  if (file.type === 'application/pdf') {
    const b64 = await new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result.split(',')[1]); r.onerror=rej; r.readAsDataURL(file) })
    const resp = await fetch('https://api.anthropic.com/v1/messages',{
      method:'POST',headers:{'Content-Type':'application/json','x-api-key':getApiKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-sonnet-4-20250514',max_tokens:1200,system:SYSTEM,messages:[{role:'user',content:[
        {type:'document',source:{type:'base64',media_type:'application/pdf',data:b64}},
        {type:'text',text:'Parse ALL transactions from this bank/credit statement. Wrap them in <TRANSACTIONS>[...]</TRANSACTIONS> JSON with fields: date (YYYY-MM-DD), description, amount (positive float), category. Then give a 2-sentence summary.'}
      ]}]})
    })
    const data=await resp.json()
    reply=(data.content||[]).map(i=>i.type==='text'?i.text:'').join('\n')
  } else {
    const text = await file.text()
    reply = await callAria([{role:'user',content:`Parse ALL transactions from this statement (file: ${file.name}). Wrap them in <TRANSACTIONS>[...]</TRANSACTIONS> JSON with: date (YYYY-MM-DD), description, amount (positive float), category. Then give a 2-sentence summary.\n\n${text.slice(0,9000)}`}], SYSTEM, false)
  }
  const match = reply.match(/<TRANSACTIONS>([\s\S]*?)<\/TRANSACTIONS>/)
  if (!match) throw new Error('No transactions found in file')
  const parsed = JSON.parse(match[1].trim())
  const newTxs = parsed.map(t=>({...t,id:Date.now()+Math.random()}))
  const summary = reply.replace(/<TRANSACTIONS>[\s\S]*?<\/TRANSACTIONS>/,'').trim()
  return { newTxs, summary, count: newTxs.length }
}
