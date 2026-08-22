// src/components/ContentTab.jsx
import { useState } from "react";
import { callGemini } from "../hooks/useApi.js";

const PLATFORMS = ["Instagram", "TikTok", "Pinterest", "LinkedIn", "YouTube", "Facebook"];

export default function ContentTab({ mood }) {
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [ideas, setIdeas] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔥 safer JSON extractor (fixes your crash)
const safeParseJSON = (text) => {
  if (!text) return null;

  try {
    let cleaned = text
      .replace(/```json|```/g, "")
      .trim();

    // extract JSON block safely
    const first = cleaned.indexOf("[");
    const last = cleaned.lastIndexOf("]");

    if (first === -1 || last === -1) return null;

    cleaned = cleaned.slice(first, last + 1);

    const parsed = JSON.parse(cleaned);

    if (!Array.isArray(parsed)) return null;

    // 🔥 ensure structure integrity
    return parsed.filter(
      (x) =>
        x &&
        typeof x.title === "string" &&
        typeof x.caption === "string" &&
        typeof x.tip === "string"
    );
  } catch (err) {
    console.warn("JSON parse failed:", text);
    return null;
  }
};
  const generate = async () => {
    if (!niche.trim() || loading) return;

    setLoading(true);
    setIdeas([]);

    try {
      const moodHint = mood
        ? ` Their brand vibe is "${mood.label}" (${mood.desc}).`
        : "";

      const data = await callGemini({
        system:
          `You are Queen Royal, a premium content strategist for women entrepreneurs using AI avatars. ` +
          `Generate 8 specific, creative content ideas. ` +
          `Format STRICTLY as JSON array only: ` +
          `[{"title":"...", "caption":"...", "tip":"..."}] ` +
          `NO explanation, NO markdown, ONLY JSON.`,

        messages: [
          {
            role: "user",
            content: `Niche: ${niche}\nPlatform: ${platform}${moodHint}`,
          },
        ],

        max_tokens: 4096,
      });

      const text = data?.content?.[0]?.text || "[]";

      const parsed = safeParseJSON(text);

      setIdeas(
        parsed && Array.isArray(parsed)
          ? parsed
          : [
              {
                title: "Parsing error",
                caption: "Model returned invalid JSON. Try again.",
                tip: "💜",
              },
            ]
      );
    } catch (err) {
      console.error(err);

      setIdeas([
        {
          title: "Something went wrong",
          caption: "Please try again in a moment.",
          tip: "💜",
        },
      ]);
    }

    setLoading(false);
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      <p style={{ color: "#9d70c0", fontSize: 12, margin: "0 0 14px", lineHeight: 1.6 }}>
        💡 Tell me your niche and platform — I'll generate 8 content ideas using your AI avatar.
      </p>

      <label style={{
        display: "block",
        color: "#c9a0dc",
        fontSize: 10.5,
        marginBottom: 4,
        letterSpacing: "0.07em",
        textTransform: "uppercase",
      }}>
        Your Niche
      </label>

      <input
        value={niche}
        onChange={(e) => setNiche(e.target.value)}
        placeholder="e.g. life coaching, natural hair, online business, fitness…"
        style={{
          width: "100%",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(240,208,128,0.18)",
          borderRadius: 9,
          color: "#e0ccf5",
          fontSize: 13,
          fontFamily: "Georgia,serif",
          padding: "10px 13px",
          outline: "none",
          boxSizing: "border-box",
          marginBottom: 12,
        }}
      />

      <label style={{
        display: "block",
        color: "#c9a0dc",
        fontSize: 10.5,
        marginBottom: 6,
        letterSpacing: "0.07em",
        textTransform: "uppercase",
      }}>
        Platform
      </label>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginBottom: 14 }}>
        {PLATFORMS.map((p) => (
          <button
            key={p}
            onClick={() => setPlatform(p)}
            style={{
              padding: "7px 14px",
              background:
                platform === p ? "rgba(240,208,128,0.15)" : "rgba(255,255,255,0.04)",
              border: `1px solid ${
                platform === p ? "rgba(240,208,128,0.5)" : "rgba(255,255,255,0.1)"
              }`,
              borderRadius: 18,
              color: platform === p ? "#f0d080" : "#7a5595",
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "Georgia,serif",
              transition: "all 0.2s",
            }}
          >
            {p}
          </button>
        ))}
      </div>

      <button
        onClick={generate}
        disabled={!niche.trim() || loading}
        style={{
          width: "100%",
          padding: "12px",
          background:
            niche.trim() && !loading
              ? "linear-gradient(135deg,#f0d080,#c9a0dc)"
              : "rgba(255,255,255,0.08)",
          border: "none",
          borderRadius: 12,
          color: niche.trim() && !loading ? "#1a0025" : "#555",
          fontSize: 13.5,
          fontWeight: "bold",
          fontFamily: "Georgia,serif",
          cursor: niche.trim() && !loading ? "pointer" : "default",
        }}
      >
        {loading ? "✨ Generating ideas…" : "💡 Generate Content Ideas"}
      </button>

      {loading && (
        <div style={{ textAlign: "center", padding: "28px 0", color: "#9d70c0", fontSize: 13 }}>
          ✨ Cooking up your content plan…
        </div>
      )}

      {ideas.length > 0 && !loading && (
        <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 10 }}>
          {ideas.map((idea, i) => (
            <div
              key={i}
              style={{
                padding: "13px 15px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(240,208,128,0.15)",
                borderRadius: 12,
              }}
            >
              <div style={{ color: "#f0d080", fontSize: 13, fontWeight: "bold" }}>
                💡 {idea.title}
              </div>

              <div style={{ color: "#ddc8f5", fontSize: 12.5, fontStyle: "italic" }}>
                "{idea.caption}"
              </div>

              <div style={{ color: "#7a5595", fontSize: 11.5 }}>
                ✦ {idea.tip}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}