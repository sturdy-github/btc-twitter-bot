# ₿ Bitcoin Twitter Bot

Posts a daily AI-generated Bitcoin price update tweet automatically.
Powered by **Claude AI** + **CoinGecko** + **Twitter API**.
Runs free on Railway or Render.

---

## 🔑 Step 1 — Get Twitter API Keys

1. Go to https://developer.twitter.com
2. Sign in with your Twitter/X account
3. Click **"Sign up for Free Account"**
4. Fill in the use case form (say: "Automated Bitcoin price updates bot")
5. Once approved, go to your **Dashboard → Projects & Apps → New App**
6. Under **"User authentication settings"**, enable:
   - Read and Write permissions
   - App type: Web App
7. Go to **"Keys and Tokens"** tab and copy:
   - API Key & Secret
   - Access Token & Secret (generate under "Authentication Tokens")

---

## 🤖 Step 2 — Get Anthropic API Key

1. Go to https://console.anthropic.com
2. Sign in / create account
3. Go to **API Keys → Create Key**
4. Copy the key (starts with `sk-ant-...`)

---

## 🚀 Step 3 — Deploy to Railway (Free)

### Option A: Railway (recommended)

1. Go to https://railway.app and sign up with GitHub
2. Click **"New Project" → "Deploy from GitHub repo"**
3. Push this folder to a GitHub repo first:
   ```
   git init
   git add .
   git commit -m "btc bot"
   gh repo create btc-twitter-bot --public --push
   ```
4. Select your repo in Railway
5. Go to **Variables** tab and add all keys from `.env.example`
6. Set `RUN_ON_START=true` to test immediately
7. Railway auto-deploys — your bot is live!

### Option B: Render (also free)

1. Go to https://render.com and sign up
2. Click **"New" → "Background Worker"**
3. Connect your GitHub repo
4. Set Build Command: `npm install`
5. Set Start Command: `npm start`
6. Add environment variables in the **Environment** tab
7. Deploy!

---

## ⚙️ Configuration

| Variable | Description | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic key | required |
| `TWITTER_API_KEY` | Twitter app key | required |
| `TWITTER_API_SECRET` | Twitter app secret | required |
| `TWITTER_ACCESS_TOKEN` | Twitter access token | required |
| `TWITTER_ACCESS_SECRET` | Twitter access secret | required |
| `CRON_SCHEDULE` | When to post (cron syntax) | `0 9 * * *` (9am UTC) |
| `RUN_ON_START` | Post immediately on deploy | `false` |

### Cron schedule examples
- `0 9 * * *` — Every day at 9:00 AM UTC
- `0 14 * * *` — Every day at 2:00 PM UTC
- `0 9 * * 1-5` — Weekdays only at 9:00 AM UTC

---

## 🧪 Test Locally

```bash
npm install
cp .env.example .env
# Fill in your keys in .env
RUN_ON_START=true npm start
```

---

## 📁 Files

- `bot.js` — Main bot logic
- `package.json` — Dependencies
- `.env.example` — Environment variable template
