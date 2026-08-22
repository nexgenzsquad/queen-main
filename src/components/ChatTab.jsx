// src/components/ChatTab.jsx
import { useState, useRef, useEffect } from "react";
import MessageContent from "./MessageContent.jsx";
import { callGemini, rateLimiter, trimHistory } from "../hooks/useApi.js";
import { SYSTEM_PROMPT, SUGGESTIONS, WELCOME_MSG } from "../constants/index.js";

export default function ChatTab({ mood }) {
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem("qr_chat");
      return saved ? JSON.parse(saved) : [WELCOME_MSG];
    } catch {
      return [WELCOME_MSG];
    }
  });
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState("");
  const [rateLimitHit, setRateLimitHit] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const intervalRef = useRef(null);
  const recognitionRef = useRef(null);
  const isFinalTranscriptReceivedRef = useRef(false);

  useEffect(() => {
    try {
      sessionStorage.setItem("qr_chat", JSON.stringify(messages));
    } catch {}
  }, [messages]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, typing]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        Math.min(textareaRef.current.scrollHeight, 120) + "px";
    }
  }, [input]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    if (!rateLimiter.check()) {
      setRateLimitHit(true);
      setTimeout(() => setRateLimitHit(false), 5000);
      return;
    }

    setInput("");
    const newMessages = trimHistory([
      ...messages,
      { role: "user", content: userText },
    ]);
    setMessages(newMessages);
    setLoading(true);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

  try {
  const moodCtx = mood
    ? `\n\nUser's current vibe: "${mood.label}" (${mood.desc}). Weave this into your awareness.`
    : "";

  const data = await callGemini(
    {
      system: SYSTEM_PROMPT + moodCtx,
      messages: newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      max_tokens: 1024,
    },
    controller.signal
  );

  clearTimeout(timeout);

  const reply =
    data?.content?.[0]?.text?.trim() ||
    "Something got tangled — try again in a moment, love. 💜";

  setLoading(false);

  if (intervalRef.current) clearInterval(intervalRef.current);

  let i = 0;
  intervalRef.current = setInterval(() => {
    i++;
    setTyping(reply.slice(0, i));

    if (i >= reply.length) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      setTyping("");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    }
  }, 7);
} catch (err) {
  clearTimeout(timeout);
  setLoading(false);

  const msg =
    err.name === "AbortError"
      ? "That took too long — try again 💜"
      : err.message ||
        "Something went wrong — try again in a moment 💜";

  setMessages((prev) => [
    ...prev,
    { role: "assistant", content: msg },
  ]);
}
  };

  const startRecording = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Speech recognition is not supported in this browser. Please use Chrome, Edge, or Safari.");
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    isFinalTranscriptReceivedRef.current = false;

    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    setIsRecording(true);

    recognition.onresult = (event) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      // Only handle final transcript
      if (finalTranscript) {
        isFinalTranscriptReceivedRef.current = true;
        setInput(finalTranscript);
        // Stop recording immediately after getting final result
        if (recognitionRef.current) {
          recognitionRef.current.stop();
        }
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
      if (event.error === 'not-allowed') {
        alert('Please allow microphone access to use voice input.');
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        console.error('Error stopping speech recognition:', error);
      }
    }
    setIsRecording(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", flex: 1, minHeight: 0 }}>
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 16px 8px",
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: m.role === "user" ? "flex-end" : "flex-start",
              alignItems: "flex-start",
              gap: 8,
            }}
          >
            {m.role === "assistant" && (
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#f0d080,#c9a0dc)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 14,
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                👑
              </div>
            )}
            <div
              style={{
                maxWidth: "76%",
                background:
                  m.role === "user"
                    ? "linear-gradient(135deg,#5a0099,#8820dd)"
                    : "rgba(255,255,255,0.055)",
                border:
                  m.role === "user"
                    ? "1px solid rgba(155,80,255,0.4)"
                    : "1px solid rgba(240,208,128,0.15)",
                borderRadius:
                  m.role === "user"
                    ? "18px 18px 4px 18px"
                    : "4px 18px 18px 18px",
                padding: "11px 15px",
                color: m.role === "user" ? "#f0e0ff" : "#ddc8f5",
                fontSize: 13.5,
                lineHeight: 1.75,
              }}
            >
              <MessageContent content={m.content} />
            </div>
            {m.role === "user" && (
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#8820dd,#5a0099)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  flexShrink: 0,
                  marginTop: 2,
                }}
              >
                ✦
              </div>
            )}
          </div>
        ))}

        {typing && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#f0d080,#c9a0dc)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                flexShrink: 0,
              }}
            >
              👑
            </div>
            <div
              style={{
                maxWidth: "76%",
                background: "rgba(255,255,255,0.055)",
                border: "1px solid rgba(240,208,128,0.15)",
                borderRadius: "4px 18px 18px 18px",
                padding: "11px 15px",
                color: "#ddc8f5",
                fontSize: 13.5,
                lineHeight: 1.75,
              }}
            >
              <MessageContent content={typing} />
              <span
                style={{
                  display: "inline-block",
                  width: 2,
                  height: 13,
                  background: "#f0d080",
                  marginLeft: 2,
                  animation: "blink 0.8s step-end infinite",
                  verticalAlign: "middle",
                }}
              />
            </div>
          </div>
        )}

        {loading && !typing && (
          <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: "50%",
                background: "linear-gradient(135deg,#f0d080,#c9a0dc)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                flexShrink: 0,
              }}
            >
              👑
            </div>
            <div
              style={{
                background: "rgba(255,255,255,0.055)",
                border: "1px solid rgba(240,208,128,0.15)",
                borderRadius: "4px 18px 18px 18px",
                padding: "12px 18px",
                display: "flex",
                gap: 5,
                alignItems: "center",
              }}
            >
              {[0, 1, 2].map((j) => (
                <div
                  key={j}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#c9a0dc",
                    animation: "bounce 1.1s ease-in-out infinite",
                    animationDelay: `${j * 0.18}s`,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {rateLimitHit && (
          <div
            style={{
              margin: "0 0 8px",
              padding: "10px 14px",
              background: "rgba(255,80,80,0.08)",
              border: "1px solid rgba(255,80,80,0.25)",
              borderRadius: 10,
              color: "#ff8080",
              fontSize: 12,
              textAlign: "center",
            }}
          >
            ✋ Slow down a little, queen — you've sent a lot of messages. Wait a
            minute and try again. 💜
          </div>
        )}

        {messages.length > 6 && (
          <div style={{ textAlign: "center", marginBottom: 4 }}>
            <button
              onClick={() => {
                setMessages([WELCOME_MSG]);
                sessionStorage.removeItem("qr_chat");
              }}
              style={{
                background: "transparent",
                border: "1px solid rgba(240,208,128,0.15)",
                borderRadius: 14,
                color: "#5a3d7a",
                fontSize: 10.5,
                padding: "4px 12px",
                cursor: "pointer",
                fontFamily: "Georgia,serif",
              }}
            >
              ✦ Start fresh conversation
            </button>
          </div>
        )}

        <div style={{ paddingLeft: 36 }}>
          <p style={{ color: "#7a5595", fontSize: 11, margin: "0 0 8px" }}>
            Not sure where to start?
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                onClick={() => sendMessage(s)}
                style={{
                  background: "rgba(240,208,128,0.06)",
                  border: "1px solid rgba(240,208,128,0.22)",
                  borderRadius: 20,
                  color: "#d4b060",
                  fontSize: 11.5,
                  padding: "7px 13px",
                  cursor: "pointer",
                  fontFamily: "Georgia,serif",
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div
        style={{
          padding: "10px 14px 16px",
          borderTop: "1px solid rgba(240,208,128,0.08)",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 8,
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(240,208,128,0.22)",
            borderRadius: 24,
            padding: "8px 8px 8px 16px",
            alignItems: "flex-end",
          }}
        >
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder="Ask me anything, queen…"
            rows={1}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#e0ccf5",
              fontSize: 13.5,
              fontFamily: "Georgia,serif",
              resize: "none",
              lineHeight: 1.6,
              paddingTop: 2,
              maxHeight: 120,
              overflowY: "auto",
            }}
          />
          <button
            onClick={toggleRecording}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background: isRecording
                ? "linear-gradient(135deg,#ff6b6b,#ee5a24)"
                : "rgba(255,255,255,0.08)",
              border: isRecording
                ? "2px solid #ff6b6b"
                : "1px solid rgba(240,208,128,0.2)",
              cursor: "pointer",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.2s",
              color: isRecording ? "#ffffff" : "#c9a0dc",
              animation: isRecording ? "pulse 1s ease-in-out infinite" : "none",
            }}
            title={isRecording ? "Stop recording" : "Start voice input"}
          >
            🎤
          </button>
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 36,
              height: 36,
              borderRadius: "50%",
              background:
                input.trim() && !loading
                  ? "linear-gradient(135deg,#f0d080,#c9a0dc)"
                  : "rgba(255,255,255,0.08)",
              border: "none",
              cursor: input.trim() && !loading ? "pointer" : "default",
              fontSize: 16,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.2s",
            }}
          >
            ✦
          </button>
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
            opacity: 1;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.7;
          }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}