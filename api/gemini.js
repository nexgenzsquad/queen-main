import dotenv from "dotenv";

dotenv.config();

const GOOGLE_API_KEY = process.env.GOOGLE_API_KEY;
const GEMINI_MODEL = "gemini-2.5-flash";
const GEMINI_BASE_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

// ====================
// Rate Limiter
// ====================

const rateLimitMap = new Map();

const RATE_LIMIT = 10;
const RATE_WINDOW = 60  * 1000; // 

function getRateLimitKey(req) {
  return (
    req.headers["x-forwarded-for"] ||
    req.socket?.remoteAddress ||
    "unknown"
  )
    .toString()
    .split(",")[0]
    .trim();
}

function checkRateLimit(ip) {
  const now = Date.now();

  const entry = rateLimitMap.get(ip) || {
    calls: [],
  };

  entry.calls = entry.calls.filter(
    (time) => now - time < RATE_WINDOW
  );

  if (entry.calls.length >= RATE_LIMIT) {
    rateLimitMap.set(ip, entry);
    return false;
  }

  entry.calls.push(now);
  rateLimitMap.set(ip, entry);

  return true;
}

// ====================
// Convert Anthropic Body -> Gemini
// ====================

function toGeminiBody(body) {
const {
  system,
  messages = [],
  max_tokens,
  responseMimeType,
} = body;

  const contents = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      {
        text:
          typeof m.content === "string"
            ? m.content
            : m.content
                .map((b) => b.text || "")
                .join(""),
      },
    ],
  }));

 const geminiBody = {
  contents,
  generationConfig: {
    maxOutputTokens: max_tokens || 4096,
    ...(responseMimeType
      ? { responseMimeType }
      : {}),
  },
};

  if (system) {
    geminiBody.systemInstruction = {
      parts: [{ text: system }],
    };
  }

  return geminiBody;
}

// ====================
// Convert Gemini -> Anthropic
// ====================

function toAnthropicResponse(data) {
  const text =
    data?.candidates?.[0]?.content?.parts
      ?.map((p) => p.text || "")
      .join("") || "";

  return {
    id: "msg_" + Date.now(),
    type: "message",
    role: "assistant",
    model: GEMINI_MODEL,
    content: [
      {
        type: "text",
        text,
      },
    ],
    stop_reason: "end_turn",
  };
}

// ====================
// Vercel Function
// ====================

export default async function handler(req, res) {

  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "POST, OPTIONS"
  );
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: {
        message: "Method Not Allowed",
      },
    });
  }

  const ip = getRateLimitKey(req);

  if (!checkRateLimit(ip)) {
    return res.status(429).json({
      error: {
        message:
          "Rate limit exceeded. Please wait one hour.",
      },
    });
  }

  try {

    if (!GOOGLE_API_KEY) {
      return res.status(500).json({
        error: {
          message: "GOOGLE_API_KEY missing.",
        },
      });
    }

    const geminiBody = toGeminiBody(req.body);

    const response = await fetch(
      `${GEMINI_BASE_URL}?key=${GOOGLE_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(geminiBody),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: {
          message:
            data?.error?.message ||
            "Gemini request failed.",
        },
      });
    }

    return res
      .status(200)
      .json(toAnthropicResponse(data));

  } catch (err) {
    console.error(err);

    return res.status(500).json({
      error: {
        message: err.message,
      },
    });
  }
}