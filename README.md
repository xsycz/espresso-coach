# Espresso Coach ☕

AI-powered espresso recipe calculator. Free, no account needed, no tracking.

Enter your machine and beans — get exact grind settings, dose, yield, water temp, and puck prep tips.

---

## Tech Stack

- **Frontend**: React + Vite (PWA)
- **Backend**: Vercel serverless functions
- **AI**: Anthropic Claude API
- **Hosting**: Vercel (free tier)

---

## Deploy in 4 Steps

### Step 1 — Get your Anthropic API key

1. Go to https://console.anthropic.com → API Keys → Create Key
2. Copy it (looks like `sk-ant-api03-...`)
3. Set a monthly spend limit in Console → Billing to avoid surprise bills

### Step 2 — Push to GitHub

```bash
cd espresso-coach
npm install
git init
git add .
git commit -m "Initial commit"
```

Create a repo at https://github.com/new and push to it.

### Step 3 — Deploy to Vercel

1. Go to https://vercel.com, sign up free with GitHub
2. Add New Project → import `espresso-coach` → Deploy

### Step 4 — Add environment variables

In Vercel → Settings → Environment Variables:

| Name | Value |
|------|-------|
| `ANTHROPIC_API_KEY` | `sk-ant-api03-...` |
| `VITE_APP_URL` | `https://your-project.vercel.app` |

Then Deployments → Redeploy.

---

## Custom Domain

1. Buy `espressocoach.app` (~$12/yr) from Namecheap or Cloudflare
2. Vercel → Settings → Domains → add your domain
3. Update `VITE_APP_URL` env var to your real domain and redeploy

---

## PWA — Add to Home Screen

On iPhone: open site in Safari → Share → "Add to Home Screen". Installs like a native app.

Add these icon files to `/public/` before launch (generate free at https://favicon.io):
- `icons/icon-192.png` (192×192)
- `icons/icon-512.png` (512×512)
- `apple-touch-icon.png` (180×180)
- `favicon.ico`

---

## Running costs

Only cost is Anthropic API usage (~$0.002/lookup):

| Monthly lookups | Est. cost |
|---|---|
| 1,000 | ~$2 |
| 10,000 | ~$20 |
| 50,000 | ~$100 |

Rate limiting is built in: 20 lookups per IP per day stops abuse without affecting real users.

---

## Local Development

```bash
npm install
cp .env.example .env   # fill in ANTHROPIC_API_KEY
npm install -g vercel
vercel dev             # runs at http://localhost:3000
```

---

## Project Structure

```
espresso-coach/
├── api/
│   └── lookup-bean.js    ← Anthropic proxy + rate limiting
├── src/
│   ├── main.jsx
│   └── App.jsx           ← All UI and logic
├── public/
│   ├── privacy.html      ← Privacy policy
│   └── icons/            ← PWA icons (add these)
├── index.html
├── vite.config.js
├── vercel.json
├── .env.example
└── package.json
```

---

## Troubleshooting

**Bean lookup fails** → Check `ANTHROPIC_API_KEY` is set in Vercel env vars and redeployed.

**Shot log disappeared** → Shot history lives in localStorage. Clearing browser data removes it — known limitation of the no-account approach.

**PWA not installing** → Requires HTTPS. Works on Vercel automatically, not on localhost.
