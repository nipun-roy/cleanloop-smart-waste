"use client";

import { useEffect, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

const INITIAL_MESSAGES = [
  {
    id: "welcome",
    role: "assistant",
    text: "Hi! I am the CycleLedger AI Waste Assistant. Ask me how to sort recyclables, estimate pickup costs, or prepare e-waste for collection.",
  },
];

const QUICK_PROMPTS = [
  "How should I prep PET bottles?",
  "What is the e-waste rate per kg?",
  "How does scale-verified billing work?",
];

function renderInlineMarkdown(text) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded bg-surface-low px-1 py-0.5 font-mono text-[11px]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function FormattedMessage({ text }) {
  const lines = String(text || "").split(/\r?\n/);

  return (
    <div className="space-y-1.5">
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        const orderedMatch = line.match(/^(\d+)\.\s+(.*)$/);
        if (orderedMatch) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-0.5">
              <span className="font-mono text-[11px] font-semibold text-primary">
                {orderedMatch[1]}.
              </span>
              <span className="flex-1">
                {renderInlineMarkdown(orderedMatch[2])}
              </span>
            </div>
          );
        }

        const bulletMatch = line.match(/^[-*•]\s+(.*)$/);
        if (bulletMatch) {
          return (
            <div key={idx} className="flex items-start gap-1.5 pl-1">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span className="flex-1">
                {renderInlineMarkdown(bulletMatch[1])}
              </span>
            </div>
          );
        }

        return <p key={idx}>{renderInlineMarkdown(line)}</p>;
      })}
    </div>
  );
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("cycleledger_ai_greeted")) return;
    } catch {
      // Ignore storage errors
    }

    const timer = setTimeout(() => {
      setShowWelcome(true);
    }, 1200);

    return () => clearTimeout(timer);
  }, []);

  function dismissWelcome() {
    setShowWelcome(false);
    try {
      sessionStorage.setItem("cycleledger_ai_greeted", "1");
    } catch {
      // Ignore storage errors
    }
  }

  function handleOpenChat() {
    dismissWelcome();
    setOpen(true);
  }

  async function handleSend(textToSend) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || sending) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await apiFetch("/ai/chat", {
        method: "POST",
        auth: false,
        body: { message: trimmed },
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.reply || "I could not generate a response right now.",
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text:
            err.message ||
            "Unable to reach the AI Waste Assistant server. Make sure the backend is running.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50">
      {open ? (
        <div className="flex h-[460px] w-[350px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-lg border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4" />
              <div>
                <p className="font-heading text-sm font-bold leading-none">
                  AI Waste Assistant
                </p>
                <p className="mt-0.5 text-[11px] opacity-85">
                  Powered by Gemini AI
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Waste Assistant"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-primary-foreground/30 text-primary-foreground hover:bg-primary-container"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-background p-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={
                  m.role === "user"
                    ? "ml-8 rounded-md bg-primary px-3 py-2 text-xs leading-relaxed text-primary-foreground"
                    : "mr-6 rounded-md border border-border bg-card px-3 py-2 text-xs leading-relaxed text-foreground"
                }
              >
                {m.role === "assistant" ? (
                  <FormattedMessage text={m.text} />
                ) : (
                  m.text
                )}
              </div>
            ))}

            {sending && (
              <div className="mr-6 inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Thinking...</span>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend(prompt)}
                  className="rounded-md border border-border bg-card px-2.5 py-1 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-border bg-card p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder="Ask about sorting or rates..."
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary-container disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <div className="flex flex-col items-end gap-2.5">
          {showWelcome && (
            <div className="relative w-72 max-w-[calc(100vw-2.5rem)] rounded-lg border border-border bg-card p-3.5 text-foreground shadow-sm transition-all duration-200">
              <button
                type="button"
                onClick={dismissWelcome}
                aria-label="Dismiss welcome message"
                className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleOpenChat}
                className="w-full pr-5 text-left"
              >
                <p className="flex items-center gap-1.5 font-heading text-xs font-bold text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Welcome to CycleLedger!</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Need help sorting recyclables, checking per-kg rates, or
                  booking a pickup? Ask our AI Waste Guide.
                </p>
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={handleOpenChat}
            aria-label="Open AI Waste Assistant"
            className="group relative inline-flex items-center gap-2.5 rounded-full border border-primary bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground transition-transform duration-150 hover:-translate-y-0.5 hover:bg-primary-container"
          >
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-85" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-secondary" />
            </span>
            <MessageCircle className="h-4 w-4" />
            <span>AI Waste Guide</span>
          </button>
        </div>
      )}
    </div>
  );
}
