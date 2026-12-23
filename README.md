# Espresso Coach ☕

Espresso dial-in tool. Free, no account needed, no tracking.

Set your machine (and grinder), pick your beans, get a starting grind, dose and yield, then rate each shot to get the next adjustment. Shot log is saved on the device.

---

## Tech Stack

- **Frontend**: one static page, `public/index.html` (no build step)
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

### Step 5 — Turn on the lasting daily limit

In Vercel, open the project → Storage → create an **Upstash Redis** database (free plan) and connect it to this project. It adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` by itself.

Then Deployments → Redeploy. Without this step the lookup still works, but its daily limits reset whenever the server restarts.

---

## Custom Domain

1. Buy `espressocoach.app` (~$12/yr) from Namecheap or Cloudflare
2. Vercel → Settings → Domains → add your domain

---

## Running costs

Only cost is Anthropic API usage. Each lookup does 1 or 2 web searches ($10 per 1,000 searches) plus tokens to read the results ([prices](https://platform.claude.com/docs/en/about-claude/pricing)). Expect roughly $0.05 to $0.12 per lookup with Claude Sonnet 4.6. This is an estimate: the real usage of each lookup is written to the Vercel function log as "Lookup usage".

Limits per day: 20 lookups per visitor and 100 for the whole site. Both are set at the top of `api/lookup-bean.js`.

---

## Local Development

```bash
cp .env.example .env   # fill in ANTHROPIC_API_KEY
npm install -g vercel
vercel dev             # runs at http://localhost:3000
```

---

## Project Structure

```
espresso-coach/
├── api/
│   └── lookup-bean.js    ← web search lookup + daily limits
├── public/
│   ├── index.html        ← the whole app (machines, dial-in logic, shot log)
│   └── privacy.html
└── vercel.json
```

Machine and grinder presets live in the `MACHINES` and `GRINDERS` arrays near the top of the script in `public/index.html`.
