import { useState, useRef, useEffect, useCallback } from "react";

// ── Themes ─────────────────────────────────────────────────────────────────
const THEMES = {
  professional: {
    bg: "linear-gradient(135deg, #0f1117 0%, #141720 100%)",
    sidebar: "rgba(10,11,16,0.98)",
    panel: "rgba(15,16,22,0.97)",
    header: "rgba(12,13,19,0.95)",
    inputBg: "rgba(18,20,28,0.95)",
    border: "rgba(99,120,200,0.18)",
    accent: "#6b8cff",
    accentGrad: "linear-gradient(135deg, #6b8cff, #a78bfa)",
    bubble: "linear-gradient(135deg, #1a1f35, #1e2440)",
    bubbleUser: "linear-gradient(135deg, #1e2d5a, #253468)",
    text: "#e2e8f0",
    textMuted: "#94a3b8",
    textDim: "#475569",
    glow: "rgba(107,140,255,0.1)",
    tag: "PROFESSIONAL",
    onlineColor: "#34d399",
  },
  playful: {
    bg: "linear-gradient(135deg, #0a0f1e 0%, #0d1426 100%)",
    sidebar: "rgba(8,10,20,0.98)",
    panel: "rgba(10,12,22,0.97)",
    header: "rgba(8,10,18,0.95)",
    inputBg: "rgba(12,15,26,0.95)",
    border: "rgba(236,72,153,0.2)",
    accent: "#f472b6",
    accentGrad: "linear-gradient(135deg, #f472b6, #fb923c)",
    bubble: "linear-gradient(135deg, #1a0f2e, #1e1230)",
    bubbleUser: "linear-gradient(135deg, #2d0f3a, #3b1248)",
    text: "#fce7f3",
    textMuted: "#f9a8d4",
    textDim: "#9d4edd",
    glow: "rgba(244,114,182,0.1)",
    tag: "PLAYFUL",
    onlineColor: "#fb923c",
  },
  educational: {
    bg: "linear-gradient(135deg, #0a1628 0%, #0c1a30 100%)",
    sidebar: "rgba(8,14,24,0.98)",
    panel: "rgba(10,16,26,0.97)",
    header: "rgba(8,12,22,0.95)",
    inputBg: "rgba(10,16,28,0.95)",
    border: "rgba(16,185,129,0.2)",
    accent: "#34d399",
    accentGrad: "linear-gradient(135deg, #34d399, #60a5fa)",
    bubble: "linear-gradient(135deg, #0a1f1a, #0c2420)",
    bubbleUser: "linear-gradient(135deg, #0a2040, #0c2850)",
    text: "#ecfdf5",
    textMuted: "#6ee7b7",
    textDim: "#065f46",
    glow: "rgba(52,211,153,0.1)",
    tag: "EDUCATIONAL",
    onlineColor: "#34d399",
  },
  minimal: {
    bg: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
    sidebar: "rgba(248,250,252,0.98)",
    panel: "rgba(255,255,255,0.97)",
    header: "rgba(248,250,252,0.95)",
    inputBg: "rgba(241,245,249,0.95)",
    border: "rgba(148,163,184,0.25)",
    accent: "#6366f1",
    accentGrad: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    bubble: "linear-gradient(135deg, #f1f5f9, #e2e8f0)",
    bubbleUser: "linear-gradient(135deg, #ede9fe, #ddd6fe)",
    text: "#1e293b",
    textMuted: "#475569",
    textDim: "#94a3b8",
    glow: "rgba(99,102,241,0.07)",
    tag: "MINIMAL",
    onlineColor: "#10b981",
  },
};

const DEFAULT_SETTINGS = {
  assistantName: "BlackCloud",
  personality: "professional",
  responseLength: "balanced",
  fontSize: "medium",
  userName: "sir",
  customName: "",
  theme: "professional",
};

const PERSONALITIES = {
  professional: `You are {name} — an elite, sophisticated AI assistant. Precise, calm, confident. Direct and helpful with occasional dry wit.`,
  friendly: `You are {name} — warm, enthusiastic, encouraging. Easy to talk to, cheerful, positive.`,
  formal: `You are {name} — strictly professional. Complete sentences, serious tone always.`,
  sarcastic: `You are {name} — witty and sarcastic but genuinely helpful. Can't resist a clever remark.`,
  educational: `You are {name} — a patient teaching assistant. Clear explanations, good examples, encourages curiosity.`,
};

const RESPONSE_LENGTHS = {
  concise: "Keep responses very short — 1 to 3 sentences maximum.",
  balanced: "Keep responses clear and complete but not overly long.",
  detailed: "Give thorough, detailed responses with full explanations.",
};

const FONT_SIZES = { small: "13px", medium: "15px", large: "17px" };

const SUGGESTED_PROMPTS = [
  "What can you help me with?",
  "Tell me something interesting",
  "Help me brainstorm an idea",
  "Explain a concept simply",
];

const getAddress = (s) => s.userName === "by name" ? (s.customName || "friend") : s.userName;
const buildSystemPrompt = (s) => {
  const p = PERSONALITIES[s.personality].replace("{name}", s.assistantName);
  return `${p} Address the user as "${getAddress(s)}". ${RESPONSE_LENGTHS[s.responseLength]} Remember the full conversation context.`;
};
const makeSession = (settings) => ({
  id: Date.now().toString(),
  title: "New Session",
  createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  messages: [{ role: "assistant", content: `${settings.assistantName} online. All systems operational. How may I assist you, ${getAddress(settings)}?` }]
});
const summariseTitle = (messages) => {
  const first = messages.find(m => m.role === "user");
  if (!first) return "New Session";
  return first.content.length > 30 ? first.content.slice(0, 30) + "…" : first.content;
};

// ── Icons ──────────────────────────────────────────────────────────────────
const Logo = ({ accent, muted }) => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <circle cx="16" cy="16" r="14.5" stroke="url(#lg)" strokeWidth="1.3"/>
    <circle cx="16" cy="16" r="8.5" stroke="url(#lg)" strokeWidth="0.8" opacity="0.35"/>
    <circle cx="16" cy="16" r="3.8" fill="url(#lg)"/>
    <circle cx="16" cy="16" r="1.6" fill="white"/>
    <defs><linearGradient id="lg" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse"><stop stopColor={accent}/><stop offset="1" stopColor={muted}/></linearGradient></defs>
  </svg>
);
const SendIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>);
const CopyIcon = () => (<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>);
const PlusIcon = () => (<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>);
const TrashIcon = () => (<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>);
const MenuIcon = () => (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>);
const SettingsIcon = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>);
const CloseIcon = () => (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>);
const ThumbUpIcon = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3H14z"/><path d="M7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"/></svg>);
const ThumbDownIcon = () => (<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3H10z"/><path d="M17 2h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17"/></svg>);

// ── Welcome Screen ─────────────────────────────────────────────────────────
function WelcomeScreen({ settings, onPrompt }) {
  const t = THEMES[settings.theme];
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 24px", animation: "fadeUp 0.5s ease forwards" }}>
      <div style={{ animation: "float 3s ease-in-out infinite", marginBottom: "22px" }}>
        <Logo accent={t.accent} muted={t.textMuted} />
      </div>
      <div style={{ fontSize: "26px", fontWeight: "700", letterSpacing: "4px", background: t.accentGrad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Courier New',monospace", marginBottom: "8px", textAlign: "center" }}>
        {settings.assistantName.toUpperCase()}
      </div>
      <div style={{ fontSize: "14px", color: t.textDim, marginBottom: "36px", letterSpacing: "0.5px", textAlign: "center" }}>
        How can I help you today, {getAddress(settings)}?
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center", maxWidth: "460px" }}>
        {SUGGESTED_PROMPTS.map((prompt, i) => (
          <button key={i} onClick={() => onPrompt(prompt)} style={{ padding: "10px 18px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "20px", color: t.textMuted, cursor: "pointer", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", transition: "all 0.2s", animation: "fadeUp 0.4s ease forwards", animationDelay: `${i * 0.08}s`, opacity: 0 }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = t.accent; e.currentTarget.style.color = t.accent; e.currentTarget.style.transform = "translateY(-2px)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = t.border; e.currentTarget.style.color = t.textMuted; e.currentTarget.style.transform = "translateY(0)"; }}
          >{prompt}</button>
        ))}
      </div>
    </div>
  );
}

// ── Streaming Message ──────────────────────────────────────────────────────
function StreamingMessage({ text, theme, name }) {
  const t = THEMES[theme];
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", marginBottom: "30px", animation: "fadeUp 0.3s ease forwards" }}>
      <div style={{ fontSize: "11px", letterSpacing: "2px", marginBottom: "8px", fontFamily: "'Courier New',monospace", fontWeight: "600", color: t.accent }}>{name.toUpperCase()}</div>
      <div style={{ maxWidth: "78%" }}>
        <div style={{ padding: "15px 20px", borderRadius: "20px 20px 20px 4px", background: t.bubble, border: `1px solid ${t.border}`, color: t.text, fontSize: "15px", lineHeight: "1.85", fontFamily: "'Segoe UI',sans-serif", whiteSpace: "pre-wrap", boxShadow: "0 3px 20px rgba(0,0,0,0.15)" }}>
          {text}<span style={{ display: "inline-block", width: "2px", height: "15px", background: t.accent, marginLeft: "2px", verticalAlign: "middle", animation: "cursorBlink 0.6s ease-in-out infinite" }} />
        </div>
      </div>
    </div>
  );
}

// ── Message ────────────────────────────────────────────────────────────────
function Message({ msg, index, theme, fontSize, name }) {
  const [copied, setCopied] = useState(false);
  const [reaction, setReaction] = useState(null);
  const [hovered, setHovered] = useState(false);
  const isUser = msg.role === "user";
  const t = THEMES[theme];
  const copy = () => { navigator.clipboard.writeText(msg.content); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start", marginBottom: "32px", animation: "fadeUp 0.35s ease forwards", animationDelay: `${Math.min(index, 5) * 0.04}s`, opacity: 0 }}
    >
      <div style={{ fontSize: "11px", letterSpacing: "2px", marginBottom: "7px", fontFamily: "'Courier New',monospace", fontWeight: "600", color: isUser ? t.textMuted : t.accent }}>
        {isUser ? "YOU" : name.toUpperCase()}
      </div>
      <div style={{ maxWidth: "78%", position: "relative" }}>
        <div style={{ padding: "15px 20px", borderRadius: isUser ? "20px 20px 4px 20px" : "20px 20px 20px 4px", background: isUser ? t.bubbleUser : t.bubble, border: `1px solid ${t.border}`, color: t.text, fontSize, lineHeight: "1.85", fontFamily: "'Segoe UI',sans-serif", boxShadow: hovered ? "0 6px 28px rgba(0,0,0,0.2)" : "0 3px 16px rgba(0,0,0,0.1)", whiteSpace: "pre-wrap", transition: "box-shadow 0.25s ease" }}>
          {msg.content}
        </div>
        {!isUser && (
          <div style={{ position: "absolute", bottom: "-28px", left: "4px", display: "flex", alignItems: "center", gap: "8px", opacity: hovered ? 1 : 0, transform: hovered ? "translateY(0)" : "translateY(-4px)", transition: "all 0.2s ease", pointerEvents: hovered ? "all" : "none" }}>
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
  const t = THEMES[draft.theme];
  const Btn = ({ value, current, field, label }) => (
    <button onClick={() => setDraft(d => ({ ...d, [field]: value }))} style={{ padding: "9px 15px", borderRadius: "8px", border: current === value ? `1px solid ${t.accent}` : `1px solid ${t.border}`, background: current === value ? t.glow : "transparent", color: current === value ? t.accent : t.textDim, cursor: "pointer", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", fontWeight: current === value ? "600" : "400", transition: "all 0.2s" }}>{label}</button>
  );
  const Section = ({ label, children }) => (
    <div style={{ marginBottom: "24px" }}>
      <div style={{ fontSize: "10px", letterSpacing: "2.5px", color: t.textDim, fontFamily: "'Courier New',monospace", fontWeight: "600", marginBottom: "10px" }}>{label}</div>
      {children}
    </div>
  );
  return (
    <div style={{ position: "absolute", inset: 0, zIndex: 50, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }}>
      <div style={{ width: "100%", maxWidth: "500px", background: draft.theme === "minimal" ? "#ffffff" : "linear-gradient(160deg,#0e1018,#0a0c14)", border: `1px solid ${t.border}`, borderRadius: "20px", boxShadow: `0 0 60px ${t.glow}`, overflow: "hidden", animation: "scaleIn 0.25s ease forwards" }}>
        <div style={{ padding: "20px 24px 16px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: "17px", fontWeight: "700", letterSpacing: "2.5px", background: t.accentGrad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Courier New',monospace" }}>SETTINGS</div>
            <div style={{ fontSize: "12px", color: t.textDim, marginTop: "3px" }}>Customize your assistant</div>
          </div>
          <button onClick={onClose} style={{ background: t.glow, border: `1px solid ${t.border}`, borderRadius: "8px", color: t.textDim, cursor: "pointer", padding: "7px", display: "flex" }}><CloseIcon /></button>
        </div>
        <div style={{ padding: "22px 24px", maxHeight: "60vh", overflowY: "auto" }}>
          <Section label="INTERFACE LOOK">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              {[{ v: "professional", label: "💼 Professional" }, { v: "playful", label: "🎨 Playful" }, { v: "educational", label: "📚 Educational" }, { v: "minimal", label: "🤍 Minimal" }].map(({ v, label }) => <Btn key={v} value={v} current={draft.theme} field="theme" label={label} />)}
            </div>
          </Section>
          <Section label="ASSISTANT NAME">
            <input value={draft.assistantName} onChange={e => setDraft(d => ({ ...d, assistantName: e.target.value }))} placeholder="BlackCloud" style={{ width: "100%", padding: "11px 15px", background: draft.theme === "minimal" ? "#f8fafc" : "rgba(15,15,28,0.9)", border: `1px solid ${t.border}`, borderRadius: "10px", color: t.text, fontSize: "14px", fontFamily: "'Segoe UI',sans-serif", boxSizing: "border-box", outline: "none" }} onFocus={e => e.target.style.borderColor = t.accent} onBlur={e => e.target.style.borderColor = t.border} />
          </Section>
          <Section label="HOW SHOULD IT ADDRESS YOU?">
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "10px" }}>
              {["sir", "ma'am", "boss", "friend", "by name"].map(v => <Btn key={v} value={v} current={draft.userName} field="userName" label={v.charAt(0).toUpperCase() + v.slice(1)} />)}
            </div>
            {draft.userName === "by name" && (
              <input value={draft.customName} onChange={e => setDraft(d => ({ ...d, customName: e.target.value }))} placeholder="Enter your name..." autoFocus style={{ width: "100%", padding: "11px 15px", background: draft.theme === "minimal" ? "#f8fafc" : "rgba(15,15,28,0.9)", border: `1px solid ${t.accent}`, borderRadius: "10px", color: t.text, fontSize: "14px", fontFamily: "'Segoe UI',sans-serif", boxSizing: "border-box", outline: "none", animation: "fadeUp 0.2s ease" }} />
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
          <div style={{ padding: "14px 18px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "12px" }}>
            <div style={{ fontSize: "10px", letterSpacing: "2px", color: t.textDim, fontFamily: "'Courier New',monospace", marginBottom: "7px" }}>PREVIEW</div>
            <div style={{ fontSize: FONT_SIZES[draft.fontSize], color: t.text, lineHeight: "1.7", fontFamily: "'Segoe UI',sans-serif" }}>
              {draft.assistantName || "BlackCloud"} online. How may I assist you, {draft.userName === "by name" ? (draft.customName || "friend") : draft.userName}?
            </div>
          </div>
        </div>
        <div style={{ padding: "14px 24px", borderTop: `1px solid ${t.border}`, display: "flex", gap: "10px", justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "10px 20px", background: "transparent", border: `1px solid ${t.border}`, borderRadius: "9px", color: t.textDim, cursor: "pointer", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif" }}>Cancel</button>
          <button onClick={() => onSave(draft)} style={{ padding: "10px 26px", background: t.accentGrad, border: "none", borderRadius: "9px", color: "white", cursor: "pointer", fontSize: "13px", fontWeight: "600", fontFamily: "'Segoe UI',sans-serif", transition: "opacity 0.2s" }} onMouseEnter={e => e.currentTarget.style.opacity = "0.85"} onMouseLeave={e => e.currentTarget.style.opacity = "1"}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

// ── Sidebar ────────────────────────────────────────────────────────────────
function Sidebar({ sessions, activeId, onSelect, onNew, onDelete, visible, theme }) {
  const t = THEMES[theme];
  return (
    <div style={{ width: visible ? "248px" : "0px", minWidth: visible ? "248px" : "0px", overflow: "hidden", transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)", borderRight: visible ? `1px solid ${t.border}` : "none", background: t.sidebar, display: "flex", flexDirection: "column" }}>
      <div style={{ padding: "20px 14px 14px", borderBottom: `1px solid ${t.border}` }}>
        <div style={{ fontSize: "10px", letterSpacing: "3px", color: t.textDim, fontFamily: "'Courier New',monospace", marginBottom: "12px", fontWeight: "600" }}>SESSIONS</div>
        <button onClick={onNew} style={{ width: "100%", padding: "10px 14px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "10px", color: t.accent, cursor: "pointer", fontSize: "12px", letterSpacing: "1.5px", fontFamily: "'Courier New',monospace", display: "flex", alignItems: "center", justifyContent: "center", gap: "7px", transition: "all 0.2s", fontWeight: "600" }} onMouseEnter={e => e.currentTarget.style.borderColor = t.accent} onMouseLeave={e => e.currentTarget.style.borderColor = t.border}>
          <PlusIcon /> NEW SESSION
        </button>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
        {sessions.map((s, i) => (
          <div key={s.id} onClick={() => onSelect(s.id)} style={{ padding: "10px 12px", borderRadius: "9px", marginBottom: "4px", background: s.id === activeId ? t.glow : "transparent", border: s.id === activeId ? `1px solid ${t.border}` : "1px solid transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "space-between", transition: "all 0.2s", gap: "7px", animation: "fadeUp 0.3s ease forwards", animationDelay: `${i * 0.03}s`, opacity: 0 }}
            onMouseEnter={e => { if (s.id !== activeId) e.currentTarget.style.background = t.glow; }}
            onMouseLeave={e => { if (s.id !== activeId) e.currentTarget.style.background = "transparent"; }}
          >
            <div style={{ flex: 1, overflow: "hidden" }}>
              <div style={{ fontSize: "13px", color: s.id === activeId ? t.accent : t.textMuted, fontFamily: "'Segoe UI',sans-serif", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", fontWeight: s.id === activeId ? "600" : "400", marginBottom: "2px" }}>{s.title}</div>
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
      <div style={{ padding: "10px 14px", borderTop: `1px solid ${t.border}` }}>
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
  const [streamText, setStreamText] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebar] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  const t = THEMES[settings.theme];
  const activeSession = sessions.find(s => s.id === activeId);
  const messages = activeSession?.messages ?? [];
  const fontSize = FONT_SIZES[settings.fontSize];
  const isFirstMessage = messages.length <= 1;

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, streamText]);

  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
  }, [input]);

  const updateSession = (id, updater) => setSessions(prev => prev.map(s => s.id === id ? updater(s) : s));

  const sendMessage = useCallback(async (overrideText) => {
    const text = (overrideText ?? input).trim();
    if (!text || isStreaming) return;
    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    updateSession(activeId, s => ({ ...s, messages: newMessages, title: summariseTitle(newMessages) }));
    setInput("");
    setIsStreaming(true);
    setStreamText("");
    setError(null);
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: buildSystemPrompt(settings), messages: newMessages }),
      });
      const data = await response.json();
      if (data.error) { setError("Connection error — " + data.error.message); setIsStreaming(false); return; }
      const fullReply = data.content?.[0]?.text ?? "No response received.";
      let i = 0;
      const interval = setInterval(() => {
        i++;
        setStreamText(fullReply.slice(0, i));
        if (i >= fullReply.length) {
          clearInterval(interval);
          setIsStreaming(false);
          setStreamText("");
          updateSession(activeId, s => ({ ...s, messages: [...newMessages, { role: "assistant", content: fullReply }] }));
          setTimeout(() => textareaRef.current?.focus(), 50);
        }
      }, 8);
    } catch { setError("Network interrupted. Please try again."); setIsStreaming(false); }
  }, [input, messages, activeId, settings, isStreaming]);

  const handleKeyDown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const newSession = () => { const s = makeSession(settings); setSessions(prev => [s, ...prev]); setActiveId(s.id); setError(null); setInput(""); };
  const deleteSession = id => { setSessions(prev => { const next = prev.filter(s => s.id !== id); if (id === activeId) setActiveId(next[0].id); return next; }); };

  return (
    <div style={{ minHeight: "100vh", background: t.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: "16px", fontFamily: "'Segoe UI','Helvetica Neue',sans-serif", overflow: "hidden", position: "relative", transition: "background 0.4s ease" }}>
      <div style={{ position: "fixed", top: "-15%", left: "-10%", width: "600px", height: "600px", pointerEvents: "none", background: `radial-gradient(circle,${t.glow} 0%,transparent 65%)`, borderRadius: "50%", transition: "all 0.5s ease" }} />
      <div style={{ position: "fixed", bottom: "-15%", right: "-10%", width: "600px", height: "600px", pointerEvents: "none", background: `radial-gradient(circle,${t.glow} 0%,transparent 65%)`, borderRadius: "50%", transition: "all 0.5s ease" }} />
      <style>{`
        @keyframes fadeUp     { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes scaleIn    { from{opacity:0;transform:scale(0.95)} to{opacity:1;transform:scale(1)} }
        @keyframes float      { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes pulse      { 0%,100%{opacity:0.4} 50%{opacity:1} }
        @keyframes spin       { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes cursorBlink{ 0%,100%{opacity:1} 50%{opacity:0} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:rgba(148,163,184,0.18);border-radius:4px}
        textarea{resize:none} textarea:focus{outline:none} input:focus{outline:none}
      `}</style>

      <div style={{ width: "100%", maxWidth: "920px", height: "90vh", display: "flex", borderRadius: "20px", overflow: "hidden", border: `1px solid ${t.border}`, background: t.panel, backdropFilter: "blur(28px)", boxShadow: `0 0 80px ${t.glow}, 0 20px 60px rgba(0,0,0,0.25)`, position: "relative", zIndex: 1, transition: "all 0.4s ease" }}>

        {showSettings && <SettingsPanel settings={settings} onSave={s => { setSettings(s); setShowSettings(false); }} onClose={() => setShowSettings(false)} />}

        <Sidebar sessions={sessions} activeId={activeId} onSelect={id => { setActiveId(id); setError(null); }} onNew={newSession} onDelete={deleteSession} visible={sidebarOpen} theme={settings.theme} />

        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>

          {/* Header */}
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${t.border}`, display: "flex", alignItems: "center", justifyContent: "space-between", background: t.header, flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <button onClick={() => setSidebar(v => !v)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textDim, padding: "5px", borderRadius: "7px", transition: "all 0.2s", display: "flex" }} onMouseEnter={e => { e.currentTarget.style.color = t.accent; e.currentTarget.style.background = t.glow; }} onMouseLeave={e => { e.currentTarget.style.color = t.textDim; e.currentTarget.style.background = "none"; }}><MenuIcon /></button>
              <div style={{ animation: "spin 14s linear infinite" }}><Logo accent={t.accent} muted={t.textMuted} /></div>
              <div>
                <div style={{ fontSize: "17px", fontWeight: "700", letterSpacing: "3.5px", background: t.accentGrad, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", fontFamily: "'Courier New',monospace" }}>
                  {settings.assistantName.toUpperCase()}
                </div>
                <div style={{ fontSize: "10px", letterSpacing: "1.5px", color: t.textDim, fontFamily: "'Courier New',monospace", marginTop: "1px" }}>
                  {isFirstMessage ? t.tag : (activeSession?.title ?? "READY")}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <div style={{ width: "7px", height: "7px", borderRadius: "50%", background: t.onlineColor, boxShadow: `0 0 8px ${t.onlineColor}`, animation: "pulse 2.5s ease-in-out infinite" }} />
                <span style={{ fontSize: "10px", color: t.onlineColor, letterSpacing: "2px", fontFamily: "'Courier New',monospace", fontWeight: "600" }}>ONLINE</span>
              </div>
              <button onClick={() => setShowSettings(true)} style={{ background: t.glow, border: `1px solid ${t.border}`, borderRadius: "9px", color: t.textDim, cursor: "pointer", padding: "7px", display: "flex", transition: "all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.color = t.accent; e.currentTarget.style.borderColor = t.accent; }} onMouseLeave={e => { e.currentTarget.style.color = t.textDim; e.currentTarget.style.borderColor = t.border; }}>
                <SettingsIcon />
              </button>
            </div>
          </div>

          {/* Memory badge */}
          {!isFirstMessage && messages.length > 2 && (
            <div style={{ margin: "12px 20px 0", padding: "8px 14px", background: t.glow, border: `1px solid ${t.border}`, borderRadius: "10px", fontSize: "11px", letterSpacing: "1.5px", color: t.textDim, fontFamily: "'Courier New',monospace", display: "flex", alignItems: "center", gap: "8px" }}>
              🧠 MEMORY ACTIVE — {messages.length - 1} MESSAGES IN CONTEXT
            </div>
          )}

          {/* Content */}
          {isFirstMessage ? (
            <WelcomeScreen settings={settings} onPrompt={p => sendMessage(p)} />
          ) : (
            <div style={{ flex: 1, overflowY: "auto", padding: "26px 24px 14px", display: "flex", flexDirection: "column" }}>
              {messages.map((msg, i) => <Message key={i} msg={msg} index={i} theme={settings.theme} fontSize={fontSize} name={settings.assistantName} />)}
              {isStreaming && <StreamingMessage text={streamText} theme={settings.theme} name={settings.assistantName} />}
              {error && <div style={{ padding: "12px 18px", background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.22)", borderRadius: "10px", color: "#fca5a5", fontSize: "13px", fontFamily: "'Segoe UI',sans-serif", marginBottom: "14px", textAlign: "center" }}>⚠ {error}</div>}
              <div ref={bottomRef} />
            </div>
          )}

          {/* Input */}
          <div style={{ padding: "14px 20px", borderTop: `1px solid ${t.border}`, background: t.header, display: "flex", gap: "10px", alignItems: "flex-end", flexShrink: 0 }}>
            <textarea ref={textareaRef} value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder={`Ask ${settings.assistantName} anything...`} rows={1}
              style={{ flex: 1, background: t.inputBg, border: `1px solid ${t.border}`, borderRadius: "12px", color: t.text, fontSize, padding: "13px 17px", fontFamily: "'Segoe UI',sans-serif", lineHeight: "1.6", boxSizing: "border-box", caretColor: t.accent, transition: "border-color 0.2s, box-shadow 0.2s" }}
              onFocus={e => { e.target.style.borderColor = t.accent; e.target.style.boxShadow = `0 0 0 3px ${t.glow}`; }}
              onBlur={e => { e.target.style.borderColor = t.border; e.target.style.boxShadow = "none"; }}
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || isStreaming} style={{ width: "48px", height: "48px", borderRadius: "12px", border: "none", background: input.trim() && !isStreaming ? t.accentGrad : "rgba(30,30,50,0.6)", color: input.trim() && !isStreaming ? "white" : t.textDim, cursor: input.trim() && !isStreaming ? "pointer" : "not-allowed", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s", flexShrink: 0, boxShadow: input.trim() && !isStreaming ? `0 4px 18px ${t.glow}` : "none" }}>
              <SendIcon />
            </button>
          </div>

          <div style={{ textAlign: "center", padding: "6px", fontSize: "10px", color: t.textDim, fontFamily: "'Courier New',monospace", letterSpacing: "2px", borderTop: `1px solid ${t.border}`, opacity: 0.5 }}>
            ENTER TO SEND · SHIFT+ENTER FOR NEW LINE
          </div>
        </div>
      </div>
    </div>
  );
}
