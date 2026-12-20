"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, X } from "lucide-react";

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

function getLocalAssistantReply(question) {
  const q = question.toLowerCase();
  if (q.includes("pet") || q.includes("plastic") || q.includes("bottle")) {
    return "Rinse PET #1 and HDPE #2 containers, remove food residue, and flatten bottles before bagging. Recyclable Polymers are billed at $0.35/kg.";
  }
  if (q.includes("e-waste") || q.includes("battery") || q.includes("electronic")) {
    return "E-Waste & Batteries are accepted at $1.40/kg. Tape exposed battery terminals and keep lithium-ion cells in a separate dry box for safe operator handling.";
  }
  if (q.includes("bill") || q.includes("weight") || q.includes("pay") || q.includes("price")) {
    return "You enter an estimated weight when booking. At pickup, your Operator weighs each category on a certified scale and updates the final fee before you pay via Stripe.";
  }
  return "Every pickup follows 7 tracked stages: REQUESTED → APPROVED → SCHEDULED → COLLECTED → AWAITING_PAYMENT → PAID → COMPLETED. Once connected to Gemini AI, I will also analyze waste photos and give custom sorting advice.";
}

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  function handleSend(textToSend) {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    const userMsg = { id: `u-${Date.now()}`, role: "user", text: trimmed };
    const botMsg = {
      id: `a-${Date.now() + 1}`,
      role: "assistant",
      text: getLocalAssistantReply(trimmed),
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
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
                  Sorting &amp; Billing Guide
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
                {m.text}
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  className="rounded-md border border-border bg-card px-2.5 py-1 text-left text-[11px] font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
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
              placeholder="Ask about sorting or rates..."
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground hover:bg-primary-container"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex items-center gap-2 rounded-md border border-primary bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors duration-100 hover:bg-primary-container"
        >
          <Sparkles className="h-4 w-4" />
          <span>AI Waste Guide</span>
        </button>
      )}
    </div>
  );
}
