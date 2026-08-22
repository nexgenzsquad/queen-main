// src/components/LeonardoTab.jsx
import { useState } from "react";
import { callGemini, rateLimiter } from "../hooks/useApi";

export default function LeonardoTab({ savedPrompts, onSavePrompt }) {
  const [prompt, setPrompt] = useState("");
  const [refPreview, setRefPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState("");

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setRefPreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  // Use Gemini (via proxy) to enhance / refine the user's prompt
const enhancePrompt = async () => {
  if (!prompt.trim() || loading) return;

  if (!rateLimiter.check()) {
    setError("Too many requests — wait a moment and try again. 💜");
    return;
  }

  setLoading(true);
  setError("");
  setEnhancedPrompt("");

  try {
    const data = await callGemini({
      system:
        "You are an expert AI image prompt engineer specializing in photorealistic avatar generation for Leonardo AI.",

      messages: [
        {
          role: "user",
          content: `Take the user's avatar description below and rewrite it into a detailed, vivid Leonardo AI prompt that will produce a stunning, photorealistic portrait.

Include lighting, style, camera details, and mood.

Keep it under 200 words.

User description:
"${prompt}"

Return ONLY the improved prompt, nothing else.`,
        },
      ],

      max_tokens: 500,
    });

    const text = data?.content?.[0]?.text?.trim() || "";

    if (!text) {
      throw new Error("No response from Gemini — try again.");
    }

    setEnhancedPrompt(text);
  } catch (e) {
    setError(e.message || "Something went wrong. Try again. 💜");
  }

  setLoading(false);
};

const activePrompt = enhancedPrompt || prompt;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      {/* Header */}
      <div
        style={{
          padding: "14px",
          background: "rgba(96,192,255,0.06)",
          border: "1px solid rgba(96,192,255,0.2)",
          borderRadius: 12,
          marginBottom: 16,
        }}
      >
        <div style={{ color: "#60c0ff", fontSize: 13, fontWeight: "bold", marginBottom: 6 }}>
          🎨 Generate with Leonardo AI
        </div>
        <div style={{ color: "#9d70c0", fontSize: 12, lineHeight: 1.7 }}>
          Write your avatar description below. Optionally let <strong style={{ color: "#c9a0dc" }}>Gemini AI</strong> enhance
          your prompt for better results, then open Leonardo AI to generate. 👑
        </div>
      </div>

      {/* Reference photo */}
      <label
        style={{
          display: "block",
          color: "#c9a0dc",
          fontSize: 10.5,
          marginBottom: 8,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
        }}
      >
        📸 Reference Photo (optional)
      </label>

      {refPreview && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            marginBottom: 10,
            padding: "8px 12px",
            background: "rgba(96,192,255,0.06)",
            border: "1px solid rgba(96,192,255,0.2)",
            borderRadius: 10,
          }}
        >
          <img
            src={refPreview}
            alt="Reference"
            style={{
              width: 52,
              height: 52,
              borderRadius: 8,
              objectFit: "cover",
              border: "1px solid rgba(96,192,255,0.3)",
            }}
          />
          <div>
            <div style={{ color: "#60c0ff", fontSize: 12 }}>✓ Photo uploaded!</div>
            <div style={{ color: "#7a5595", fontSize: 11 }}>Looking great, queen 👑</div>
          </div>
        </div>
      )}

      <input
        type="file"
        accept="image/*"
        onChange={handleFile}
        style={{
          display: "block",
          width: "100%",
          marginBottom: 12,
          color: "#c9a0dc",
          fontSize: 13,
          fontFamily: "Georgia,serif",
          background: "rgba(96,192,255,0.05)",
          border: "1px solid rgba(96,192,255,0.3)",
          borderRadius: 10,
          padding: "12px",
          cursor: "pointer",
          boxSizing: "border-box",
        }}
      />

      {/* Saved prompts chips */}
      {savedPrompts.length > 0 && (
        <div style={{ marginBottom: 7, display: "flex", flexWrap: "wrap", gap: 5 }}>
          {savedPrompts.slice(0, 3).map((sp, i) => (
            <button
              key={i}
              onClick={() => { setPrompt(sp); setEnhancedPrompt(""); }}
              style={{
                background: "rgba(240,208,128,0.06)",
                border: "1px solid rgba(240,208,128,0.18)",
                borderRadius: 14,
                color: "#d4b060",
                fontSize: 10.5,
                padding: "4px 10px",
                cursor: "pointer",
                fontFamily: "Georgia,serif",
                maxWidth: 160,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              ⭐ {sp.slice(0, 22)}…
            </button>
          ))}
        </div>
      )}

      {/* Prompt label */}
      <label
        style={{
          display: "block",
          color: "#c9a0dc",
          fontSize: 10.5,
          marginBottom: 5,
          letterSpacing: "0.07em",
          textTransform: "uppercase",
        }}
      >
        Your Prompt
      </label>

      <textarea
        value={prompt}
        onChange={(e) => { setPrompt(e.target.value); setEnhancedPrompt(""); }}
        placeholder="Describe your avatar — skin tone, hair, style, vibe, outfit…"
        rows={4}
        style={{
          width: "100%",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(240,208,128,0.18)",
          borderRadius: 10,
          color: "#e0ccf5",
          fontSize: 13,
          fontFamily: "Georgia,serif",
          padding: "11px 13px",
          resize: "vertical",
          outline: "none",
          lineHeight: 1.7,
          boxSizing: "border-box",
          marginBottom: 10,
        }}
      />

      {/* Gemini enhance button */}
      {prompt.trim() && (
        <button
          onClick={enhancePrompt}
          disabled={loading}
          style={{
            width: "100%",
            marginBottom: 8,
            padding: "12px",
            background: loading
              ? "rgba(255,255,255,0.05)"
              : "linear-gradient(135deg,rgba(96,192,255,0.15),rgba(201,160,220,0.15))",
            border: "1px solid rgba(96,192,255,0.3)",
            borderRadius: 11,
            color: loading ? "#555" : "#60c0ff",
            fontSize: 13,
            fontFamily: "Georgia,serif",
            cursor: loading ? "default" : "pointer",
            transition: "all 0.2s",
          }}
        >
          {loading ? "✨ Gemini is enhancing your prompt…" : "✨ Enhance Prompt with Gemini AI"}
        </button>
      )}

      {/* Enhanced prompt preview */}
      {enhancedPrompt && (
        <div
          style={{
            marginBottom: 10,
            padding: "12px 14px",
            background: "rgba(96,192,255,0.05)",
            border: "1px solid rgba(96,192,255,0.25)",
            borderRadius: 10,
          }}
        >
          <div style={{ color: "#60c0ff", fontSize: 11, marginBottom: 6, fontWeight: "bold" }}>
            ✦ Gemini-Enhanced Prompt
          </div>
          <div style={{ color: "#e0ccf5", fontSize: 12, lineHeight: 1.7 }}>
            {enhancedPrompt}
          </div>
        </div>
      )}

      {/* Copy prompt */}
      {activePrompt.trim() && (
        <button
          onClick={() => navigator.clipboard?.writeText(activePrompt)}
          style={{
            width: "100%",
            marginBottom: 8,
            padding: "11px",
            background: "rgba(240,208,128,0.08)",
            border: "1px solid rgba(240,208,128,0.25)",
            borderRadius: 11,
            color: "#f0d080",
            fontSize: 13,
            fontFamily: "Georgia,serif",
            cursor: "pointer",
          }}
        >
          📋 Copy {enhancedPrompt ? "Enhanced" : "My"} Prompt
        </button>
      )}

      {/* Open Leonardo */}
      <a
        href="https://app.leonardo.ai/ai-generations"
        target="_blank"
        rel="noreferrer"
        style={{
          display: "block",
          width: "100%",
          padding: "13px",
          background: "linear-gradient(135deg,#60c0ff,#c9a0dc)",
          border: "none",
          borderRadius: 11,
          color: "#0a1428",
          fontSize: 13.5,
          fontWeight: "bold",
          fontFamily: "Georgia,serif",
          textAlign: "center",
          textDecoration: "none",
          boxSizing: "border-box",
        }}
      >
        🎨 Open Leonardo AI → Generate There
      </a>

      {/* Save prompt button */}
      {activePrompt.trim() && (
        <button
          onClick={() => {
            onSavePrompt(activePrompt);
            setSaved(true);
            setTimeout(() => setSaved(false), 1500);
          }}
          style={{
            width: "100%",
            marginTop: 8,
            padding: "11px",
            background: "rgba(240,208,128,0.06)",
            border: "1px solid rgba(240,208,128,0.2)",
            borderRadius: 11,
            color: "#d4b060",
            fontSize: 13,
            fontFamily: "Georgia,serif",
            cursor: "pointer",
          }}
        >
          {saved ? "✓ Saved!" : "⭐ Save This Prompt"}
        </button>
      )}

      {/* How to use */}
      <div
        style={{
          marginTop: 12,
          padding: "12px 14px",
          background: "rgba(96,192,255,0.06)",
          border: "1px solid rgba(96,192,255,0.2)",
          borderRadius: 10,
          color: "#9d70c0",
          fontSize: 12,
          lineHeight: 1.7,
        }}
      >
        <strong style={{ color: "#60c0ff" }}>How to use:</strong>
        <br />
        1. Describe your avatar below ✍️
        <br />
        2. Optionally tap <strong style={{ color: "#60c0ff" }}>Enhance</strong> — Gemini will supercharge your prompt
        <br />
        3. Copy the prompt 📋
        <br />
        4. Open Leonardo AI and paste it → Generate 🎨
        <br />
        5. Download your avatar and come back here! 👑
      </div>

      {/* Error */}
      {error && (
        <p style={{ color: "#ff8080", fontSize: 12, marginTop: 10 }}>{error}</p>
      )}
    </div>
  );
}