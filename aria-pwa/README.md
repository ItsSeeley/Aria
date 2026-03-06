# ARIA — Personal Agent
### Your financial manager, fitness coach, meal planner & daily life assistant

---

## 🚀 Deploy in 3 Steps (Free on Vercel/Netlify)

### Step 1 — Get an Anthropic API Key
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up / log in → **API Keys** → **Create Key**
3. Copy the key (starts with `sk-ant-...`)

---

### Step 2 — Deploy to Vercel (Recommended — Free)

**Option A: One-click via Vercel CLI**
```bash
npm install -g vercel
cd aria-pwa
npm install
vercel
```
Follow the prompts. Your app will be live at a URL like `aria-xxx.vercel.app`.

**Option B: Via GitHub**
1. Push this folder to a new GitHub repo
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Click **Deploy** (no environment variables needed — key is stored in-app)

**Option C: Netlify**
```bash
npm install -g netlify-cli
cd aria-pwa
npm install && npm run build
netlify deploy --prod --dir=dist
```

---

### Step 3 — Enter Your API Key In-App
1. Open your deployed app
2. Tap **⚙ Settings** in the bottom nav
3. Paste your Anthropic API key → **Save & Reload**
4. Your key is stored locally on your device — never sent anywhere except Anthropic's API

---

## 📱 Add to Your Phone's Home Screen

**iPhone (Safari):**
1. Open your app URL in Safari
2. Tap the **Share** button (box with arrow)
3. Tap **"Add to Home Screen"**
4. Tap **Add** — ARIA appears as an app icon!

**Android (Chrome):**
1. Open your app URL in Chrome
2. Tap the **⋮ menu**
3. Tap **"Add to Home Screen"** or **"Install App"**

---

## 🏠 Run Locally (Development)

```bash
cd aria-pwa
npm install
npm run dev
# Open http://localhost:5173
```

---

## ✨ Features

| Feature | Details |
|---|---|
| 💬 **AI Chat** | Full Claude-powered assistant for finances, fitness, meal planning, shopping, tasks |
| 📊 **Spending** | Donut charts, category breakdown, budget comparison, monthly filtering |
| 🎯 **Budget** | Set monthly limits per category, over-budget alerts with AI coaching |
| ✓ **Tasks** | To-do list with priority, due dates, AI-generated task plans |
| 📋 **Ledger** | Full transaction history, category filters, delete |
| ↑ **Statements** | Upload CSV, PDF, TXT, OFX bank statements — auto-parsed by AI |
| 🏋️ **Gym Plans** | Interactive workout cards with day-by-day exercises |
| 🥗 **Meal Plans** | Budget-friendly weekly meal plans rendered as cards |
| 🛒 **Shopping** | Product comparisons, price research via web search |
| 📱 **PWA** | Installs on iPhone/Android, works offline for UI |

---

## 🔒 Privacy
- Your API key is stored in your browser's localStorage only
- Transactions, budgets, and tasks are stored locally on your device
- Chat messages are sent to Anthropic's API (subject to their privacy policy)
- No ARIA server — it's fully client-side

---

## 💡 Tips
- **Statement upload**: Export from your bank as CSV or PDF — ARIA will categorize everything automatically
- **Meal plans**: Tell ARIA your dietary restrictions and weekly grocery budget for personalized plans
- **Gym plans**: Mention your fitness level, equipment available, and goals
- **Purchase comparisons**: "Compare the best budget noise-canceling headphones under $100"
