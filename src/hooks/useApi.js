// src/hooks/useApi.js
// Central fetch helper — all Claude calls go through our serverless proxy.
// The proxy at /api/claude injects the API key and enforces rate limiting.

const PROXY_URL = "/api/gemini";

/**
 * Call the Claude API through the backend proxy.
 * Accepts the same body shape as the Anthropic /v1/messages endpoint.
 */
export async function callGemini(body, signal) {
  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    // Surface the error message from the proxy or Anthropic
    const msg =
      data?.error?.message ||
      (res.status === 429
        ? "Too many requests — wait a minute and try again, queen. 💜"
        : `API error ${res.status}`);
    throw new Error(msg);
  }

  return data;
}

/**
 * Client-side rate limiter (secondary guard, primary is server-side).
 * Prevents users from hammering the button before the server responds.
 */
export const rateLimiter = {
  calls: [],
  maxCalls: 10,
  windowMs: 60000,
  check() {
    const now = Date.now();
    this.calls = this.calls.filter((t) => now - t < this.windowMs);
    if (this.calls.length >= this.maxCalls) return false;
    this.calls.push(now);
    return true;
  },
};

/** Trim conversation history to last 20 messages (prevents token overflow). */
export function trimHistory(msgs) {
  if (msgs.length <= 20) return msgs;
  return [msgs[0], ...msgs.slice(-19)];
}
