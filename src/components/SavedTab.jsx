// src/components/SavedTab.jsx
import { useState } from "react";

export default function SavedTab({ savedPrompts, onDelete, onUsePrompt, setTab }) {
  const [copied, setCopied] = useState(null);

  const copy = (p, i) => {
    navigator.clipboard?.writeText(p);
    setCopied(i);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      <p style={{ color: "#9d70c0", fontSize: 12, margin: "0 0 14px", lineHeight: 1.6 }}>
        ⭐ Your saved prompts — your personal library of avatar descriptions.
      </p>

      {savedPrompts.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 20px", color: "#5a3d7a" }}>
          <div style={{ fontSize: 32, marginBottom: 10 }}>📝</div>
          <div style={{ fontSize: 13, lineHeight: 1.7 }}>
            No saved prompts yet, queen.
            <br />
            Generate a prompt and tap ⭐ to save it here.
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {savedPrompts.map((p, i) => (
            <div
              key={i}
              style={{
                padding: "13px 14px",
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(240,208,128,0.15)",
                borderRadius: 12,
              }}
            >
              <div
                style={{
                  color: "#e8d5c0",
                  fontSize: 12.5,
                  lineHeight: 1.7,
                  fontStyle: "italic",
                  marginBottom: 10,
                }}
              >
                {p}
              </div>
              <div style={{ display: "flex", gap: 7 }}>
                <button
                  onClick={() => copy(p, i)}
                  style={{
                    flex: 1,
                    padding: "7px",
                    background: "rgba(240,208,128,0.08)",
                    border: "1px solid rgba(240,208,128,0.2)",
                    borderRadius: 8,
                    color: "#f0d080",
                    fontSize: 11,
                    cursor: "pointer",
                    fontFamily: "Georgia,serif",
                  }}
                >
                  {copied === i ? "✓ Copied!" : "📋 Copy"}
                </button>
                <button
                  onClick={() => { onUsePrompt(p); setTab("image"); }}
                  style={{
                    flex: 1,
                    padding: "7px",
                    background: "rgba(200,100,255,0.08)",
                    border: "1px solid rgba(200,100,255,0.25)",
                    borderRadius: 8,
                    color: "#c9a0dc",
                    fontSize: 11,
                    cursor: "pointer",
                    fontFamily: "Georgia,serif",
                  }}
                >
                  🖼️ Use →
                </button>
                <button
                  onClick={() => onDelete(i)}
                  style={{
                    padding: "7px 10px",
                    background: "rgba(255,80,80,0.07)",
                    border: "1px solid rgba(255,80,80,0.2)",
                    borderRadius: 8,
                    color: "#ff8080",
                    fontSize: 11,
                    cursor: "pointer",
                    fontFamily: "Georgia,serif",
                  }}
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
