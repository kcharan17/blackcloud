import { useState, useRef, useEffect, useCallback } from "react";

const THEMES = {
  professional: {
    bg: "linear-gradient(135deg, #0f1117 0%, #141720 100%)",
    sidebar: "rgba(10,11,16,0.98)", panel: "rgba(15,16,22,0.97)", header: "rgba(12,13,19,0.95)", inputBg: "rgba(18,20,28,0.95)",
    border: "rgba(99,120,200,0.18)", accent: "#6b8cff", accentGrad: "linear-gradient(135deg, #6b8cff, #a78bfa)",
    bubble: "linear-gradient(135deg, #1a1f35, #1e2440)", bubbleUser: "linear-gradient(135deg, #1e2d5a, #253468)",
    text: "#e2e8f0", textMuted: "#94a3b8", textDim: "#475569", glow: "rgba(107,140,255,0.1)",
    tag: "PROFESSIONAL", onlineColor: "#34d399", codeBg: "#0d1117", codeText: "#e6edf3",
  },
  playful: {
    bg: "linear-gradient(135deg, #0a0f1e 0%, #0d1426 100%)",
    sidebar: "rgba(8,10,20,0.98)", panel: "rgba(10,12,22,0.97)", header: "rgba(8,10,18,0.95)", inputBg: "rgba(12,15,26,0.95)",
    border: "rgba(236,72,153,0.2)", accent: "#f472b6", accentGrad: "linear-gradient(135deg, #f472b6, #fb923c)",
    bubble: "linear-gradient(135deg, #1a0f2e, #1e1230)", bubbleUser: "linear-gradient(135deg, #2d0f3a, #3b1248)",
    text: "#fce7f3", textMuted: "#f9a8d4", textDim: "#9d4edd", glow: "rgba(244,114,182,0.1)",
    tag: "PLAYFUL", onlineColor: "#fb923c", codeBg: "#1a0f2e", codeText: "#fce7f3",
  },
  educational: {
    bg: "linear-gradient(135deg, #0a1628 0%, #0c1a30 100%)",
    sidebar: "rgba(8,14,24,0.98)", panel: "rgba(10,16,26,0.97)", header: "rgba(8,12,22,0.95)", inputBg: "rgba(10,16,28,0.95)",
    border: "rgba(16,185,129,0.2)", accent: "#34d399", accentGrad: "linear-gradient(135deg, #34d399, #60a5fa)",
    bubble: "linear-gradient(135deg, #0a1f1a, #0c2420)", bubbleUser: "linear-gradient(135deg, #0a2040, #0c2850)",
    text: "#ecfdf5", textMuted: "#6ee7b7", textDim: "#065f46", glow: "rgba(52,211,153,0.1)",
    tag: "EDUCATIONAL", onlineColor: "#34d399", codeBg: "#0a1f1a", codeText: "#ecfdf5",
  },
  minimal: {
    bg: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
    sidebar: "rgba(248,250,252,0.98)", panel: "rgba(255,255,255,0.97)", header: "rgba(248,250,252,0.95)", inputBg: "rgba(241,245,249,0.95)",
    border: "rgba(148,163,184,0.25)", accent: "#6366f1", accentGrad: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    bubble: "linear-gradient(135deg, #f1f5f9, #e2e8f0)", bubbleUser: "linear-gradient(135deg, #ede9fe, #ddd6fe)",
    text: "#1e293b", textMuted: "#475569", textDim: "#94a3b8", glow: "rgba(99,102,241,0.07)",
    tag: "MINIMAL", onlineColor: "#10b981", codeBg: "#1e293b", codeText: "#f8fafc",
  },
};

const DEFAULT_SETTINGS = {
  assistantName: "BlackCloud", personality: "professional", responseLength: "balanced",
  fontSize: "medium", userName: "sir", customName: "", theme: "professional", lightMode: false,
};

const PERSONALITIES = {
  professional: `You are {name} — an elite, sophisticated AI assistant. Precise, calm, confident. Direct and helpful with occasional dry wit.`,
  friendly: `You are {name} — warm, enthusiastic, encouraging. Easy to talk to, cheerful, positive.`,
  formal: `You are {name} — strictly professional. Complete sentences, serious tone always.`,
  sarcastic: `You are {name} — witty and sarcastic but genuinely helpful. Can't resist a clever remark.`,
  educational: `You are {name} — a patient teaching assistant. Clear explanations, good examples, encourages curiosity.`,
};

const RESPONSE_LENGTHS = {
  concise: "Default to short responses of 1-3 sentences. BUT if the user explicitly asks for detail, explanation, or uses words like 'explain', 'in detail', 'elaborate', 'tell me more', 'how does', 'why does' — give a full detailed answer for that specific message.",
  balanced: "Keep responses clear and complete but not overly long. Match length to the complexity of the question.",
  detailed: "Give thorough, detailed responses with full explanations by default.",
};

const FONT_SIZES = { small: "13px", medium: "15px", large: "17px" };
const MAX_CHARS = 2000;
const GROQ_KEY = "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";

const SUGGESTED_PROMPTS = [
  "What can you help me with?",
  "Tell me something interesting",
  "Help me brainstorm an idea",
  "Write me a code example",
];

const getAddress = (s) => s.userName === "by name" ? (s.customName || "friend") : s.userName;
const buildSystemPrompt = (s) => {
  const p = PERSONALITIES[s.personality].replace("{name}", s.assistantName);
  return `${p} Address the user as "${getAddress(s)}". ${RESPONSE_LENGTHS[s.responseLength]} Remember the full conversation context.`;
};
const makeSession = (settings) => ({
  id: Date.now().toString(), title: "New Session",
  createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  messages: [{ role: "assistant", content: `${settings.assistantName} online. All systems operational. How may I assist you, ${getAddress(settings)}?`, time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) }]
});
const summariseTitle = (messages) => {
  const first = messages.find(m => m.role === "user");
  if (!first) return "New Session";
  return first.content.length > 30 ? first.content.slice(0, 30) + "…" : first.content;
};
const now = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// ── Code Block Renderer ────────────────────────────────────────────────────
function renderMessageContent(content, t) {
  const parts = content.split(/(```[\s\S]*?```)/g);
  return parts.map((part, i) => {
    if (part.startsWith("```")) {
      const lines = part.slice(3, -3).split("\n");
      const lang = lines[0].trim();
      const code = lines.slice(1).join("\n");
      return (
        <div key={i} style={{ position: "relative", margin: "10px 0", borderRadius: "10px", overflow: "hidden", border: `1px solid ${t.border}` }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "7px 14px", background: "rgba(0,0,0,0.35)", borderBottom: `1px solid ${t.border}` }}>
            <span style={{ fontSize: "11px", color: t.accent, fontFamily: "'Courier New',monospace", letterSpacing: "1.5px" }}>{lang || "CODE"}</span>
            <button onClick={() => navigator.clipboard.writeText(code)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textDim, fontSize: "11px", fontFamily: "'Courier New',monospace", letterSpacing: "1px", transition: "color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.color = t.accent}
              onMouseLeave={e => e.currentTarget.style.color = t.textDim}
            >COPY</button>
          </div>
          <pre style={{ margin: 0, padding: "14px 16px", background: t.codeBg, color: t.codeText, fontSize: "13px", fontFamily: "'Courier New','Fira Code',monospace", overflowX: "auto", lineHeight: "1.7", whiteSpace: "pre" }}>{code}</pre>
        </div>
      );
    }
    return <span key={i} style={{ whiteSpace: "pre-wrap" }}>{part}</span>;
  });
}

function ThinkingSpinner({ t, name }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginBottom: "28px", animation: "fadeUp 0.3s ease forwards" }}>
      <div style={{ fontSize: "11px", letterSpacing: "2px", marginBottom: "7px", fontFamily: "'Courier New',monospace", fontWeight: "600", color: t.accent }}>{name.toUpperCase()}</div>
      <div style={{ padding: "14px 20px", borderRadius: "18px 18px 18px 4px", background: t.bubble, border: `1px solid ${t.border}`, display: "flex", alignItems: "center", gap: "10px" }}>
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          {[0, 1, 2].map(i => (<div key={i} style={{ width: "7px", height: "7px", borderRadius: "50%", background: t.accent, animation: `dotBounce 1.2s ease-in-out infinite`, animationDelay: `${i * 0.2}s`, opacity: 0.7 }} />))}
        </div>
        <span style={{ fontSize: "12px", color: t.textDim, fontFamily: "'Courier New',monospace", letterSpacing: "1.5px" }}>THINKING...</span>
      </div>
    </div>
  );
}

// ── Icons ──────────────────────────────────────────────────────────────────
const Logo = ({ accent, muted }) => (
  <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
    <circle cx="15" cy="15" r="13.5" stroke="url(#lg)" strokeWidth="1.2"/>
    <circle cx="15" cy="15" r="8" stroke="url(#lg)" strokeWidth="0.8" opacity="0.35"/>
    <circle cx="15" cy="15" r="3.5" fill="url(#lg)"/><circle cx="15" cy="15" r="1.5" fill="white"/>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="30" y2="30" gradientUnits="userSpaceOnUse"><stop stopColor={accent}/><stop offset="1" stopColor={muted}/></linearGradient></defs>
  </svg>
);
const SendIcon = () => (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>);
const CopyIcon = () => (<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>);
const PlusIcon = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>);
const TrashIcon = () => (<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>);
const MenuIcon = () => (<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>);
const SettingsIcon = () => (<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>);
const CloseIcon = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>);
const ThumbUpIcon = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>);
const ThumbDownIcon = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/><path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>);
const ClearIcon = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/></svg>);
const CopyAllIcon = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>);
const SunIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>);
const MoonIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>);
const ExportIcon = () => (<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>);
const ChevronDownIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>);

const applyLightMode = (t) => ({
  ...t,
  bg: "linear-gradient(135deg, #f0f4ff 0%, #e8eeff 100%)",
  sidebar: "rgba(255,255,255,0.98)", panel: "rgba(255,255,255,0.97)", header: "rgba(248,250,252,0.95)", inputBg: "rgba(241,245,249,0.95)",
  border: "rgba(99,120,200,0.2)", bubble: "linear-gradient(135deg, #f1f5f9, #e8eeff)", bubbleUser: "linear-gradient(135deg, #dbe4ff, #c7d2fe)",
  text: "#1e293b", textMuted: "#475569", textDim: "#94a3b8", glow: "rgba(107,140,255,0.08)", codeBg: "#1e293b", codeText: "#f8fafc",
});

// ── Welcome Screen ─────────────────────────────────────────────────────────
function WelcomeScreen({ settings, onPrompt, t }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", animation: "fadeUp 0.5s ease forwards" }}>
      <div style={{ animation: "float 3s ease-in-out infinite", marginBottom: "20px" }}><Logo accent={t.accent} muted={t.textMuted} /></div>
      <div style={{ fontSize: "24px", fontWeight: "700", letterSpacing: "4px", background: t.accentGrad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Courier New',monospace", marginBottom: "8px", textAlign: "center" }}>
        {settings.assistantName.toUpperCase()}
      </div>
      <div style={{ fontSize: "13px", color: t.textDim, marginBottom: "20px", textAlign: "center" }}>How can I help you today, {getAddress(settings)}?</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center", maxWidth: "440px" }}>
        {SUGGESTED_PROMPTS.map((prompt, i) => (
          <button key={i} onClick={() => onPrompt(prompt)} style={{ padding: "10px 16px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "20px", color: t.textMuted, cursor: "pointer", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", transition: "all 0.2s", animation: "fadeUp 0.4s ease forwards", animationDelay: `${i * 0.08}s`, opacity: 0 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.color = t.accent; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.color = t.textMuted; e.currentTarget.style.transform = "translateY(0)"; }}
          >{prompt}</button>
        ))}
      </div>
    </div>
  );
}

// ── Message ────────────────────────────────────────────────────────────────
function Message({ msg, index, t, fontSize, name }) {
  const [copied, setCopied] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [hovered, setHovered] = useState(false);
  const isUser = msg.role === "user";
  const copy = () => { navigator.clipboard.writeText(msg.content); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start", marginBottom: "20px", animation: "fadeUp 0.35s ease forwards", animationDelay: `${Math.min(index, 5) * 0.04}s`, opacity: 0 }}>
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "7px", flexDirection: isUser ? "row-reverse" : "row" }}>
        <div style={{ fontSize: "11px", letterSpacing: "2px", fontFamily: "'Courier New',monospace", fontWeight: "600", color: isUser ? t.textMuted : t.accent }}>{isUser ? "YOU" : name.toUpperCase()}</div>
        {msg.time && <div style={{ fontSize: "10px", color: t.textDim, fontFamily: "'Courier New',monospace" }}>{msg.time}</div>}
      </div>
      <div style={{ maxWidth: "80%", position: "relative" }}>
        <div style={{ padding: "14px 18px", borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px", background: isUser ? t.bubbleUser : t.bubble, border: `1px solid ${t.border}`, color: t.text, fontSize, lineHeight: "1.85", fontFamily: "'Segoe UI',sans-serif", boxShadow: hovered ? "0 6px 28px rgba(0,0,0,0.15)" : "0 2px 12px rgba(0,0,0,0.08)", transition: "box-shadow 0.25s ease" }}>
          {renderMessageContent(msg.content, t)}
        </div>
        {!isUser && (
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "6px", opacity: hovered ? 1 : 0, transform: hovered ? "translateY(0)" : "translateY(-3px)", transition: "all 0.2s ease", height: hovered ? "auto" : "0px", overflow: "hidden" }}>
            <button onClick={copy} style={{ background: "none", border: "none", cursor: "pointer", color: copied ? t.accent : t.textDim, fontSize: "11px", letterSpacing: "1.5px", fontFamily: "'Courier New',monospace", display: "flex", alignItems: "center", gap: "4px", padding: "2px 5px", transition: "color 0.2s" }}>
              <CopyIcon /> {copied ? "COPIED!" : "COPY"}
            </button>
            <div style={{ width: "1px", height: "10px", background: t.border }} />
            <button onClick={() => setReaction(r => r === "up" ? null : "up")} style={{ background: "none", border: "none", cursor: "pointer", color: reaction === "up" ? t.accent : t.textDim, padding: "2px 4px", transition: "all 0.2s", transform: reaction === "up" ? "scale(1.25)" : "scale(1)" }}><ThumbUpIcon /></button>
            <button onClick={() => setReaction(r => r === "down" ? null : "down")} style={{ background: "none", border: "none", cursor: "pointer", color: reaction === "down" ? "#f87171" : t.textDim, padding: "2px 4px", transition: "all 0.2s", transform: reaction === "down" ? "scale(1.25)" : "scale(1)" }}><ThumbDownIcon /></button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Settings Panel ─────────────────────────────────────────────────────────
function SettingsPanel({ settings, onSave, onClose }) {
  const [draft, setDraft] = useState({ ...settings });
  const t = settings.lightMode ? applyLightMode(THEMES[draft.theme]) : THEMES[draft.theme];
  const Btn = ({ value, current, field, label }) => (
    <button onClick={() => setDraft(d => ({ ...d, [field]: value }))} style={{ padding: "8px 14px", borderRadius: "8px", border: current === value ? `1px solid ${t.accent}` : `1px solid ${t.border}`, background: current === value ? t.glow : "transparent", color: current === value ? t.accent : t.textDim, cursor: "pointer", fontSize: "12px", fontFamily: "'Segoe UI',sans-serif", fontWeight: current === value ? "600" : "400", transition: "all 0.2s" }}>{label}</button>
  );
  const Section = ({ label, children }) => (
    <div style={{ marginBottom: "22px" }}>
      <div style={{ fontSize: "10px", letterSpacing: "2.5px", color: t.textDim, fontFamily: "'Courier New',monospace", fontWeight: "600", marginBottom: "10px" }}>{label}</div>
      {children}
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: "480px", background: draft.theme === "minimal" || draft.lightMode ? "#ffffff" : "linear-gradient(160deg,#0e1018,#0a0c14)", border: `1px solid ${t.border}`, borderRadius: "18px", boxShadow: `0 0 60px ${t.glow}`, overflow: "hidden", animation: "scaleIn 0.25s ease forwards" }}>
        <div style={{ padding: "18px 22px 14px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "2.5px", background: t.accentGrad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Courier New',monospace" }}>SETTINGS</div>
            <div style={{ fontSize: "11px", color: t.textDim, marginTop: "2px" }}>Customize your assistant</div>
          </div>
          <button onClick={onClose} style={{ background: t.glow, border: `1px solid ${t.border}`, borderRadius: "8px", color: t.textDim, cursor: "pointer", padding: "6px", display: "flex" }}><CloseIcon /></button>
        </div>
        <div style={{ padding: "20px 22px", maxHeight: "58vh", overflowY: "auto" }}>
          <Section label="INTERFACE LOOK">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[{ v: "professional", label: "💼 Professional" }, { v: "playful", label: "🎨 Playful" }, { v: "educational", label: "📚 Educational" }, { v: "minimal", label: "🤍 Minimal" }].map(({ v, label }) => <Btn key={v} value={v} current={draft.theme} field="theme" label={label} />)}
            </div>
          </Section>
          <Section label="ASSISTANT NAME">
            <input value={draft.assistantName} onChange={e => setDraft(d => ({ ...d, assistantName: e.target.value }))} placeholder="BlackCloud" style={{ width: "100%", padding: "10px 14px", background: draft.theme === "minimal" || draft.lightMode ? "#f8fafc" : "rgba(15,15,28,0.9)", border: `1px solid ${t.border}`, borderRadius: "9px", color: t.text, fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", boxSizing: "border-box", outline: "none" }} onFocus={e => e.target.style.borderColor = t.accent} onBlur={e => e.target.style.borderColor = t.border} />
          </Section>
          <Section label="HOW SHOULD IT ADDRESS YOU?">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
              {["sir", "ma'am", "boss", "friend", "by name"].map(v => <Btn key={v} value={v} current={draft.userName} field="userName" label={v.charAt(0).toUpperCase() + v.slice(1)} />)}
            </div>
            {draft.userName === "by name" && (
              <input value={draft.customName} onChange={e => setDraft(d => ({ ...d, customName: e.target.value }))} placeholder="Enter your name..." autoFocus style={{ width: "100%", padding: "10px 14px", background: draft.theme === "minimal" || draft.lightMode ? "#f8fafc" : "rgba(15,15,28,0.9)", border: `1px solid ${t.accent}`, borderRadius: "9px", color: t.text, fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", boxSizing: "border-box", outline: "none" }} />
            )}
          </Section>
          <Section label="PERSONALITY">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[{ v: "professional", label: "Professional" }, { v: "friendly", label: "Friendly" }, { v: "formal", label: "Formal" }, { v: "sarcastic", label: "Sarcastic" }, { v: "educational", label: "Educational" }].map(({ v, label }) => <Btn key={v} value={v} current={draft.personality} field="personality" label={label} />)}
            </div>
          </Section>
          <Section label="RESPONSE LENGTH">
            <div style={{ display: "flex", gap: "8px" }}>
              {[{ v: "concise", label: "Concise" }, { v: "balanced", label: "Balanced" }, { v: "detailed", label: "Detailed" }].map(({ v, label }) => <Btn key={v} value={v} current={draft.responseLength} field="responseLength" label={label} />)}
            </div>
          </Section>
          <Section label="FONT SIZE">
            <div style={{ display: "flex", gap: "8px" }}>
              {[{ v: "small", label: "Small" }, { v: "medium", label: "Medium" }, { v: "large", label: "Large" }].map(({ v, label }) => <Btn key={v} value={v} current={draft.fontSize} field="fontSize" label={label} />)}
            </div>
          </Section>
          <div style={{ padding: "12px 16px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "10px" }}>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: t.textDim, fontFamily: "'Courier New',monospace", marginBottom: "6px" }}>PREVIEW</div>
            <div style={{ fontSize: FONT_SIZES[draft.fontSize], color: t.text, lineHeight: "1.7", fontFamily: "'Segoe UI',sans-serif" }}>
              {draft.assistantName || "BlackCloud"} online. How may I assist you, {draft.userName === "by name" ? (draft.customName || "friend") : draft.userName}?
            </div>
          </div>
        </div>
        <div style={{ padding: "12px 22px", borderTop: `1px solid ${t.border}`, display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "9px 18px", background: "transparent", border: `1px solid ${t.border}`, borderRadius: "8px", color: t.textDim, cursor: "pointer", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif" }}>Cancel</button>
          <button onClick={() => onSave(draft)} style={{ padding: "9px 22px", background: t.accentGrad, border: "none", borderRadius: "8px", color: "white", cursor: "pointer", fontSize: "13px", fontWeight: "600", fontFamily: "'Segoe UI',sans-serif" }}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

// ── Export Menu ────────────────────────────────────────────────────────────
function ExportMenu({ messages, assistantName, t, onClose }) {
  const exportTxt = () => {
    const text = messages.map(m => `[${m.time || ""}] ${m.role === "user" ? "YOU" : assistantName.toUpperCase()}:\n${m.content}`).join("\n\n---\n\n");
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `${assistantName}-chat-${new Date().toLocaleDateString().replace(/\//g, "-")}.txt`;
    a.click(); onClose();
  };
  const exportJson = () => {
    const json = JSON.stringify({ assistant: assistantName, exported: new Date().toISOString(), messages: messages.map(m => ({ role: m.role, content: m.content, time: m.time })) }, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `${assistantName}-chat-${new Date().toLocaleDateString().replace(/\//g, "-")}.json`;
    a.click(); onClose();
  };
  const printChat = () => { window.print(); onClose(); };

  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 40, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: "14px", padding: "6px", minWidth: "200px", boxShadow: `0 20px 60px rgba(0,0,0,0.3)`, animation: "scaleIn 0.2s ease forwards" }}>
        <div style={{ padding: "10px 14px 8px", fontSize: "10px", letterSpacing: "2.5px", color: t.textDim, fontFamily: "'Courier New',monospace", fontWeight: "600" }}>EXPORT CHAT</div>
        {[
          { label: "📄 Save as .txt", onClick: exportTxt },
          { label: "📋 Save as .json", onClick: exportJson },
          { label: "🖨️ Print / Save PDF", onClick: printChat },
        ].map(({ label, onClick }) => (
          <button key={label} onClick={onClick} style={{ width: "100%", padding: "10px 14px", background: "transparent", border: "none", borderRadius: "8px", color: t.text, cursor: "pointer", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", textAlign: "left", transition: "background 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.background = t.glow}
            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
          >{label}</button>
        ))}
      </div>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────
function Sidebar({ sessions, activeId, onSelect, onNew, onDelete, visible, t }) {
  return (
    <div style={{ width: visible ? "240px" : "0px", minWidth: visible ? "240px" : "0px", overflow: "hidden", transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)", borderRight: visible ? `1px solid ${t.border}` : "none", background: t.sidebar, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "18px 12px 12px", borderBottom: `1px solid ${t.border}` }}>
        <div style={{ fontSize: "10px", letterSpacing: "3px", color: t.textDim, fontFamily: "'Courier New',monospace", marginBottom: "10px", fontWeight: "600" }}>SESSIONS</div>
        <button onClick={onNew} style={{ width: "100%", padding: "9px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "9px", color: t.accent, cursor: "pointer", fontSize: "11px", letterSpacing: "1.5px", fontFamily: "'Courier New',monospace", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", transition: "all 0.2s", fontWeight: "600" }} onMouseEnter={e => e.currentTarget.style.borderColor = t.accent} onMouseLeave={e => e.currentTarget.style.borderColor = t.border}>
          <PlusIcon /> NEW SESSION
        </button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "6px" }}>
        {sessions.map((s, i) => (
          <div key={s.id} onClick={() => onSelect(s.id)} style={{ padding: "9px 10px", borderRadius: "8px", marginBottom: "3px", background: s.id === activeId ? t.glow : "transparent", border: s.id === activeId ? `1px solid ${t.border}` : "1px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.2s", gap: "7px", animation: "fadeUp 0.3s ease forwards", animationDelay: `${i * 0.03}s`, opacity: 0 }}
            onMouseEnter={e => { if (s.id !== activeId) e.currentTarget.style.background = t.glow; }}
            onMouseLeave={e => { if (s.id !== activeId) e.currentTarget.style.background = "transparent"; }}
          >
            <div style={{ flex: 1, overflow: "hidden" }}>
              <div style={{ fontSize: "12px", color: s.id === activeId ? t.accent : t.textMuted, fontFamily: "'Segoe UI',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: s.id === activeId ? "600" : "400", marginBottom: "2px" }}>{s.title}</div>
              <div style={{ fontSize: "10px", color: t.textDim, fontFamily: "'Courier New',monospace" }}>{s.createdAt} · {s.messages.length - 1} msgs</div>
            </div>
            {sessions.length > 1 && (
              <button onClick={e => { e.stopPropagation(); onDelete(s.id); }} style={{ background: "none", border: "none", cursor: "pointer", color: t.textDim, padding: "3px", borderRadius: "5px", transition: "color 0.2s", flexShrink: 0 }} onMouseEnter={e => e.currentTarget.style.color = "#f87171"} onMouseLeave={e => e.currentTarget.style.color = t.textDim}>
                <TrashIcon />
              </button>
            )}
          </div>
        ))}
      </div>
      <div style={{ padding: "8px 12px", borderTop: `1px solid ${t.border}` }}>
        <div style={{ fontSize: "10px", color: t.textDim, letterSpacing: "1.5px", fontFamily: "'Courier New',monospace", textAlign: "center" }}>
          {sessions.reduce((a, s) => a + s.messages.length - 1, 0)} TOTAL MESSAGES
        </div>
      </div>
    </div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [sessions, setSessions] = useState([makeSession(DEFAULT_SETTINGS)]);
  const [activeId, setActiveId] = useState(sessions[0].id);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [streamText, setStreamText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebar] = useState(window.innerWidth > 600);
  const [showSettings, setShowSettings] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [copyAllDone, setCopyAllDone] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const scrollRef = useRef(null);
  const userScrolled = useRef(false);

  const rawTheme = THEMES[settings.theme];
  const t = settings.lightMode ? applyLightMode(rawTheme) : rawTheme;
  const activeSession = sessions.find(s => s.id === activeId);
  const messages = activeSession?.messages ?? [];
  const fontSize = FONT_SIZES[settings.fontSize];
  const isFirstMessage = messages.length <= 1;
  const charCount = input.length;
  const charOver = charCount > MAX_CHARS;

  // Smart scroll — only auto scroll if user hasn't scrolled up
  useEffect(() => {
    if (!userScrolled.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, streamText, isThinking]);

  // Reset userScrolled when new session selected
  useEffect(() => { userScrolled.current = false; setShowScrollBtn(false); }, [activeId]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    userScrolled.current = !atBottom;
    setShowScrollBtn(!atBottom && (isStreaming || isThinking));
  };

  const scrollToBottom = () => {
    userScrolled.current = false;
    setShowScrollBtn(false);
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }, [input]);

  const updateSession = (id, updater) => setSessions(prev => prev.map(s => s.id === id ? updater(s) : s));

  const clearChat = () => {
    updateSession(activeId, s => ({
      ...s, title: "New Session",
      messages: [{ role: "assistant", content: `${settings.assistantName} online. Chat cleared. How may I assist you, ${getAddress(settings)}?`, time: now() }]
    }));
  };

  const copyAllChat = () => {
    const text = messages.map(m => `${m.role === "user" ? "YOU" : settings.assistantName.toUpperCase()} [${m.time || ""}]: ${m.content}`).join("\n\n");
    navigator.clipboard.writeText(text);
    setCopyAllDone(true);
    setTimeout(() => setCopyAllDone(false), 2000);
  };

  const sendMessage = useCallback(async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming || charOver) return;
    const userMsg = { role: "user", content: text, time: now() };
    const newMessages = [...messages, userMsg];
    updateSession(activeId, s => ({ ...s, messages: newMessages, title: summariseTitle(newMessages) }));
    setInput("");
    setIsThinking(true);
    setIsStreaming(false);
    setStreamText("");
    setError(null);
    userScrolled.current = false;
    try {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${GROQ_KEY}` },
        body: JSON.stringify({ model: "llama-3.3-70b-versatile", max_tokens: 1500, messages: [{ role: "system", content: buildSystemPrompt(settings) }, ...newMessages.map(m => ({ role: m.role, content: m.content }))] }),
      });
      const data = await response.json();
      if (data.error) { setIsThinking(false); setError(`Error: ${data.error.message}`); return; }
      const fullReply = data.choices?.[0]?.message?.content ?? "No response received.";
      setIsThinking(false);
      setIsStreaming(true);
      let i = 0;
      const interval = setInterval(() => {
        i++;
        setStreamText(fullReply.slice(0, i));
        if (i >= fullReply.length) {
          clearInterval(interval);
          setIsStreaming(false);
          setStreamText("");
          setShowScrollBtn(false);
          updateSession(activeId, s => ({ ...s, messages: [...newMessages, { role: "assistant", content: fullReply, time: now() }] }));
          setTimeout(() => textareaRef.current?.focus(), 50);
        }
      }, 8);
    } catch {
      setIsThinking(false);
      setIsStreaming(false);
      setError("Network error — please check your connection and try again.");
    }
  }, [input, messages, activeId, settings, isStreaming, charOver]);

  const handleKeyDown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };
  const newSession = () => { const s = makeSession(settings); setSessions(prev => [s, ...prev]); setActiveId(s.id); setError(null); setInput(""); };
  const deleteSession = id => { setSessions(prev => { const next = prev.filter(s => s.id !== id); if (id === activeId) setActiveId(next[0].id); return next; }); };

  const IconBtn = ({ onClick, title, children, active }) => (
    <button onClick={onClick} title={title} style={{ background: t.glow, border: `1px solid ${active ? t.accent : t.border}`, borderRadius: "8px", color: active ? t.accent : t.textDim, cursor: "pointer", padding: "6px", display: "flex", transition: "all 0.2s" }}
      onMouseEnter={e => { e.currentTarget.style.color = t.accent; e.currentTarget.style.borderColor = t.accent; }}
      onMouseLeave={e => { e.currentTarget.style.color = active ? t.accent : t.textDim; e.currentTarget.style.borderColor = active ? t.accent : t.border; }}
    >{children}</button>
  );

  return (
    <div style={{ width: "100vw", height: "100vh", background: t.bg, display: "flex", alignItems: "stretch", justifyContent: "center", padding: "0", fontFamily: "'Segoe UI','Helvetica Neue',sans-serif", overflow: "hidden", position: "relative", transition: "background 0.4s ease" }}>
      <div style={{ position: "fixed", top: "-15%", left: "-10%", width: "500px", height: "500px", pointerEvents: "none", background: `radial-gradient(circle,${t.glow} 0%,transparent 65%)`, borderRadius: "50%" }} />
      <div style={{ position: "fixed", bottom: "-15%", right: "-10%", width: "500px", height: "500px", pointerEvents: "none", background: `radial-gradient(circle,${t.glow} 0%,transparent 65%)`, borderRadius: "50%" }} />
      <style>{`
        @keyframes fadeUp      { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn     { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        @keyframes float       { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-7px)} }
        @keyframes pulse       { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes spin        { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes cursorBlink { 0%,100%{opacity:1} 50%{opacity:0} }
        @keyframes dotBounce   { 0%,80%,100%{transform:translateY(0);opacity:0.4} 40%{transform:translateY(-6px);opacity:1} }
        @keyframes slideUp     { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:translateY(0)} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:rgba(148,163,184,0.18);border-radius:4px}
        textarea{resize:none} textarea:focus{outline:none} input:focus{outline:none}
        @media(max-width:768px){ .shell{border-radius:0 !important;} } @media(max-width:500px){ .status-label{display:none !important;} .icon-gap{gap:4px !important;} .hide-mobile{display:none !impo
      `}</style>

      <div className="shell" style={{ width: "100%", maxWidth: "1400px", height: "100vh", display: "flex", borderRadius: "0", overflow: "hidden", border: `1px solid ${t.border}`, background: t.panel, backdropFilter: "blur(28px)", boxShadow: `0 0 80px ${t.glow}, 0 20px 60px rgba(0,0,0,0.2)`, position: "relative", zIndex: 1, transition: "all 0.4s ease" }}>

        {showSettings && <SettingsPanel settings={settings} onSave={s => { setSettings(s); setShowSettings(false); }} onClose={() => setShowSettings(false)} />}
        {showExport && <ExportMenu messages={messages} assistantName={settings.assistantName} t={t} onClose={() => setShowExport(false)} />}

        <Sidebar sessions={sessions} activeId={activeId} onSelect={id => { setActiveId(id); setError(null); }} onNew={newSession} onDelete={deleteSession} visible={sidebarOpen} t={t} />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

          {/* Header */}
          <div style={{ padding: "10px 12px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: t.header, flexShrink: 0, gap: "10px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
              <button onClick={() => setSidebar(v => !v)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textDim, padding: "4px", borderRadius: "6px", transition: "all 0.2s", display: "flex", flexShrink: 0 }} onMouseEnter={e => e.currentTarget.style.color = t.accent} onMouseLeave={e => e.currentTarget.style.color = t.textDim}><MenuIcon /></button>
              <div style={{ animation: "spin 14s linear infinite", flexShrink: 0 }}><Logo accent={t.accent} muted={t.textMuted} /></div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "3px", background: t.accentGrad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Courier New',monospace", whiteSpace: "nowrap" }}>
                  {settings.assistantName.toUpperCase()}
                </div>
                <div style={{ fontSize: "10px", letterSpacing: "1.5px", color: t.textDim, fontFamily: "'Courier New',monospace", marginTop: "1px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                  {isThinking ? "THINKING..." : isFirstMessage ? t.tag : (activeSession?.title ?? "READY")}
                </div>
              </div>
            </div>
            <div className="icon-gap" style={{ display: "flex", alignItems: "center", gap: "6px", flexShrink: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: isThinking ? t.accent : t.onlineColor, boxShadow: `0 0 6px ${isThinking ? t.accent : t.onlineColor}`, animation: "pulse 2.5s ease-in-out infinite", flexShrink: 0 }} />
                <span className="status-label" style={{ fontSize: "9px", color: isThinking ? t.accent : t.onlineColor, letterSpacing: "2px", fontFamily: "'Courier New',monospace", fontWeight: "600" }}>{isThinking ? "THINKING" : "ONLINE"}</span>
              </div>
              <IconBtn onClick={() => setSettings(s => ({ ...s, lightMode: !s.lightMode }))} title={settings.lightMode ? "Dark mode" : "Light mode"} active={settings.lightMode}>
                {settings.lightMode ? <MoonIcon /> : <SunIcon />}
              </IconBtn>
              {!isFirstMessage && <span className="hide-mobile"><IconBtn onClick={copyAllChat} title="Copy entire conversation" active={copyAtn>}
              {!isFirstMessage && <IconBtn onClick={() => setShowExport(true)} title="Export chat"><ExportIcon /></IconBtn>}
              {!isFirstMessage && <IconBtn onClick={clearChat} title="Clear chat"><ClearIcon /></IconBtn>}
              <IconBtn onClick={() => setShowSettings(true)} title="Settings"><SettingsIcon /></IconBtn>
            </div>
          </div>

          {/* Memory badge */}
          {!isFirstMessage && messages.length > 2 && (
            <div style={{ margin: "10px 18px 0", padding: "7px 12px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "8px", fontSize: "11px", letterSpacing: "1.5px", color: t.textDim, fontFamily: "'Courier New',monospace" }}>
              🧠 MEMORY ACTIVE — {messages.length - 1} MESSAGES IN CONTEXT
            </div>
          )}

          {/* Content */}
          {isFirstMessage && !isThinking ? (
            <WelcomeScreen settings={settings} onPrompt={p => sendMessage(p)} t={t} />
          ) : (
            <div ref={scrollRef} onScroll={handleScroll} style={{ flex: 1, overflowY: "auto", padding: "22px 22px 10px", display: "flex", flexDirection: "column", position: "relative" }}>
              {messages.map((msg, i) => <Message key={i} msg={msg} index={i} t={t} fontSize={fontSize} name={settings.assistantName} />)}
              {isThinking && <ThinkingSpinner t={t} name={settings.assistantName} />}
              {isStreaming && (
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginBottom: "28px", animation: "fadeUp 0.3s ease forwards" }}>
                  <div style={{ fontSize: "11px", letterSpacing: "2px", marginBottom: "7px", fontFamily: "'Courier New',monospace", fontWeight: "600", color: t.accent }}>{settings.assistantName.toUpperCase()}</div>
                  <div style={{ maxWidth: "80%" }}>
                    <div style={{ padding: "14px 18px", borderRadius: "18px 18px 18px 4px", background: t.bubble, border: `1px solid ${t.border}`, color: t.text, fontSize, lineHeight: "1.85", fontFamily: "'Segoe UI',sans-serif", whiteSpace: "pre-wrap" }}>
                      {streamText}<span style={{ display: "inline-block", width: "2px", height: "14px", background: t.accent, marginLeft: "2px", verticalAlign: "middle", animation: "cursorBlink 0.6s ease-in-out infinite" }} />
                    </div>
                  </div>
                </div>
              )}
              {error && (
                <div style={{ padding: "14px 18px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "12px", color: "#fca5a5", fontSize: "13px", marginBottom: "14px", fontFamily: "'Segoe UI',sans-serif", display: "flex", alignItems: "flex-start", gap: "10px" }}>
                  <span style={{ fontSize: "16px", flexShrink: 0 }}>⚠️</span>
                  <div>
                    <div style={{ fontWeight: "600", marginBottom: "4px" }}>Something went wrong</div>
                    <div style={{ opacity: 0.8, fontSize: "12px" }}>{error}</div>
                    <button onClick={() => setError(null)} style={{ marginTop: "8px", background: "rgba(239,68,68,0.15)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "6px", color: "#fca5a5", cursor: "pointer", fontSize: "11px", padding: "4px 10px", fontFamily: "'Segoe UI',sans-serif" }}>Dismiss</button>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />

              {/* Scroll to bottom button */}
              {showScrollBtn && (
                <button onClick={scrollToBottom} style={{ position: "sticky", bottom: "10px", alignSelf: "center", background: t.accentGrad, border: "none", borderRadius: "20px", color: "white", cursor: "pointer", padding: "8px 16px", fontSize: "12px", fontFamily: "'Courier New',monospace", letterSpacing: "1px", display: "flex", alignItems: "center", gap: "6px", boxShadow: `0 4px 20px ${t.glow}`, animation: "slideUp 0.3s ease forwards" }}>
                  <ChevronDownIcon /> SCROLL TO BOTTOM
                </button>
              )}
            </div>
          )}

          {/* Input */}
          <div style={{ padding: "12px 18px", borderTop: `1px solid ${t.border}`, background: t.header, display: "flex", flexDirection: "column", gap: "6px", flexShrink: 0 }}>
            <div style={{ display: "flex", gap: "8px", alignItems: "flex-end" }}>
              <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder={`Ask ${settings.assistantName} anything...`} rows={1}
                style={{ flex: 1, background: t.inputBg, border: `1px solid ${charOver ? "#f87171" : t.border}`, borderRadius: "11px", color: t.text, fontSize, padding: "12px 16px", fontFamily: "'Segoe UI',sans-serif", lineHeight: "1.6", boxSizing: "border-box", caretColor: t.accent, transition: "border-color 0.2s, box-shadow 0.2s" }}
                onFocus={e => { e.target.style.borderColor = charOver ? "#f87171" : t.accent; e.target.style.boxShadow = `0 0 0 3px ${charOver ? "rgba(248,113,113,0.1)" : t.glow}`; }}
                onBlur={e => { e.target.style.borderColor = charOver ? "#f87171" : t.border; e.target.style.boxShadow = "none"; }}
              />
              <button onClick={() => sendMessage()} disabled={!input.trim() || isStreaming || isThinking || charOver} style={{ width: "44px", height: "44px", borderRadius: "11px", border: "none", background: input.trim() && !isStreaming && !isThinking && !charOver ? t.accentGrad : "rgba(30,30,50,0.4)", color: input.trim() && !isStreaming && !isThinking && !charOver ? "white" : t.textDim, cursor: input.trim() && !isStreaming && !isThinking && !charOver ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0 }}>
                <SendIcon />
              </button>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingLeft: "4px" }}>
              <div style={{ fontSize: "9px", color: t.textDim, fontFamily: "'Courier New',monospace", letterSpacing: "2px", opacity: 0.4 }}>ENTER TO SEND · SHIFT+ENTER FOR NEW LINE</div>
              <div style={{ fontSize: "11px", fontFamily: "'Courier New',monospace", color: charOver ? "#f87171" : charCount > MAX_CHARS * 0.8 ? "#fb923c" : t.textDim, letterSpacing: "0.5px", transition: "color 0.2s" }}>{charCount}/{MAX_CHARS}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
