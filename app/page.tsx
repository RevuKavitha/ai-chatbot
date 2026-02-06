"use client";

import { useState, FormEvent } from "react";
import dynamic from "next/dynamic";

// Dynamically import Spline to avoid SSR issues
const Spline = dynamic(() => import("@splinetool/react-spline").then((mod) => mod.default), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-sky-400 border-t-transparent rounded-full animate-spin" />
    </div>
  ),
});

type Message = { role: "user" | "assistant"; content: string; id?: number };

export default function Home() {
  const [messageId, setMessageId] = useState(0);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content:
        "Hi! I’m your local LLM (Ollama via Flask). Ask me anything, or use the suggestion chips.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: Message = { id: messageId + 1, role: "user" as const, content: text };
    const next: Message[] = [...messages, userMsg];
    setMessageId(messageId + 2);
    setMessages(next);
    setInput("");
    setLoading(true);
    setError("");

    try {
      const res = await fetch("http://127.0.0.1:8000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Server error");
      setMessages([
        ...next,
        { id: messageId + 2, role: "assistant" as const, content: data.reply ?? "No reply." },
      ]);
      setMessageId(messageId + 3);
    } catch (err) {
      console.error(err);
      setError("Could not reach Flask + Ollama. Is it running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#020617,#020617_55%,#000_100%)] flex flex-col items-center justify-center p-6 text-slate-100 relative overflow-hidden">
        {/* Animated background orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-0 left-0 w-96 h-96 bg-[conic-gradient(from_220deg,#38bdf8,#a855f7,#f97316,#38bdf8)] rounded-full blur-3xl opacity-60 animate-float" style={{ animationDelay: '0s' }} />
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-[radial-gradient(circle,#818cf8,#3b82f6)] rounded-full blur-3xl opacity-50 animate-float" style={{ animationDelay: '3s' }} />
        </div>
        
        {/* Animated Heading */}
        <div className="relative z-10 mb-8 text-center">
          <h1 className="text-5xl md:text-7xl font-bold mb-3">
            {["A", "I", " ", "C", "H", "A", "T", "B", "O", "T"].map((letter, index) => (
              <span
                key={index}
                className="inline-block animate-slide-in transition-all duration-300 hover:scale-110 hover:rotate-3"
                style={{
                  animationDelay: `${index * 0.1}s`,
                  background: 'linear-gradient(135deg, #38bdf8 0%, #a855f7 50%, #f97316 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                  filter: 'drop-shadow(0 0 20px rgba(56,189,248,0.6))',
                  cursor: 'default',
                }}
              >
                {letter === " " ? "\u00A0" : letter}
              </span>
            ))}
          </h1>
        </div>
        
        {/* Main container with proper flex layout */}
        <div className="relative w-full max-w-7xl flex items-center gap-8 animate-slide-in">
          {/* Chat container */}
          <div className="flex-1 max-w-2xl min-h-[600px] rounded-3xl bg-slate-900/80 shadow-[0_24px_80px_rgba(15,23,42,0.9)] border border-slate-700/70 backdrop-blur-2xl">
            {/* Chat section */}
            <section className="p-5 flex flex-col h-full">
          <header className="flex items-center justify-between mb-3">
            <div>
              <h1 className="text-lg font-semibold tracking-wide">
                Instant LLM Chat
              </h1>
              <p className="text-xs text-slate-400">
                Next.js UI · local Ollama model via Flask backend.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_0_6px_rgba(34,197,94,0.3)] animate-pulse-glow" />
              <span>Online</span>
            </div>
          </header>

          <div className="h-px bg-gradient-to-r from-transparent via-sky-400/80 to-fuchsia-400/80 mb-3 opacity-60 animate-rotate-gradient" />

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex animate-slide-in ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={[
                    "max-w-[72%] rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-lg transition-all duration-300 hover:scale-[1.02]",
                    m.role === "user"
                      ? "bg-gradient-to-br from-blue-500 to-sky-400 text-slate-50 hover:shadow-[0_0_30px_rgba(37,99,235,0.8)]"
                      : "bg-slate-900/90 border border-slate-700 hover:border-sky-500/50",
                  ].join(" ")}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-400 mt-1 animate-slide-in">
                <span className="animate-typing">●</span>
                <span className="animate-typing" style={{ animationDelay: '0.2s' }}>●</span>
                <span className="animate-typing" style={{ animationDelay: '0.4s' }}>●</span>
                <span className="ml-1">Thinking…</span>
              </div>
            )}
            {error && (
              <p className="text-xs text-amber-400 mt-1">{error}</p>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-3 flex gap-2 items-center rounded-full bg-slate-900/90 border border-slate-700 px-3 py-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question, describe a task, or say hi..."
              className="flex-1 bg-transparent outline-none text-sm placeholder:text-slate-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="text-[11px] font-semibold tracking-[0.16em] uppercase rounded-full px-4 py-1.5 bg-gradient-to-br from-sky-400 to-blue-500 text-slate-950 shadow-[0_18px_40px_rgba(37,99,235,0.9)] disabled:opacity-60 transition-all duration-300 hover:scale-110 hover:shadow-[0_0_50px_rgba(37,99,235,1)] active:scale-95"
            >
              Send
            </button>
          </form>
          
          {/* Info section at bottom */}
          <div className="mt-4 pt-4 border-t border-slate-800/50 space-y-2 text-xs text-slate-400">
            <p>
              Powered by <code className="px-1 rounded bg-slate-900/70 text-xs">Flask + Ollama</code> · 
              Built with <strong>Next.js</strong>
            </p>
            </div>
          </section>
          </div>
          
          {/* Spline Robot - Properly aligned on the right */}
          <div className={`hidden xl:flex items-center justify-center w-96 h-96 flex-shrink-0 ml-28 mr-4 ${loading ? 'animate-pulse-glow' : ''}`}>
            <div className="w-full h-full relative rounded-3xl overflow-hidden border-2 border-slate-700/50 shadow-[0_0_40px_rgba(56,189,248,0.3),inset_0_0_40px_rgba(15,23,42,0.5)]" style={{ 
              background: 'radial-gradient(circle at center, rgba(56,189,248,0.1), rgba(15,23,42,0.3))'
            }}>
              <div className="w-full h-full" style={{ 
                clipPath: 'inset(0 0 15% 0)', // Crop only bottom 15%
                overflow: 'hidden'
              }}>
                <Spline
                  scene="https://prod.spline.design/d5Lkm6mcbjKppZN7/scene.splinecode"
                  className="w-full h-full rounded-3xl"
                />
              </div>
              {/* Hide Spline branding overlay */}
              <style jsx global>{`
                canvas + div[style*="position: absolute"],
                [class*="spline-watermark"],
                [class*="SplineWatermark"] {
                  display: none !important;
                }
              `}</style>
              {/* Custom text in bottom space */}
              <div className="absolute bottom-4 left-0 right-0 flex items-center justify-center pointer-events-none">
                <div className="px-4 py-2 rounded-full bg-gradient-to-r from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-sky-500/30 backdrop-blur-sm">
                  <p className="text-xs font-semibold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-purple-400 to-pink-400" style={{
                    textShadow: '0 0 20px rgba(56,189,248,0.6)',
                    letterSpacing: '0.1em'
                  }}>
                    Your AI Companion
                  </p>
                </div>
              </div>
              {loading && (
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 text-xs text-sky-400 animate-slide-in whitespace-nowrap font-semibold" style={{
                  textShadow: '0 0 10px rgba(56,189,248,0.8), 0 0 20px rgba(168,85,247,0.6)'
                }}>
                  Processing...
                </div>
              )}
            </div>
          </div>
        </div>
    </main>
  );
}