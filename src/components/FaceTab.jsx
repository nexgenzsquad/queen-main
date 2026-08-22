// src/components/FaceTab.jsx
import { useState } from "react";

const FIELDS = [
  { key: "faceShape",  label: "Face Shape",           placeholder: "e.g. oval, round, heart-shaped, square, diamond…" },
  { key: "skinTone",   label: "Skin Tone & Texture",   placeholder: "e.g. deep ebony with golden undertones, smooth…" },
  { key: "eyeShape",   label: "Eye Shape",             placeholder: "e.g. almond, round, hooded, wide-set, thick lashes…" },
  { key: "eyeColor",   label: "Eye Color",             placeholder: "e.g. dark brown, hazel, deep black, honey brown…" },
  { key: "noseShape",  label: "Nose Shape",            placeholder: "e.g. wide bridge, button nose, straight, broad tip…" },
  { key: "lipShape",   label: "Lip Shape",             placeholder: "e.g. full lips, defined cupid's bow, medium, pouty…" },
  { key: "cheeks",     label: "Cheeks",                placeholder: "e.g. high cheekbones, round cheeks, dimples, soft…" },
  { key: "jawline",    label: "Jawline",               placeholder: "e.g. soft rounded jaw, defined jawline, oval chin…" },
  { key: "age",        label: "Age Range",             placeholder: "e.g. late 20s, mid 30s, early 40s…" },
  { key: "expression", label: "Expression",            placeholder: "e.g. confident smile, soft gaze, powerful stare…" },
  { key: "extra",      label: "Extra Features",        placeholder: "e.g. freckles, moles, beauty marks, dimples…" },
];

export default function FaceTab({ onUsePrompt, setTab, onSavePrompt }) {
  const [form, setForm] = useState({
    faceShape: "", skinTone: "", eyeShape: "", eyeColor: "",
    noseShape: "", lipShape: "", cheeks: "", jawline: "",
    age: "", expression: "", extra: "",
  });

  const [result, setResult] = useState("");
  const [saved, setSaved] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const generate = () => {
    const filledFields = FIELDS
      .map(f => {
        const value = form[f.key];
        return value ? `${f.label}: ${value}` : null;
      })
      .filter(Boolean);

    if (filledFields.length === 0) {
      setResult("Please fill in at least one field to generate a prompt.");
      return;
    }

    // Clean natural prompt
    const prompt = `A highly detailed photorealistic portrait of a person with ${filledFields.join(", ")}. ` +
      `Ultra realistic, photorealistic, 8k, detailed skin texture, sharp focus, studio lighting.`;

    setResult(prompt);
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      
      <div
        style={{
          padding: "11px 14px",
          background: "rgba(240,208,128,0.06)",
          border: "1px solid rgba(240,208,128,0.2)",
          borderRadius: 10,
          marginBottom: 14,
        }}
      >
        <div style={{ color: "#f0d080", fontSize: 12, fontWeight: "bold", marginBottom: 4 }}>
          👤 Face Description Builder
        </div>
        <div style={{ color: "#9d70c0", fontSize: 11.5, lineHeight: 1.6 }}>
          Describe your facial features in detail and generate a clean AI-ready prompt.
        </div>
      </div>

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
              }}
            />
          </div>
        ))}
      </div>

      <button
        onClick={generate}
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
        }}
      >
        ✦ Build My Face Prompt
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

          <div style={{ display: "flex", gap: 7, marginTop: 9 }}>
            
            <button
              onClick={() => navigator.clipboard?.writeText(result)}
              style={{
                flex: 1, padding: "9px",
                background: "rgba(240,208,128,0.08)",
                border: "1px solid rgba(240,208,128,0.25)",
                borderRadius: 9,
                color: "#f0d080",
                fontSize: 11.5,
                cursor: "pointer",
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
                flex: 1, padding: "9px",
                background: "rgba(240,208,128,0.08)",
                border: "1px solid rgba(240,208,128,0.25)",
                borderRadius: 9,
                color: "#f0d080",
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              {saved ? "✓ Saved!" : "⭐ Save"}
            </button>

            <button
              onClick={() => {
                onUsePrompt(result);
                setTab("leonardo");
              }}
              style={{
                flex: 1, padding: "9px",
                background: "rgba(96,192,255,0.1)",
                border: "1px solid rgba(96,192,255,0.3)",
                borderRadius: 9,
                color: "#60c0ff",
                fontSize: 11.5,
                cursor: "pointer",
              }}
            >
              🎨 Leonardo →
            </button>

          </div>

          <div
            style={{
              marginTop: 10,
              padding: "10px 13px",
              background: "rgba(96,192,255,0.06)",
              border: "1px solid rgba(96,192,255,0.2)",
              borderRadius: 9,
              color: "#60c0ff",
              fontSize: 11.5,
            }}
          >
            💡 <strong>Pro tip:</strong> Use this prompt in Leonardo AI with a reference photo for best results.
          </div>
        </div>
      )}
    </div>
  );
}