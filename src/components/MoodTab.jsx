// src/components/MoodTab.jsx
import { MOODS } from "../constants/index.js";

export default function MoodTab({ mood, setMood }) {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      <p style={{ color: "#9d70c0", fontSize: 12, margin: "0 0 16px", lineHeight: 1.6 }}>
        ✨ Choose your creative vibe. This shapes how Queen Royal speaks and infuses your images
        with the right energy.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 }}>
        {MOODS.map((m) => (
          <button
            key={m.id}
            onClick={() => setMood(mood?.id === m.id ? null : m)}
            style={{
              background:
                mood?.id === m.id ? `${m.color}cc` : "rgba(255,255,255,0.04)",
              border: `1.5px solid ${mood?.id === m.id ? m.accent : "rgba(255,255,255,0.1)"}`,
              borderRadius: 13,
              padding: "13px 11px",
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.2s",
            }}
          >
            <div style={{ fontSize: 18, marginBottom: 4 }}>
              {m.label.split(" ").pop()}
            </div>
            <div
              style={{
                color: mood?.id === m.id ? m.accent : "#c9a0dc",
                fontSize: 12,
                fontFamily: "Georgia,serif",
                fontWeight: "bold",
                marginBottom: 2,
              }}
            >
              {m.label.replace(/[^\w\s]/g, "").trim()}
            </div>
            <div style={{ color: "#7a5595", fontSize: 10.5 }}>{m.desc}</div>
            {mood?.id === m.id && (
              <div style={{ marginTop: 5, color: m.accent, fontSize: 9.5, letterSpacing: "0.08em" }}>
                ✦ ACTIVE
              </div>
            )}
          </button>
        ))}
      </div>

      {mood && (
        <div
          style={{
            marginTop: 14,
            padding: "11px 14px",
            background: `${mood.color}80`,
            border: `1px solid ${mood.accent}50`,
            borderRadius: 11,
            color: mood.accent,
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          <strong>{mood.label}</strong> is active ✨ Your chat and images carry this energy.
          <button
            onClick={() => setMood(null)}
            style={{
              display: "block",
              marginTop: 7,
              background: "transparent",
              border: `1px solid ${mood.accent}60`,
              borderRadius: 7,
              color: mood.accent,
              fontSize: 11,
              padding: "4px 10px",
              cursor: "pointer",
              fontFamily: "Georgia,serif",
            }}
          >
            Clear mood
          </button>
        </div>
      )}
    </div>
  );
}
