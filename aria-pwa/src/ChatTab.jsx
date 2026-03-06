import { useState, useRef, useEffect } from 'react'
import { GOLD, GOLD_DIM, BORDER, SURFACE, BG, TEXT_DIM, CAT_COLORS, CATEGORIES, fmt, fmtDate, todayStr, store, callAria, md } from './utils.js'
import { Typing, Btn } from './components.jsx'
import { SYSTEM_PROMPT } from './prompt.js'

const QUICK = [
  'Analyze my spending this month',
  'Am I within my budgets?',
  'Create a budget-friendly meal plan for the week',
  'Build me a 4-day gym plan',
  'Compare the best budget running shoes',
  'Help me save $200 more per month',
  'Add a to-do list for this week',
]

function Bubble({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{display:'flex',flexDirection:isUser?'row-reverse':'row',gap:9,marginBottom:16,animation:'fadeUp 0.22s ease'}}>
      {!isUser&&<div style={{width:27,height:27,borderRadius:'50%',background:`linear-gradient(135deg,${GOLD},#8a6820)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:BG,flexShrink:0,marginTop:3}}>A</div>}
      <div style={{maxWidth:'82%',padding:'11px 15px',borderRadius:isUser?'16px 4px 16px 16px':'4px 16px 16px 16px',
        background:isUser?'rgba(201,168,76,0.1)':SURFACE,
        border:`1px solid ${isUser?BORDER:'rgba(255,255,255,0.05)'}`,
        fontSize:14,lineHeight:1.78,color:'#cdc5b5'}}>
        <div dangerouslySetInnerHTML={{__html:md(msg.content)}}/>
        {msg.workoutPlan&&<WorkoutCard plan={msg.workoutPlan}/>}
        {msg.mealPlan&&<MealCard plan={msg.mealPlan}/>}
      </div>
    </div>
  )
}

function WorkoutCard({ plan }) {
  const [day, setDay] = useState(0)
  return (
    <div style={{marginTop:12,background:'rgba(201,168,76,0.06)',border:`1px solid ${BORDER}`,borderRadius:10,padding:14}}>
      <div style={{fontSize:12,color:GOLD,fontFamily:"'DM Mono',monospace",letterSpacing:'0.1em',marginBottom:10}}>{plan.name} · {plan.daysPerWeek}x/week</div>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:12}}>
        {plan.days.map((d,i)=>(
          <button key={i} onClick={()=>setDay(i)}
            style={{padding:'5px 10px',fontSize:11,borderRadius:6,border:`1px solid ${i===day?GOLD:BORDER}`,background:i===day?'rgba(201,168,76,0.18)':'none',color:i===day?GOLD:'#888',cursor:'pointer',fontFamily:"'DM Mono',monospace"}}>
            {d.day}
          </button>
        ))}
      </div>
      {plan.days[day]&&<div>
        <div style={{fontSize:11,color:'#888',marginBottom:8}}>{plan.days[day].focus}</div>
        {plan.days[day].exercises.map((ex,i)=>(
          <div key={i} style={{padding:'7px 0',borderBottom:'1px solid rgba(255,255,255,0.04)',fontSize:13}}>
            <span style={{color:'#ccc'}}>{ex.name}</span>
            <span style={{color:'#666',marginLeft:10,fontFamily:"'DM Mono',monospace",fontSize:11}}>{ex.sets}×{ex.reps} · {ex.rest} rest</span>
            {ex.notes&&<div style={{fontSize:11,color:'#555',marginTop:2}}>{ex.notes}</div>}
          </div>
        ))}
      </div>}
    </div>
  )
}

function MealCard({ plan }) {
  const [day, setDay] = useState(0)
  const d = plan.days?.[day]
  return (
    <div style={{marginTop:12,background:'rgba(109,191,138,0.06)',border:'1px solid rgba(109,191,138,0.2)',borderRadius:10,padding:14}}>
      <div style={{fontSize:12,color:'#6dbf8a',fontFamily:"'DM Mono',monospace",letterSpacing:'0.1em',marginBottom:10}}>
        Meal Plan · Budget: {plan.weeklyBudget}
      </div>
      <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:12}}>
        {plan.days.map((d,i)=>(
          <button key={i} onClick={()=>setDay(i)}
            style={{padding:'5px 10px',fontSize:11,borderRadius:6,border:`1px solid ${i===day?'#6dbf8a':'rgba(109,191,138,0.2)'}`,background:i===day?'rgba(109,191,138,0.15)':'none',color:i===day?'#6dbf8a':'#888',cursor:'pointer',fontFamily:"'DM Mono',monospace"}}>
            {d.day}
          </button>
        ))}
      </div>
      {d&&<div>
        {['breakfast','lunch','dinner','snack'].filter(m=>d.meals?.[m]).map(m=>(
          <div key={m} style={{padding:'6px 0',borderBottom:'1px solid rgba(255,255,255,0.04)',display:'flex',justifyContent:'space-between',fontSize:13}}>
            <span><span style={{color:'#555',fontSize:10,textTransform:'uppercase',fontFamily:"'DM Mono',monospace",marginRight:8}}>{m}</span><span style={{color:'#ccc'}}>{d.meals[m]}</span></span>
          </div>
        ))}
        {d.estimatedCost&&<div style={{fontSize:11,color:'#555',marginTop:8,fontFamily:"'DM Mono',monospace"}}>Est. {d.estimatedCost}</div>}
      </div>}
    </div>
  )
}

export default function ChatTab({ transactions, budgets, tasks, onTasksUpdate }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)
  const taRef = useRef(null)

  useEffect(()=>{ const saved=store.get('aria-chat'); setMessages(saved?.length?saved:[{role:'assistant',content:"Good day. I'm **ARIA** — your personal agent for finances, fitness, meal planning, shopping, and daily life.\n\nTap a quick action below or ask me anything.",id:1}]) },[])
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}) },[messages,loading])

  function adjustTA() {
    const el = taRef.current; if (!el) return
    el.style.height='auto'; el.style.height=Math.min(el.scrollHeight,120)+'px'
  }

  function parseStructured(reply) {
    let workoutPlan=null, mealPlan=null, newTasks=null
    const txMatch=reply.match(/<TRANSACTIONS>([\s\S]*?)<\/TRANSACTIONS>/)
    const wpMatch=reply.match(/<WORKOUT_PLAN>([\s\S]*?)<\/WORKOUT_PLAN>/)
    const mpMatch=reply.match(/<MEAL_PLAN>([\s\S]*?)<\/MEAL_PLAN>/)
    const tkMatch=reply.match(/<TASKS>([\s\S]*?)<\/TASKS>/)
    try { if(wpMatch) workoutPlan=JSON.parse(wpMatch[1].trim()) } catch {}
    try { if(mpMatch) mealPlan=JSON.parse(mpMatch[1].trim()) } catch {}
    try { if(tkMatch) { newTasks=JSON.parse(tkMatch[1].trim()); onTasksUpdate(newTasks) } } catch {}
    const clean=reply.replace(/<(TRANSACTIONS|WORKOUT_PLAN|MEAL_PLAN|TASKS)>[\s\S]*?<\/\1>/g,'').trim()
    return { clean, workoutPlan, mealPlan, txs: txMatch?.[1] }
  }

  async function send(override) {
    const text=(override||input).trim(); if(!text||loading) return
    setInput(''); if(taRef.current){ taRef.current.style.height='46px' }
    const userMsg={role:'user',content:text,id:Date.now()}
    const newMsgs=[...messages,userMsg]
    setMessages(newMsgs); setLoading(true)

    // Build context
    const now=new Date().toISOString().slice(0,7)
    const monthTx=transactions.filter(t=>t.date?.startsWith(now))
    const spendSummary=monthTx.reduce((acc,t)=>{ acc[t.category]=(acc[t.category]||0)+t.amount; return acc },{})
    const ctx=`Today: ${new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}\nThis month spending: ${JSON.stringify(spendSummary)}\nBudgets: ${JSON.stringify(budgets)}\nOpen tasks: ${tasks.filter(t=>!t.done).map(t=>t.text).join(', ')||'none'}`

    try {
      const apiMsgs=newMsgs.map((m,i)=>({
        role:m.role==='assistant'?'assistant':'user',
        content:i===newMsgs.length-1&&m.role==='user'?`[Context]\n${ctx}\n\n${m.content}`:m.content
      }))
      const reply=await callAria(apiMsgs, SYSTEM_PROMPT)
      const {clean,workoutPlan,mealPlan}=parseStructured(reply)
      const aMsg={role:'assistant',content:clean||reply,id:Date.now()+1,workoutPlan,mealPlan}
      const final=[...newMsgs,aMsg]
      setMessages(final)
      store.set('aria-chat',final.slice(-40).map(m=>({...m,workoutPlan:undefined,mealPlan:undefined})))
    } catch(e) {
      setMessages(p=>[...p,{role:'assistant',content:`Connection error: ${e.message}. Check your API key in Settings.`,id:Date.now()}])
    }
    setLoading(false)
  }

  function clearChat() { const init=[{role:'assistant',content:"Chat cleared. How can I help you today?",id:Date.now()}]; setMessages(init); store.set('aria-chat',init) }

  return (
    <div style={{display:'flex',flexDirection:'column',height:'100%'}}>
      {/* Messages */}
      <div style={{flex:1,overflowY:'auto',padding:'16px 14px 8px',WebkitOverflowScrolling:'touch'}}>
        {messages.map((m,i)=><Bubble key={m.id||i} msg={m}/>)}
        {loading&&<Typing/>}
        {messages.length<=1&&!loading&&(
          <div style={{marginTop:6}}>
            <div style={{fontSize:10,color:'#3a3020',fontFamily:"'DM Mono',monospace",letterSpacing:'0.15em',textTransform:'uppercase',marginBottom:10}}>Quick Start</div>
            <div style={{display:'flex',flexWrap:'wrap',gap:7}}>
              {QUICK.map((p,i)=>(
                <button key={i} onClick={()=>send(p)}
                  style={{padding:'7px 13px',fontSize:12,background:'rgba(201,168,76,0.08)',border:`1px solid ${BORDER}`,borderRadius:20,color:GOLD,cursor:'pointer'}}>
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}
        <div ref={endRef}/>
      </div>

      {/* Input */}
      <div style={{padding:'10px 12px 12px',borderTop:`1px solid ${BORDER}`,background:'rgba(8,8,16,0.96)',backdropFilter:'blur(20px)'}}>
        <div style={{display:'flex',gap:8,alignItems:'flex-end'}}>
          <textarea ref={taRef} value={input}
            onChange={e=>{setInput(e.target.value);adjustTA()}}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}}
            placeholder="Ask ARIA anything…" rows={1}
            style={{flex:1,padding:'12px 14px',background:SURFACE,border:`1px solid ${BORDER}`,borderRadius:12,color:'#ccc',fontSize:14,fontFamily:'inherit',resize:'none',outline:'none',minHeight:46,maxHeight:120,lineHeight:1.5,transition:'border-color 0.2s'}}
            onFocus={e=>e.target.style.borderColor='rgba(201,168,76,0.45)'}
            onBlur={e=>e.target.style.borderColor=BORDER}/>
          <button onClick={()=>send()} disabled={loading||!input.trim()}
            style={{width:46,height:46,borderRadius:12,background:!input.trim()?'rgba(201,168,76,0.1)':`linear-gradient(135deg,${GOLD},#9a7020)`,border:'none',cursor:!input.trim()?'not-allowed':'pointer',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0}}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={!input.trim()?'#3a3020':BG} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
          </button>
        </div>
        <div style={{display:'flex',justifyContent:'space-between',marginTop:6}}>
          <div style={{fontSize:10,color:'#2a2010',fontFamily:"'DM Mono',monospace"}}>Educational guidance only · not licensed financial advice</div>
          <button onClick={clearChat} style={{fontSize:10,color:'#2a2010',background:'none',border:'none',cursor:'pointer',fontFamily:"'DM Mono',monospace"}}>clear</button>
        </div>
      </div>
    </div>
  )
}
