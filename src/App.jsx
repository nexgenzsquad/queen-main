// src/App.jsx
import { useState } from "react";
import ChatTab      from "./components/ChatTab.jsx";
import ImageTab     from "./components/ImageTab.jsx";
import FaceTab      from "./components/FaceTab.jsx";
import LeonardoTab  from "./components/LeonardoTab.jsx";
import PromptTab    from "./components/PromptTab.jsx";
import ContentTab   from "./components/ContentTab.jsx";
import BrandTab     from "./components/BrandTab.jsx";
import SavedTab     from "./components/SavedTab.jsx";
import MoodTab      from "./components/MoodTab.jsx";

const TABS = [
  { id: "chat",     label: "👑 Chat" },
  { id: "image",    label: "🖼️ Create" },
  { id: "face",     label: "👤 Face" },
  { id: "leonardo", label: "🎨 Leonardo" },
  { id: "prompt",   label: "✦ Prompts" },
  { id: "content",  label: "💡 Ideas" },
  { id: "brand",    label: "🎨 Brand" },
  { id: "saved",    label: "⭐ Saved" },   // count appended dynamically
  { id: "mood",     label: "✨ Vibe" },
];

export default function App() {
  const [tab, setTab] = useState("chat");
  const [mood, setMood] = useState(null);
  const [imagePrompt, setImagePrompt] = useState("");
  const [savedPrompts, setSavedPrompts] = useState([]);

  const savePrompt = (p) => {
    if (!savedPrompts.includes(p))
      setSavedPrompts((prev) => [p, ...prev]);
  };
  const deletePrompt = (i) =>
    setSavedPrompts((prev) => prev.filter((_, idx) => idx !== i));

  const tabs = TABS.map((t) =>
    t.id === "saved" && savedPrompts.length > 0
      ? { ...t, label: `⭐ Saved (${savedPrompts.length})` }
      : t
  );

  return (
    <div
      style={{
        height: "100vh",
        background: "linear-gradient(160deg,#080010 0%,#130020 50%,#080010 100%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        fontFamily: "Georgia,serif",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 680,
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* ── Header ── */}
        <div
          style={{
            padding: "14px 20px 12px",
            textAlign: "center",
            borderBottom: "1px solid rgba(240,208,128,0.1)",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#f0d080,#d4a0ff)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 17,
                boxShadow: "0 0 18px rgba(240,208,128,0.25)",
              }}
            >
              👑
            </div>
            <div style={{ textAlign: "left" }}>
              <div
                style={{
                  color: "#f0d080",
                  fontSize: 15,
                  fontWeight: "bold",
                  letterSpacing: "0.07em",
                  lineHeight: 1.1,
                }}
              >
                QUEEN ROYAL
              </div>
              <div
                style={{
                  color: "#9d70c0",
                  fontSize: 9,
                  letterSpacing: "0.18em",
                  textTransform: "uppercase",
                }}
              >
                AI Avatar Builder
              </div>
            </div>
            {mood && (
              <div
                style={{
                  marginLeft: 6,
                  padding: "2px 9px",
                  background: `${mood.color}cc`,
                  border: `1px solid ${mood.accent}60`,
                  borderRadius: 16,
                  color: mood.accent,
                  fontSize: 10,
                }}
              >
                {mood.label}
              </div>
            )}
          </div>
        </div>

        {/* ── Tab Bar ── */}
        <div
          style={{
            display: "flex",
            borderBottom: "1px solid rgba(240,208,128,0.1)",
            flexShrink: 0,
            overflowX: "auto",
          }}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flexShrink: 0,
                padding: "10px 10px",
                background: "transparent",
                border: "none",
                borderBottom:
                  tab === t.id ? "2px solid #f0d080" : "2px solid transparent",
                color: tab === t.id ? "#f0d080" : "#7a5595",
                fontSize: 11,
                cursor: "pointer",
                fontFamily: "Georgia,serif",
                transition: "all 0.2s",
                whiteSpace: "nowrap",
              }}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        <div
          style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}
        >
          {tab === "chat"      && <ChatTab mood={mood} />}
          {tab === "image"     && (
            <ImageTab
              key={imagePrompt}
              mood={mood}
              savedPrompts={savedPrompts}
              onSavePrompt={savePrompt}
              initialPrompt={imagePrompt}
            />
          )}
          {tab === "face"      && (
            <FaceTab
              onUsePrompt={(p) => setImagePrompt(p)}
              setTab={setTab}
              onSavePrompt={savePrompt}
            />
          )}
          {tab === "leonardo"  && (
            <LeonardoTab savedPrompts={savedPrompts} onSavePrompt={savePrompt} />
          )}
          {tab === "prompt"    && (
            <PromptTab
              onUsePrompt={(p) => setImagePrompt(p)}
              setTab={setTab}
              onSavePrompt={savePrompt}
            />
          )}
          {tab === "content"   && <ContentTab mood={mood} />}
          {tab === "brand"     && <BrandTab />}
          {tab === "saved"     && (
            <SavedTab
              savedPrompts={savedPrompts}
              onDelete={deletePrompt}
              onUsePrompt={(p) => setImagePrompt(p)}
              setTab={setTab}
            />
          )}
          {tab === "mood"      && <MoodTab mood={mood} setMood={setMood} />}
        </div>

        <p
          style={{
            color: "#4a3060",
            fontSize: 9.5,
            textAlign: "center",
            padding: "7px",
            flexShrink: 0,
            letterSpacing: "0.06em",
          }}
        >
          QUEEN ROYAL AI · Premium AI Education for Women Entrepreneurs 👑
        </p>
      </div>

      <style>{`
        @keyframes bounce{0%,100%{transform:translateY(0);opacity:.4}50%{transform:translateY(-4px);opacity:1}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:0}}
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        textarea::placeholder,input::placeholder{color:#5a3d7a}
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:3px;height:3px}
        ::-webkit-scrollbar-track{background:transparent}
        ::-webkit-scrollbar-thumb{background:rgba(240,208,128,0.15);border-radius:4px}
      `}</style>
    </div>
  );
}
