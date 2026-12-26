// Enable only after configuring host-level rate limits and a spending cap.
const requests = new Map();
const windowMs = 60000;
function json(body, status = 200, extra = {}) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store", ...extra } });
}
function limited(request) {
  // Best-effort per-instance protection. The host must enforce a shared limit.
  const ip = (request.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const now = Date.now();
  for (const [key, entry] of requests) if (now - entry.start >= windowMs) requests.delete(key);
  const entry = requests.get(ip) || { start: now, count: 0 };
  if (entry.count >= 10 || (!requests.has(ip) && requests.size >= 1000)) return true;
  entry.count++; requests.set(ip, entry); return false;
}
async function readBody(request) {
  if (!request.body) throw new Error("Missing body");
  const reader = request.body.getReader(), chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) { await reader.cancel(); throw new Error("Body too large"); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size); let offset = 0;
  chunks.forEach(chunk => { bytes.set(chunk, offset); offset += chunk.length; });
  return JSON.parse(new TextDecoder().decode(bytes));
}
export default {
  async fetch(request) {
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405, { Allow: "POST" });
    let body;
    try { body = await readBody(request); }
    catch { return json({ error: "Invalid request." }, 400); }
    const message = typeof body?.message === "string" ? body.message.trim() : "";
    if (!message || message.length > 500) return json({ error: "Enter 1–500 characters." }, 400);
    if (process.env.ENABLE_AI_CHAT !== "true" || !process.env.ANTHROPIC_API_KEY || !process.env.ANTHROPIC_MODEL)
      return json({ error: "Chat is not configured." }, 503);
    if (limited(request)) return json({ error: "Too many requests." }, 429, { "Retry-After": "60" });
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-api-key": process.env.ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01" },
        body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL, max_tokens: 180,
          system: "You are a friendly study helper for a task app. Give concise, practical study advice in at most three sentences.",
          messages: [{ role: "user", content: message }] }),
        signal: AbortSignal.timeout(20000)
      });
      if (!response.ok) return json({ error: "Helper unavailable." }, 502);
      const data = await response.json();
      const reply = Array.isArray(data.content) ? data.content.filter(block => block.type === "text")
        .map(block => block.text).join("\n").trim() : "";
      return reply ? json({ reply }) : json({ error: "Helper unavailable." }, 502);
    } catch { return json({ error: "Helper unavailable." }, 502); }
  }
};
