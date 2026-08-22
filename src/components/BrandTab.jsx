// src/components/BrandTab.jsx
import { useState } from "react";
import { callGemini } from "../hooks/useApi.js";
import { BRAND_PALETTES } from "../constants/index.js";

export default function BrandTab() {
  const [selected, setSelected] = useState(null);
  const [aiNiche, setAiNiche] = useState("");
  const [aiPalette, setAiPalette] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  const copy = (c) => {
    navigator.clipboard?.writeText(c);
    setCopied(c);
    setTimeout(() => setCopied(""), 1500);
  };

const generateAiPalette = async () => {
  if (!aiNiche.trim() || loading) return;

  setLoading(true);
  setAiPalette(null);

  try {
    const data = await callGemini({
      system: `You are Queen Royal, a premium brand color expert.

Generate a beautiful 5-color brand palette for the given niche.

Return ONLY valid JSON.

{
  "name":"Palette Name",
  "colors":["#hex1","#hex2","#hex3","#hex4","#hex5"],
  "description":"One sentence describing the palette."
}`,

      messages: [
        {
          role: "user",
          content: `Niche/brand: ${aiNiche}`,
        },
      ],

      max_tokens: 500,
    });

    const text = data?.content?.[0]?.text || "{}";

    setAiPalette(
      JSON.parse(
        text.replace(/```json|```/g, "").trim()
      )
    );
  } catch (err) {
    console.error(err);
  }

  setLoading(false);
};

  const palette = selected || aiPalette;

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      <p style={{ color: "#9d70c0", fontSize: 12, margin: "0 0 14px", lineHeight: 1.6 }}>
        🎨 Explore curated palettes or generate one custom for your brand.
      </p>

      {/* AI Generator */}
      <div
        style={{
          padding: "13px 14px",
          background: "rgba(240,208,128,0.05)",
          border: "1px solid rgba(240,208,128,0.2)",
          borderRadius: 12,
          marginBottom: 16,
        }}
      >
        <label
          style={{
            display: "block",
            color: "#f0d080",
            fontSize: 11,
            marginBottom: 6,
            letterSpacing: "0.07em",
            textTransform: "uppercase",
          }}
        >
          ✦ Generate My Brand Colors with AI
        </label>
        <div style={{ display: "flex", gap: 8 }}>
          <input
            value={aiNiche}
            onChange={(e) => setAiNiche(e.target.value)}
            placeholder="Describe your brand or niche…"
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(240,208,128,0.18)",
              borderRadius: 8,
              color: "#e0ccf5",
              fontSize: 12.5,
              fontFamily: "Georgia,serif",
              padding: "8px 12px",
              outline: "none",
            }}
            onKeyDown={(e) => e.key === "Enter" && generateAiPalette()}
          />
          <button
            onClick={generateAiPalette}
            disabled={!aiNiche.trim() || loading}
            style={{
              padding: "8px 14px",
              background: "linear-gradient(135deg,#f0d080,#c9a0dc)",
              border: "none",
              borderRadius: 8,
              color: "#1a0025",
              fontSize: 12,
              fontWeight: "bold",
              cursor: "pointer",
              fontFamily: "Georgia,serif",
              whiteSpace: "nowrap",
            }}
          >
            {loading ? "…" : "Generate"}
          </button>
        </div>

        {aiPalette && (
          <div style={{ marginTop: 12 }}>
            <div
              style={{ color: "#f0d080", fontSize: 12.5, fontWeight: "bold", marginBottom: 4 }}
            >
              ✨ {aiPalette.name}
            </div>
            <div
              style={{ color: "#9d70c0", fontSize: 11.5, marginBottom: 8, fontStyle: "italic" }}
            >
              {aiPalette.description}
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 8 }}>
              {aiPalette.colors?.map((c, i) => (
                <div
                  key={i}
                  onClick={() => copy(c)}
                  title={c}
                  style={{
                    flex: 1,
                    height: 36,
                    borderRadius: 8,
                    background: c,
                    cursor: "pointer",
                    border: copied === c ? "2px solid #fff" : "1px solid rgba(255,255,255,0.1)",
                    transition: "all 0.2s",
                  }}
                />
              ))}
            </div>
            <div style={{ display: "flex", gap: 5, flexWrap: "wrap" }}>
              {aiPalette.colors?.map((c, i) => (
                <span
                  key={i}
                  onClick={() => copy(c)}
                  style={{
                    fontSize: 10.5,
                    color: copied === c ? "#f0d080" : "#7a5595",
                    cursor: "pointer",
                    fontFamily: "monospace",
                  }}
                >
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Curated Palettes */}
      <p
        style={{
          color: "#7a5595",
          fontSize: 11,
          margin: "0 0 10px",
          letterSpacing: "0.05em",
          textTransform: "uppercase",
        }}
      >
        Curated Palettes
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
        {BRAND_PALETTES.map((p, i) => (
          <button
            key={i}
            onClick={() => setSelected(selected?.name === p.name ? null : p)}
            style={{
              background:
                selected?.name === p.name
                  ? "rgba(240,208,128,0.1)"
                  : "rgba(255,255,255,0.03)",
              border: `1px solid ${selected?.name === p.name ? "rgba(240,208,128,0.4)" : "rgba(255,255,255,0.08)"}`,
              borderRadius: 10,
              padding: "10px",
              cursor: "pointer",
              textAlign: "left",
            }}
          >
            <div style={{ display: "flex", gap: 4, marginBottom: 6 }}>
              {p.colors.map((c, j) => (
                <div key={j} style={{ flex: 1, height: 18, borderRadius: 4, background: c }} />
              ))}
            </div>
            <div
              style={{
                color: selected?.name === p.name ? "#f0d080" : "#c9a0dc",
                fontSize: 11.5,
                fontFamily: "Georgia,serif",
              }}
            >
              {p.name}
            </div>
          </button>
        ))}
      </div>

      {/* Selected palette detail (curated only) */}
      {palette && !aiPalette && (
        <div
          style={{
            padding: "14px",
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(240,208,128,0.2)",
            borderRadius: 12,
          }}
        >
          <div
            style={{ color: "#f0d080", fontSize: 13, fontWeight: "bold", marginBottom: 10 }}
          >
            ✨ {palette.name}
          </div>
          <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
            {palette.colors.map((c, i) => (
              <div
                key={i}
                onClick={() => copy(c)}
                title="Click to copy"
                style={{
                  flex: 1,
                  height: 44,
                  borderRadius: 10,
                  background: c,
                  cursor: "pointer",
                  border: copied === c ? "2px solid #fff" : "1px solid rgba(255,255,255,0.1)",
                  transition: "all 0.2s",
                  display: "flex",
                  alignItems: "flex-end",
                  justifyContent: "center",
                  paddingBottom: 4,
                }}
              >
                <span style={{ fontSize: 8, color: i < 2 ? "#ffffff88" : "#00000066" }}>
                  {copied === c ? "✓" : c}
                </span>
              </div>
            ))}
          </div>
          <p style={{ color: "#7a5595", fontSize: 11, margin: 0 }}>
            Tap any swatch to copy the hex code to your clipboard.
          </p>
        </div>
      )}
    </div>
  );
}
