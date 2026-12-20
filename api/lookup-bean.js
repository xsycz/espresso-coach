// api/lookup-bean.js
// Proxies bean lookup requests to Anthropic API.
// Applies simple IP-based rate limiting: 20 lookups per IP per day.

const rateLimitMap = new Map();
const RATE_LIMIT   = 20;
const WINDOW_MS    = 24 * 60 * 60 * 1000;

function checkRateLimit(ip) {
  const now   = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: RATE_LIMIT - 1 };
  }
  if (entry.count >= RATE_LIMIT) return { allowed: false, remaining: 0 };
  entry.count++;
  return { allowed: true, remaining: RATE_LIMIT - entry.count };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || "unknown";
  const { allowed, remaining } = checkRateLimit(ip);
  if (!allowed) return res.status(429).json({ error: "Daily lookup limit reached. Please try again tomorrow." });
  res.setHeader("X-RateLimit-Remaining", remaining);

  const { query } = req.body;
  if (!query || typeof query !== "string" || query.trim().length < 3)
    return res.status(400).json({ error: "Invalid query" });

  const sanitized = query.trim().replace(/[\x00-\x1F\x7F]/g, "").slice(0, 200);

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "anthropic-version": "2023-06-01",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1000,
        system: `You help home baristas dial in espresso. Given a coffee name or roaster + coffee, find what you know about it (roaster, origin, process, roast level, tasting notes) and suggest a starting espresso recipe for a home machine.
Return ONLY a JSON object with these exact fields:
{
  "found": boolean (false if you cannot identify this exact coffee),
  "name": string,
  "roaster": string,
  "origin": string,
  "process": string,
  "roast": string (one of: light, medium, dark; medium-light counts as light, medium-dark as dark),
  "notes": string[],
  "dose": number (grams),
  "ratio": number (e.g. 2 for 1:2),
  "timeMin": number (seconds),
  "timeMax": number (seconds),
  "tempC": number or null,
  "advice": string (two short plain sentences),
  "sources": []
}
Never invent facts: use an empty string for anything unknown. No markdown, no explanation.`,
        messages: [{ role: "user", content: `Look up this coffee bean: "${sanitized}"` }],
      }),
    });

    if (!response.ok) return res.status(502).json({ error: "Bean lookup service unavailable. Please try again." });

    const data  = await response.json();
    const raw   = data.content?.find((b) => b.type === "text")?.text || "";
    if (!raw) return res.status(502).json({ error: "Empty response from lookup service." });

    let parsed;
    try { parsed = JSON.parse(raw.trim()); }
    catch {
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) return res.status(502).json({ error: "Could not parse bean data." });
      parsed = JSON.parse(match[0]);
    }

    return res.status(200).json(parsed);
  } catch (err) {
    console.error("Lookup error:", err);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
