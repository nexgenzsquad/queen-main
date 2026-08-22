// src/components/ImageTab.jsx
import { useState } from "react";
import { callGemini, rateLimiter } from "../hooks/useApi.js";

export default function ImageTab({ mood, savedPrompts, onSavePrompt, initialPrompt }) {
  const [prompt, setPrompt] = useState(initialPrompt || "");
  const [imageUrl, setImageUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [tip, setTip] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const generateImage = async (usePrompt) => {
    const p = usePrompt || prompt;
    if (!p.trim() || loading) return;
    if (!rateLimiter.check()) {
      setError("Too many requests — wait a minute and try again, queen. 💜");
      return;
    }
    if (!usePrompt) setPrompt(p);
    setLoading(true);
    setImageUrl(null);
    setError("");
    setTip("");

    // Get tip via Gemini
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      const tipData = await callGemini(
        {
          system: "You are Queen Royal. Give ONE short warm encouraging sentence (maximum 18 words) about this image prompt. Be specific and celebratory.",
          messages: [
            {
              role: "user",
              content: `Prompt: "${p}"`,
            },
          ],
          max_tokens: 60,
        },
        controller.signal
      );

      clearTimeout(timeout);

      setTip(
        tipData?.content?.[0]?.text?.trim() || ""
      );
    } catch (err) {
      console.error("Tip generation error:", err);
    }

    // Generate image using Pollinations.ai
    const moodHint = mood ? `${mood.desc} aesthetic, ` : "";
    
    // Keep the prompt shorter and simpler for Pollinations.ai
    let finalPrompt = p;
    
    // Add mood if present
    if (mood) {
      finalPrompt = `${p}, ${mood.desc} style`;
    }
    
    // Add quality only if prompt is not too long
    if (finalPrompt.length < 150) {
      finalPrompt = `${finalPrompt}, ultra realistic, cinematic lighting`;
    }

    // Remove any special characters that might break the URL
    finalPrompt = finalPrompt.replace(/[^\w\s,.]/g, ' ').replace(/\s+/g, ' ').trim();
    
    console.log("Final prompt:", finalPrompt);
    console.log("Prompt length:", finalPrompt.length);

    try {
      // Try with different models if one fails
      const models = ['flux', 'turbo', 'openjourney'];
      let lastError = null;
      let success = false;

      for (const model of models) {
        try {
          console.log(`Trying model: ${model}`);
          
          // Pollinations.ai URL with the prompt
          const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(finalPrompt)}?width=1024&height=1024&model=${model}&nologo=true&seed=${Math.floor(Math.random() * 1000000)}`;
          
          console.log("Pollinations URL:", pollinationsUrl.substring(0, 200) + "...");
          
          const response = await fetch(pollinationsUrl, {
            signal: AbortSignal.timeout(30000) // 30 second timeout
          });
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error(`Model ${model} error:`, errorText);
            lastError = `Model ${model} failed: ${response.status}`;
            continue;
          }

          // Check if we got an image
          const contentType = response.headers.get('content-type');
          if (!contentType || !contentType.includes('image')) {
            const text = await response.text();
            console.error(`Model ${model} returned non-image:`, text.substring(0, 200));
            lastError = `Model ${model} returned non-image response`;
            continue;
          }

          // Convert the image to base64
          const imageBlob = await response.blob();
          
          if (imageBlob.size < 1000) {
            console.error(`Model ${model} returned tiny image:`, imageBlob.size);
            lastError = `Model ${model} returned invalid image`;
            continue;
          }

          const reader = new FileReader();
          const base64Image = await new Promise((resolve, reject) => {
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(imageBlob);
          });

          console.log(`✅ Image generated with model ${model}, size: ${imageBlob.size} bytes`);
          setImageUrl(base64Image);
          success = true;
          break;

        } catch (err) {
          console.error(`Error with model ${model}:`, err.message);
          lastError = err.message;
          continue;
        }
      }

      if (!success) {
        throw new Error(lastError || "All models failed to generate image");
      }

    } catch (err) {
      console.error("Image generation error:", err);
      setError(
        err.message || "Couldn't generate image. Please try a simpler prompt. 💜"
      );
    }

    setLoading(false);
  };

  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "16px 16px 20px" }}>
      <p style={{ color: "#9d70c0", fontSize: 12, margin: "0 0 12px", lineHeight: 1.6 }}>
        ✨ Describe your AI avatar and bring her to life.
      </p>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder={`e.g. "A confident Black woman entrepreneur in her 30s, wearing a tailored gold blazer, soft studio lighting, warm background, ultra realistic"`}
        rows={4}
        style={{
          width: "100%",
          background: "rgba(255,255,255,0.04)",
          border: "1px solid rgba(240,208,128,0.22)",
          borderRadius: 12,
          color: "#e0ccf5",
          fontSize: 13,
          fontFamily: "Georgia,serif",
          padding: "12px 14px",
          resize: "vertical",
          outline: "none",
          lineHeight: 1.7,
          boxSizing: "border-box",
        }}
      />

      {savedPrompts.length > 0 && (
        <div style={{ margin: "10px 0" }}>
          <p style={{ color: "#7a5595", fontSize: 11, margin: "0 0 6px" }}>⭐ Saved prompts:</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {savedPrompts.map((sp, i) => (
              <button
                key={i}
                onClick={() => setPrompt(sp)}
                style={{
                  background: "rgba(240,208,128,0.06)",
                  border: "1px solid rgba(240,208,128,0.2)",
                  borderRadius: 16,
                  color: "#d4b060",
                  fontSize: 11,
                  padding: "5px 11px",
                  cursor: "pointer",
                  fontFamily: "Georgia,serif",
                  maxWidth: 180,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {sp.length > 30 ? sp.slice(0, 30) + "…" : sp}
              </button>
            ))}
          </div>
        </div>
      )}

      {mood && (
        <div
          style={{
            margin: "8px 0",
            padding: "7px 12px",
            background: `${mood.color}80`,
            border: `1px solid ${mood.accent}40`,
            borderRadius: 8,
            fontSize: 11.5,
            color: mood.accent,
          }}
        >
          🎨 Vibe: <strong>{mood.label}</strong> — {mood.desc}
        </div>
      )}

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button
          onClick={() => generateImage()}
          disabled={!prompt.trim() || loading}
          style={{
            flex: 1,
            padding: "12px",
            background:
              prompt.trim() && !loading
                ? "linear-gradient(135deg,#f0d080,#c9a0dc)"
                : "rgba(255,255,255,0.08)",
            border: "none",
            borderRadius: 12,
            color: prompt.trim() && !loading ? "#1a0025" : "#555",
            fontSize: 13.5,
            fontWeight: "bold",
            fontFamily: "Georgia,serif",
            cursor: prompt.trim() && !loading ? "pointer" : "default",
            transition: "all 0.2s",
          }}
        >
          {loading ? "✨ Creating…" : "👑 Generate My Avatar"}
        </button>
        {prompt.trim() && (
          <button
            onClick={() => {
              onSavePrompt(prompt.trim());
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            style={{
              padding: "12px 14px",
              background: "rgba(240,208,128,0.08)",
              border: "1px solid rgba(240,208,128,0.25)",
              borderRadius: 12,
              color: "#f0d080",
              fontSize: 12,
              cursor: "pointer",
              fontFamily: "Georgia,serif",
              whiteSpace: "nowrap",
            }}
          >
            {copied ? "✓ Saved!" : "⭐ Save"}
          </button>
        )}
      </div>

      {error && (
        <div
          style={{
            margin: "12px 0 0",
            padding: "10px 13px",
            background: "rgba(255,50,50,0.1)",
            border: "1px solid rgba(255,50,50,0.3)",
            borderRadius: 10,
            fontSize: 12.5,
            color: "#ff6b6b",
            lineHeight: 1.6,
          }}
        >
          ❌ {error}
        </div>
      )}

      {tip && (
        <div
          style={{
            margin: "12px 0 0",
            padding: "10px 13px",
            background: "rgba(240,208,128,0.07)",
            border: "1px solid rgba(240,208,128,0.2)",
            borderRadius: 10,
            fontSize: 12.5,
            color: "#d4b060",
            fontStyle: "italic",
            lineHeight: 1.6,
          }}
        >
          👑 {tip}
        </div>
      )}

      {loading && (
        <div style={{ textAlign: "center", padding: "28px 0", color: "#9d70c0", fontSize: 13 }}>
          <div
            style={{
              fontSize: 26,
              marginBottom: 8,
              animation: "spin 2s linear infinite",
              display: "inline-block",
            }}
          >
            ✨
          </div>
          <br />
          Weaving your vision into existence…
        </div>
      )}

      {imageUrl && !loading && (
        <div style={{ marginTop: 14 }}>
          <img
            src={imageUrl}
            alt="Generated AI Avatar"
            style={{
              width: "100%",
              borderRadius: 14,
              border: "1px solid rgba(240,208,128,0.25)",
              display: "block",
            }}
            onError={(e) => {
              console.error("Image load error:", e);
              setError("Failed to load image. Please try regenerating. 💜");
            }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <a
              href={imageUrl}
              download="queen-royal-avatar.jpg"
              target="_blank"
              rel="noreferrer"
              style={{
                flex: 1,
                padding: "10px",
                background: "rgba(240,208,128,0.1)",
                border: "1px solid rgba(240,208,128,0.3)",
                borderRadius: 10,
                color: "#f0d080",
                fontSize: 12,
                textAlign: "center",
                textDecoration: "none",
                fontFamily: "Georgia,serif",
              }}
            >
              ⬇️ Save Image
            </a>
            <button
              onClick={() => generateImage()}
              style={{
                flex: 1,
                padding: "10px",
                background: "rgba(200,100,255,0.1)",
                border: "1px solid rgba(200,100,255,0.3)",
                borderRadius: 10,
                color: "#c9a0dc",
                fontSize: 12,
                cursor: "pointer",
                fontFamily: "Georgia,serif",
              }}
            >
              🔄 Regenerate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}