import { GOLD, GOLD_DIM, BORDER, SURFACE, BG, TEXT, TEXT_DIM, RED, CAT_COLORS, fmt } from './utils.js'

export function Toast({ msg }) {
  if (!msg) return null
  return (
    <div style={{position:'fixed',top:18,left:'50%',transform:'translateX(-50%)',zIndex:9999,background:'rgba(10,10,22,0.97)',border:`1px solid ${BORDER}`,borderRadius:9,padding:'10px 22px',fontSize:13,color:GOLD,backdropFilter:'blur(20px)',whiteSpace:'nowrap',boxShadow:'0 8px 32px rgba(0,0,0,0.6)',pointerEvents:'none'}}>
      {msg}
    </div>
  )
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth=460 }) {
  if (!open) return null
  return (
    <div style={{position:'fixed',inset:0,zIndex:500,background:'rgba(0,0,0,0.82)',backdropFilter:'blur(12px)',display:'flex',alignItems:'center',justifyContent:'center',padding:16}}
      onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:'#0d0d1c',border:`1px solid ${BORDER}`,borderRadius:18,padding:28,width:'100%',maxWidth,maxHeight:'90dvh',overflowY:'auto',boxShadow:'0 40px 80px rgba(0,0,0,0.7)'}}>
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:20}}>
          <div>
            <div style={{fontFamily:"'Cormorant Garamond',serif",fontSize:21,color:GOLD}}>{title}</div>
            {subtitle&&<div style={{fontSize:11,color:TEXT_DIM,marginTop:3,fontFamily:"'DM Mono',monospace"}}>{subtitle}</div>}
          </div>
          <button onClick={onClose} style={{background:'none',border:'none',color:'#555',cursor:'pointer',fontSize:20,lineHeight:1,padding:4}}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Btn({ children, onClick, variant='ghost', disabled, style={}, small }) {
  const base = {border:'none',borderRadius:8,cursor:disabled?'not-allowed':'pointer',fontFamily:"'DM Mono',monospace",letterSpacing:'0.05em',transition:'all 0.18s',fontSize:small?11:12,...style}
  const pad = small ? '6px 12px' : '9px 18px'
  const variants = {
    primary:{background:`linear-gradient(135deg,${GOLD},#8a6820)`,color:BG,fontWeight:700,padding:pad},
    ghost:{background:GOLD_DIM,border:`1px solid ${BORDER}`,color:GOLD,padding:pad},
    danger:{background:'rgba(224,123,84,0.12)',border:'1px solid rgba(224,123,84,0.28)',color:RED,padding:pad},
    muted:{background:'none',border:'1px solid rgba(255,255,255,0.09)',color:'#555',padding:pad},
  }
  return <button onClick={onClick} disabled={disabled} style={{...base,...variants[variant]}}>{children}</button>
}

export function Input({ label, value, onChange, type='text', placeholder, style={} }) {
  return (
    <div style={{marginBottom:14}}>
      {label&&<div style={{fontSize:10,color:TEXT_DIM,fontFamily:"'DM Mono',monospace",marginBottom:5,letterSpacing:'0.12em',textTransform:'uppercase'}}>{label}</div>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{width:'100%',padding:'10px 13px',background:'rgba(255,255,255,0.04)',border:`1px solid ${BORDER}`,borderRadius:8,color:'#ddd',fontSize:14,fontFamily:'inherit',outline:'none',...style}} />
    </div>
  )
}

export function Select({ label, value, onChange, options, style={} }) {
  return (
    <div style={{marginBottom:14}}>
      {label&&<div style={{fontSize:10,color:TEXT_DIM,fontFamily:"'DM Mono',monospace",marginBottom:5,letterSpacing:'0.12em',textTransform:'uppercase'}}>{label}</div>}
      <select value={value} onChange={onChange}
        style={{width:'100%',padding:'10px 13px',background:'#0d0d1c',border:`1px solid ${BORDER}`,borderRadius:8,color:'#ddd',fontSize:14,outline:'none',...style}}>
        {options.map(o=><option key={o.value||o} value={o.value||o}>{o.label||o}</option>)}
      </select>
    </div>
  )
}

export function Card({ children, style={} }) {
  return <div style={{background:SURFACE,border:`1px solid ${BORDER}`,borderRadius:14,padding:20,...style}}>{children}</div>
}

export function SectionLabel({ children }) {
  return <div style={{fontSize:10,color:TEXT_DIM,fontFamily:"'DM Mono',monospace",letterSpacing:'0.16em',textTransform:'uppercase',marginBottom:14}}>{children}</div>
}

export function DonutChart({ segments, size=130 }) {
  const total = segments.reduce((s,d)=>s+d.v,0)
  if (!total) return <div style={{width:size,height:size,borderRadius:'50%',background:'rgba(255,255,255,0.04)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,color:'#333'}}>No data</div>
  const r=46,cx=65,cy=65,circ=2*Math.PI*r; let off=0
  return (
    <svg width={size} height={size} viewBox="0 0 130 130">
      <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="20"/>
      {segments.map((s,i)=>{ const dash=(s.v/total)*circ; const sl={dash,off}; off+=dash
        return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth="20"
          strokeDasharray={`${sl.dash} ${circ-sl.dash}`} strokeDashoffset={-sl.off}
          style={{transform:'rotate(-90deg)',transformOrigin:`${cx}px ${cy}px`}}/>
      })}
      <text x={cx} y={cy-5} textAnchor="middle" fontSize="12" fill={GOLD} fontWeight="bold">{fmt(total)}</text>
      <text x={cx} y={cy+12} textAnchor="middle" fontSize="9" fill="#555">this month</text>
    </svg>
  )
}

export function BudgetBar({ label, spent, budget, color }) {
  const pct = budget>0 ? Math.min((spent/budget)*100,100) : 0
  const over = budget>0 && spent>budget
  return (
    <div style={{marginBottom:15}}>
      <div style={{display:'flex',justifyContent:'space-between',fontSize:12.5,marginBottom:5}}>
        <span style={{display:'flex',alignItems:'center',gap:7}}>
          <span style={{width:7,height:7,borderRadius:'50%',background:color,flexShrink:0,display:'inline-block'}}/>
          <span style={{color:'#bbb'}}>{label}</span>
        </span>
        <span style={{fontFamily:"'DM Mono',monospace",color:over?RED:'#888'}}>
          {fmt(spent)}{budget>0&&<span style={{color:'#333'}}> / {fmt(budget)}</span>}
        </span>
      </div>
      <div style={{height:4,background:'rgba(255,255,255,0.06)',borderRadius:2}}>
        <div style={{height:'100%',width:`${pct}%`,background:over?RED:color,borderRadius:2,transition:'width 0.5s'}}/>
      </div>
      {over&&<div style={{fontSize:10.5,color:RED,marginTop:3,fontFamily:"'DM Mono',monospace"}}>↑ {fmt(spent-budget)} over limit</div>}
    </div>
  )
}

export function Typing() {
  return (
    <div style={{display:'flex',gap:10,marginBottom:18}}>
      <div style={{width:28,height:28,borderRadius:'50%',background:`linear-gradient(135deg,${GOLD},#8a6820)`,display:'flex',alignItems:'center',justifyContent:'center',fontSize:11,fontWeight:700,color:BG,flexShrink:0}}>A</div>
      <div style={{padding:'14px 18px',borderRadius:'4px 16px 16px 16px',background:SURFACE,border:'1px solid rgba(255,255,255,0.05)',display:'flex',gap:5,alignItems:'center'}}>
        {[0,1,2].map(i=><div key={i} style={{width:5,height:5,borderRadius:'50%',background:GOLD,animation:`pulse 1.2s ease ${i*0.2}s infinite`}}/>)}
      </div>
    </div>
  )
}
