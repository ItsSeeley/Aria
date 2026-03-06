// ── Design tokens ─────────────────────────────────────────────────────────────
export const GOLD       = '#c9a84c'
export const GOLD_DIM   = 'rgba(201,168,76,0.12)'
export const GOLD_MED   = 'rgba(201,168,76,0.22)'
export const SURFACE    = 'rgba(255,255,255,0.04)'
export const SURFACE2   = 'rgba(255,255,255,0.07)'
export const BORDER     = 'rgba(201,168,76,0.18)'
export const BG         = '#080810'
export const TEXT       = '#cdc5b5'
export const TEXT_DIM   = '#6a6050'
export const RED        = '#e07b54'
export const GREEN      = '#6dbf8a'

// ── Financial data ─────────────────────────────────────────────────────────────
export const CATEGORIES = [
  'Food & Dining','Transport','Shopping','Health',
  'Entertainment','Utilities','Rent/Housing','Subscriptions',
  'Fitness','Other'
]
export const CAT_COLORS = {
  'Food & Dining':'#e07b54','Transport':'#5b9bd5','Shopping':'#c9a84c',
  'Health':'#6dbf8a','Entertainment':'#b07bc9','Utilities':'#5bc9c9',
  'Rent/Housing':'#d55b6d','Subscriptions':'#8ab07b','Fitness':'#e0b454',
  'Other':'#888'
}

// ── Formatters ─────────────────────────────────────────────────────────────────
export const fmt     = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n||0)
export const fmtDate = d => { try { return new Date(d+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'}) } catch { return d } }
export const todayStr  = () => new Date().toISOString().slice(0,10)
export const thisMonth = () => new Date().toISOString().slice(0,7)

// ── Markdown renderer ──────────────────────────────────────────────────────────
export function md(text='') {
  return text
    .replace(/\*\*(.*?)\*\*/g,'<strong style="color:#ddd8c8">$1</strong>')
    .replace(/\*(.*?)\*/g,'<em>$1</em>')
    .replace(/^### (.+)$/gm,`<div style="color:${GOLD};font-size:11px;letter-spacing:0.14em;text-transform:uppercase;margin:14px 0 6px;font-family:'DM Mono',monospace">$1</div>`)
    .replace(/^## (.+)$/gm,`<div style="color:${GOLD};font-size:15px;margin:12px 0 7px">$1</div>`)
    .replace(/^- (.+)$/gm,'<div style="margin:3px 0;padding-left:12px">· $1</div>')
    .replace(/\n\n/g,'<div style="height:7px"></div>')
    .replace(/\n/g,'<br/>')
}

// ── Storage helpers ────────────────────────────────────────────────────────────
const LS = {
  get(key) { try { const v=localStorage.getItem(key); return v?JSON.parse(v):null } catch { return null } },
  set(key,val) { try { localStorage.setItem(key,JSON.stringify(val)) } catch {} },
  del(key) { try { localStorage.removeItem(key) } catch {} }
}
export const store = LS

// ── Anthropic API ──────────────────────────────────────────────────────────────
export function getApiKey() {
  return localStorage.getItem('aria-apikey') || import.meta.env.VITE_ANTHROPIC_API_KEY || ''
}

export async function callAria(messages, system, useSearch=true) {
  const apiKey = getApiKey()
  if (!apiKey) throw new Error('No API key set. Go to Settings to add your Anthropic API key.')
  const body = {
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1200,
    system,
    messages,
    ...(useSearch ? { tools:[{type:'web_search_20250305',name:'web_search'}] } : {})
  }
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method:'POST',
    headers:{'Content-Type':'application/json','x-api-key':apiKey,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
    body:JSON.stringify(body)
  })
  const data = await res.json()
  if (data.error) throw new Error(data.error.message)
  return (data.content||[]).map(i=>i.type==='text'?i.text:'').filter(Boolean).join('\n')
}
