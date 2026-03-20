import Anthropic from "@anthropic-ai/sdk";
import { TwitterApi } from "twitter-api-v2";
import cron from "node-cron";
import fetch from "node-fetch";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const twitter = new TwitterApi({
  appKey: process.env.TWITTER_API_KEY,
  appSecret: process.env.TWITTER_API_SECRET,
  accessToken: process.env.TWITTER_ACCESS_TOKEN,
  accessSecret: process.env.TWITTER_ACCESS_SECRET,
});

async function getBitcoinData() {
  const res = await fetch(
    "https://api.coingecko.com/api/v3/coins/bitcoin?localization=false&tickers=false&community_data=false&developer_data=false"
  );
  if (!res.ok) throw new Error(`CoinGecko error: ${res.status}`);
  const data = await res.json();
  const m = data.market_data;
  return {
    price: m.current_price.usd,
    change24h: m.price_change_percentage_24h,
    change7d: m.price_change_percentage_7d,
    high24h: m.high_24h.usd,
    low24h: m.low_24h.usd,
    volume: m.total_volume.usd,
    marketCap: m.market_cap.usd,
    ath: m.ath.usd,
    athChange: m.ath_change_percentage.usd,
  };
}

function formatLarge(n) {
  if (n >= 1e12) return `$${(n / 1e12).toFixed(2)}T`;
  if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
  return `$${n.toLocaleString()}`;
}

async function generateTweet(btc) {
  const prompt = `You are a crypto analyst. Write a punchy, engaging daily Bitcoin tweet for today.

Bitcoin stats:
- Price: $${btc.price.toLocaleString()}
- 24h Change: ${btc.change24h.toFixed(2)}%
- 7d Change: ${btc.change7d.toFixed(2)}%
- 24h High: $${btc.high24h.toLocaleString()}
- 24h Low: $${btc.low24h.toLocaleString()}
- Volume: ${formatLarge(btc.volume)}
- Market Cap: ${formatLarge(btc.marketCap)}
- ATH: $${btc.ath.toLocaleString()} (${btc.athChange.toFixed(1)}% from ATH)

Rules:
- Max 240 characters
- Include price, % change, and a short insight
- Use emojis: ₿ 📈 📉 🔥 🚀 💎
- Include hashtags: #Bitcoin #BTC #Crypto
- Sound like a real analyst, not a bot
- Today: ${new Date().toDateString()}

Return ONLY the tweet text, nothing else.`;

  const msg = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [{ role: "user", content: prompt }],
  });
  return msg.content[0].text.trim();
}

async function runBot() {
  console.log(`\n[${new Date().toISOString()}] Running Bitcoin Tweet Bot...`);
  try {
    console.log("  Fetching Bitcoin data...");
    const btc = await getBitcoinData();
    console.log(`  BTC: $${btc.price.toLocaleString()} (${btc.change24h.toFixed(2)}%)`);

    console.log("  Generating tweet with Claude...");
    const tweet = await generateTweet(btc);
    console.log(`  Tweet (${tweet.length} chars):\n  "${tweet}"`);

    console.log("  Posting to Twitter...");
    const result = await twitter.v2.tweet(tweet);
    console.log(`  ✅ Posted! Tweet ID: ${result.data.id}`);
    console.log(`  URL: https://twitter.com/i/web/status/${result.data.id}`);
  } catch (err) {
    console.error("  ❌ Error:", err.message);
  }
}

// Schedule: every day at 9:00 AM UTC
const SCHEDULE = process.env.CRON_SCHEDULE || "0 9 * * *";
console.log(`Bitcoin Tweet Bot started.`);
console.log(`Schedule: ${SCHEDULE} (UTC)`);
console.log(`Next run: ${new Date().toISOString()}`);

// Run immediately on startup if RUN_ON_START is set
if (process.env.RUN_ON_START === "true") {
  runBot();
}

cron.schedule(SCHEDULE, runBot, { timezone: "UTC" });
