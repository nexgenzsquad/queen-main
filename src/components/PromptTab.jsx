// src/components/PromptTab.jsx
import { useState } from "react";
import { callGemini } from "../hooks/useApi.js";

const FIELDS = [
  { key: "skinTone",  label: "Skin Tone",       placeholder: "e.g. deep brown, caramel, golden beige, fair…" },
  { key: "hairStyle", label: "Hair Style",       placeholder: "e.g. long locs, natural afro, sleek bob, braids…" },
  { key: "outfit",    label: "Outfit & Style",   placeholder: "e.g. gold blazer, floral dress, all-black CEO look…" },
  { key: "vibe",      label: "Vibe & Mood",      placeholder: "e.g. confident, soft & glam, powerful, peaceful…" },
  { key: "background",label: "Background",       placeholder: "e.g. soft studio, luxury office, floral garden…" },
  { key: "extra",     label: "Extra Details",    placeholder: "e.g. jewelry, age, expression, lighting style…" },
];

export default function PromptTab({ onUsePrompt, setTab, onSavePrompt }) {
  const [form, setForm] = useState({
    skinTone: "", hairStyle: "", outfit: "", vibe: "", background: "", extra: "",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

const generate = async () => {
  setLoading(true);
  setResult("");

  try {
    const data = await callGemini({
      system:
        "You are Queen Royal, an expert AI image prompt writer. Generate ONE detailed ready-to-use image generation prompt. Include: subject, style, lighting, mood, technical quality. Output ONLY the prompt — no intro, no quotes, no explanation.",

      messages: [
        {
          role: "user",
          content:
            `Skin tone: ${form.skinTone || "not specified"}\n` +
            `Hair: ${form.hairStyle || "not specified"}\n` +
            `Outfit: ${form.outfit || "not specified"}\n` +
            `Vibe: ${form.vibe || "not specified"}\n` +
            `Background: ${form.background || "not specified"}\n` +
            `Extras: ${form.extra || "none"}`,
        },
      ],

      max_tokens: 500,
    });

    const text = data?.content?.[0]?.text?.trim() || "";

    setResult(text);
  } catch (err) {
    setResult(
      err.message || "Something went wrong — try again in a moment. 💜"
    );
  }

  setLoading(false);
};
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      <p style={{ color: "#9d70c0", fontSize: 12, margin: "0 0 14px", lineHeight: 1.6 }}>
        👑 Fill in the details and I'll write you a powerful, ready-to-use image prompt.
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label
              style={{
                display: "block",
                color: "#c9a0dc",
                fontSize: 10.5,
                marginBottom: 4,
                letterSpacing: "0.07em",
                textTransform: "uppercase",
              }}
            >
              {f.label}
            </label>
            <input
              value={form[f.key]}
              onChange={(e) => set(f.key, e.target.value)}
              placeholder={f.placeholder}
              style={{
                width: "100%",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(240,208,128,0.18)",
                borderRadius: 9,
                color: "#e0ccf5",
                fontSize: 13,
                fontFamily: "Georgia,serif",
                padding: "9px 12px",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
        ))}
      </div>

      <button
        onClick={generate}
        disabled={loading}
        style={{
          width: "100%",
          marginTop: 14,
          padding: "12px",
          background: "linear-gradient(135deg,#f0d080,#c9a0dc)",
          border: "none",
          borderRadius: 12,
          color: "#1a0025",
          fontSize: 13.5,
          fontWeight: "bold",
          fontFamily: "Georgia,serif",
          cursor: "pointer",
          letterSpacing: "0.04em",
        }}
      >
        {loading ? "✨ Writing your prompt…" : "✦ Generate My Prompt"}
      </button>

      {result && (
        <div style={{ marginTop: 14 }}>
          <div
            style={{
              padding: "14px",
              background: "rgba(240,208,128,0.07)",
              border: "1px solid rgba(240,208,128,0.22)",
              borderRadius: 12,
              color: "#e8d5c0",
              fontSize: 13,
              lineHeight: 1.75,
              fontStyle: "italic",
            }}
          >
            {result}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 9 }}>
            <button
              onClick={() => navigator.clipboard?.writeText(result)}
              style={{
                flex: 1,
                padding: "9px",
                background: "rgba(240,208,128,0.08)",
                border: "1px solid rgba(240,208,128,0.25)",
                borderRadius: 9,
                color: "#f0d080",
                fontSize: 11.5,
                cursor: "pointer",
                fontFamily: "Georgia,serif",
              }}
            >
              📋 Copy
            </button>
            <button
              onClick={() => {
                onSavePrompt(result);
                setSaved(true);
                setTimeout(() => setSaved(false), 1500);
              }}
              style={{
                flex: 1,
                padding: "9px",
                background: "rgba(240,208,128,0.08)",
                border: "1px solid rgba(240,208,128,0.25)",
                borderRadius: 9,
                color: "#f0d080",
                fontSize: 11.5,
                cursor: "pointer",
                fontFamily: "Georgia,serif",
              }}
            >
              {saved ? "✓ Saved!" : "⭐ Save Prompt"}
            </button>
            <button
              onClick={() => { onUsePrompt(result); setTab("image"); }}
              style={{
                flex: 1,
                padding: "9px",
                background: "rgba(200,100,255,0.1)",
                border: "1px solid rgba(200,100,255,0.3)",
                borderRadius: 9,
                color: "#c9a0dc",
                fontSize: 11.5,
                cursor: "pointer",
                fontFamily: "Georgia,serif",
              }}
            >
              🖼️ Generate →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
