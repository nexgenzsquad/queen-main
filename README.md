# 👑 Queen Royal AI Avatar Builder

Premium AI mentor and avatar builder for women entrepreneurs.

---

## Project Structure

```
queen-royal/
├── api/
│   └── claude.js          ← Vercel serverless proxy (hides API key, rate limits)
├── src/
│   ├── constants/
│   │   └── index.js       ← SYSTEM_PROMPT, MOODS, PALETTES, SUGGESTIONS
│   ├── hooks/
│   │   └── useApi.js      ← callClaude() helper + client-side rate limiter
│   ├── components/
│   │   ├── MessageContent.jsx
│   │   ├── ChatTab.jsx
│   │   ├── ImageTab.jsx
│   │   ├── PromptTab.jsx
│   │   ├── ContentTab.jsx
│   │   ├── BrandTab.jsx
│   │   ├── SavedTab.jsx
│   │   ├── MoodTab.jsx
│   │   ├── FaceTab.jsx
│   │   └── LeonardoTab.jsx
│   ├── App.jsx             ← Shell, tabs, shared state
│   └── main.jsx            ← React entry point
├── index.html
├── vite.config.js
├── vercel.json
├── package.json
└── .env.example
```

---

## How the proxy works

All Claude API calls go to `/api/claude` instead of directly to Anthropic.
`api/claude.js` is a Vercel Serverless Function that:
1. Reads `ANTHROPIC_API_KEY` from environment variables (never exposed to the browser)
2. Enforces **10 requests per minute per IP** (server-side rate limiting)
3. Forwards the request to `https://api.anthropic.com/v1/messages`
4. Returns the response to the frontend

---

## Deploy to Vercel

### 1. Push to GitHub
```bash
git init
git add .
git commit -m "Initial Queen Royal build"
gh repo create queen-royal --public --push
```

### 2. Import in Vercel
- Go to [vercel.com](https://vercel.com) → **Add New Project**
- Import your GitHub repo
- Framework: **Vite**
- Build command: `npm run build`
- Output directory: `dist`

### 3. Add environment variable
In Vercel → Project → Settings → **Environment Variables**:
```
ANTHROPIC_API_KEY = sk-ant-your-actual-key
```

### 4. Deploy
Click **Deploy**. Vercel will build the frontend and deploy `api/claude.js` as a serverless function automatically.

---

## Local development

```bash
npm install

# Create .env.local with your API key
cp .env.example .env.local
# Edit .env.local and add your key

# Run with Vercel CLI (recommended — runs the serverless function locally)
npm install -g vercel
vercel dev

# Or run frontend only (API calls will fail without the proxy running)
npm run dev
```

---

## Rate limiting notes

- **Server-side** (primary): 10 req/min per IP in `api/claude.js`
- **Client-side** (secondary guard): same 10 req/min limit in `src/hooks/useApi.js`
- For production at scale, replace the in-memory map in `api/claude.js` with **Vercel KV** or **Upstash Redis** for persistence across serverless instances
