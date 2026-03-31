import { useState, useEffect } from "react";

export default function App() {
  const [topic, setTopic] = useState("");
  const [wordCount, setWordCount] = useState("");
  const [customOpening, setCustomOpening] = useState("");
  const [referenceText, setReferenceText] = useState("");
  const [showOpening, setShowOpening] = useState(false);
  const [showReference, setShowReference] = useState(false);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    setCharCount(result.length);
  }, [result]);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      setError("请输入文案主题");
      return;
    }
    setError("");
    setResult("");
    setLoading(true);
    setCopied(false);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: topic.trim(),
          wordCount: wordCount.trim(),
          customOpening: customOpening.trim(),
          referenceText: referenceText.trim(),
        }),
      });

      const data = await response.json();
      if (data.error) {
        setError(data.error);
      } else {
        setResult(data.text);
      }
    } catch (err) {
      setError("网络错误，请检查连接后重试");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = result;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClear = () => {
    setTopic("");
    setWordCount("");
    setCustomOpening("");
    setReferenceText("");
    setShowOpening(false);
    setShowReference(false);
    setResult("");
    setError("");
    setCopied(false);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(165deg, #0a0a0f 0%, #12121f 40%, #1a1028 70%, #0f0f18 100%)",
      fontFamily: "'Noto Sans SC', 'PingFang SC', -apple-system, sans-serif",
      color: "#e8e6f0",
      padding: "0",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "fixed", top: "-200px", right: "-200px",
        width: "600px", height: "600px",
        background: "radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
      }} />
      <div style={{
        position: "fixed", bottom: "-300px", left: "-100px",
        width: "500px", height: "500px",
        background: "radial-gradient(circle, rgba(236,72,153,0.06) 0%, transparent 70%)",
        pointerEvents: "none", zIndex: 0,
      }} />

      <div style={{
        maxWidth: "720px", margin: "0 auto",
        padding: "48px 24px 80px", position: "relative", zIndex: 1,
      }}>
        {/* Header */}
        <div style={{ marginBottom: "40px", textAlign: "center" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: "10px",
            marginBottom: "12px",
          }}>
            <div style={{
              width: "40px", height: "40px", borderRadius: "11px",
              background: "linear-gradient(135deg, #8b5cf6, #ec4899)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "20px", fontWeight: "700", color: "#fff",
              boxShadow: "0 4px 24px rgba(139,92,246,0.35)",
            }}>X</div>
            <h1 style={{
              fontSize: "24px", fontWeight: "700", margin: 0,
              background: "linear-gradient(135deg, #c4b5fd, #f0abfc)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
              letterSpacing: "1px",
            }}>科技实验室</h1>
          </div>
          <p style={{
            fontSize: "13px", color: "#7c7a8a", margin: 0,
            letterSpacing: "3px",
          }}>AI 科普文案引擎</p>
        </div>

        {/* Topic + Word Count Row */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 0", minWidth: "200px" }}>
            <label style={labelStyle}>文案主题</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="例如：MCP 协议、RAG、AI Agent..."
              style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(139,92,246,0.2)"}
              onKeyDown={(e) => { if (e.key === "Enter" && !loading) handleGenerate(); }}
            />
          </div>
          <div style={{ flex: "0 0 140px" }}>
            <label style={labelStyle}>字数 <span style={{ color: "#7c7a8a", fontWeight: "400" }}>（可选）</span></label>
            <input
              type="text"
              value={wordCount}
              onChange={(e) => setWordCount(e.target.value)}
              placeholder="默认800-1200"
              style={inputStyle}
              onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(139,92,246,0.2)"}
              onKeyDown={(e) => { if (e.key === "Enter" && !loading) handleGenerate(); }}
            />
          </div>
        </div>

        {/* Optional toggles */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
          <button
            onClick={() => setShowOpening(!showOpening)}
            style={{
              ...toggleBtnStyle,
              background: showOpening
                ? "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))"
                : "rgba(255,255,255,0.03)",
              borderColor: showOpening ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.08)",
            }}
          >
            <span style={{ fontSize: "14px" }}>{showOpening ? "✦" : "+"}</span>
            自定义开头
          </button>
          <button
            onClick={() => setShowReference(!showReference)}
            style={{
              ...toggleBtnStyle,
              background: showReference
                ? "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(236,72,153,0.15))"
                : "rgba(255,255,255,0.03)",
              borderColor: showReference ? "rgba(139,92,246,0.4)" : "rgba(255,255,255,0.08)",
            }}
          >
            <span style={{ fontSize: "14px" }}>{showReference ? "✦" : "+"}</span>
            参考范文
          </button>
        </div>

        {/* Custom Opening */}
        {showOpening && (
          <div style={{ marginBottom: "20px", animation: "fadeIn 0.3s ease" }}>
            <label style={labelStyle}>自定义开头 <span style={{ color: "#7c7a8a", fontWeight: "400" }}>（不填则使用默认开头）</span></label>
            <textarea
              value={customOpening}
              onChange={(e) => setCustomOpening(e.target.value)}
              placeholder="输入你想要的文案开头，生成时会一字不差地使用..."
              rows={3}
              style={textareaStyle}
              onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(139,92,246,0.2)"}
            />
          </div>
        )}

        {/* Reference Text */}
        {showReference && (
          <div style={{ marginBottom: "20px", animation: "fadeIn 0.3s ease" }}>
            <label style={labelStyle}>参考范文 <span style={{ color: "#7c7a8a", fontWeight: "400" }}>（粘贴一篇范文，AI 会模仿其风格）</span></label>
            <textarea
              value={referenceText}
              onChange={(e) => setReferenceText(e.target.value)}
              placeholder="粘贴一篇你喜欢的文案作为风格参考..."
              rows={6}
              style={textareaStyle}
              onFocus={(e) => e.target.style.borderColor = "#8b5cf6"}
              onBlur={(e) => e.target.style.borderColor = "rgba(139,92,246,0.2)"}
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{
            padding: "12px 16px", marginBottom: "20px", borderRadius: "10px",
            background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)",
            color: "#fca5a5", fontSize: "13px",
          }}>{error}</div>
        )}

        {/* Action Buttons */}
        <div style={{ display: "flex", gap: "10px", marginBottom: "36px" }}>
          <button
            onClick={handleGenerate}
            disabled={loading}
            style={{
              flex: 1, padding: "14px 24px", border: "none", borderRadius: "12px",
              background: loading
                ? "rgba(139,92,246,0.3)"
                : "linear-gradient(135deg, #8b5cf6, #a855f7, #ec4899)",
              color: "#fff", fontSize: "15px", fontWeight: "600",
              cursor: loading ? "wait" : "pointer",
              transition: "all 0.3s ease",
              boxShadow: loading ? "none" : "0 4px 24px rgba(139,92,246,0.3)",
              letterSpacing: "1px",
            }}
          >
            {loading ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                <span style={{
                  display: "inline-block", width: "16px", height: "16px",
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderTopColor: "#fff", borderRadius: "50%",
                  animation: "spin 0.8s linear infinite",
                }} />
                正在生成...
              </span>
            ) : "生成文案"}
          </button>
          <button
            onClick={handleClear}
            style={{
              padding: "14px 20px", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: "12px", background: "rgba(255,255,255,0.03)",
              color: "#7c7a8a", fontSize: "14px", cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >清空</button>
        </div>

        {/* Result */}
        {result && (
          <div style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(139,92,246,0.15)",
            borderRadius: "16px", padding: "28px",
            position: "relative",
            animation: "fadeIn 0.5s ease",
          }}>
            <div style={{
              display: "flex", justifyContent: "space-between",
              alignItems: "center", marginBottom: "20px",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{
                  fontSize: "12px", color: "#a78bfa",
                  padding: "4px 10px", borderRadius: "6px",
                  background: "rgba(139,92,246,0.1)",
                  letterSpacing: "1px",
                }}>生成结果</span>
                <span style={{ fontSize: "12px", color: "#7c7a8a" }}>
                  {charCount} 字
                </span>
              </div>
              <button
                onClick={handleCopy}
                style={{
                  padding: "6px 14px", border: "1px solid rgba(139,92,246,0.3)",
                  borderRadius: "8px", background: copied
                    ? "rgba(34,197,94,0.15)" : "rgba(139,92,246,0.1)",
                  color: copied ? "#86efac" : "#c4b5fd",
                  fontSize: "12px", cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >{copied ? "✓ 已复制" : "复制文案"}</button>
            </div>
            <div style={{
              fontSize: "15px", lineHeight: "1.9", color: "#d4d2e0",
              whiteSpace: "pre-wrap", wordBreak: "break-word",
            }}>{result}</div>
          </div>
        )}

        {/* Footer */}
        <div style={{
          marginTop: "48px", textAlign: "center",
          fontSize: "11px", color: "#3a3848",
        }}>
          X科技实验室 · AI科普文案引擎 · Powered by Claude
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        ::placeholder { color: #4a4858; }
        textarea::-webkit-scrollbar { width: 4px; }
        textarea::-webkit-scrollbar-track { background: transparent; }
        textarea::-webkit-scrollbar-thumb { background: rgba(139,92,246,0.2); border-radius: 4px; }
      `}</style>
    </div>
  );
}

const labelStyle = {
  display: "block", marginBottom: "8px",
  fontSize: "13px", fontWeight: "600", color: "#a8a6b4",
  letterSpacing: "0.5px",
};

const inputStyle = {
  width: "100%", padding: "14px 16px",
  background: "rgba(255,255,255,0.04)",
  border: "1px solid rgba(139,92,246,0.2)",
  borderRadius: "12px", color: "#e8e6f0",
  fontSize: "15px", outline: "none",
  transition: "border-color 0.2s ease",
  boxSizing: "border-box",
};

const textareaStyle = {
  ...inputStyle, resize: "vertical",
  fontFamily: "'Noto Sans SC', sans-serif",
  lineHeight: "1.7",
};

const toggleBtnStyle = {
  display: "inline-flex", alignItems: "center", gap: "6px",
  padding: "8px 16px", borderRadius: "10px",
  border: "1px solid", fontSize: "13px", fontWeight: "500",
  color: "#c4b5fd", cursor: "pointer",
  transition: "all 0.2s ease",
  fontFamily: "'Noto Sans SC', sans-serif",
};
