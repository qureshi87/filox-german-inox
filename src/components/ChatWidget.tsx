"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";
import { brand } from "@/config/brand";
import { useLanguage } from "@/context/LanguageContext";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export default function ChatWidget() {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: t.chat.welcome },
  ]);

  const endRef = useRef<HTMLDivElement>(null);
  const prevLangRef = useRef(lang);

  useEffect(() => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `sess_${Date.now()}`;
    setSessionId(id);
  }, []);

  useEffect(() => {
    if (prevLangRef.current !== lang) {
      prevLangRef.current = lang;
      setMessages((prev) =>
        prev.length === 1 && prev[0]?.role === "assistant"
          ? [{ role: "assistant", content: t.chat.welcome }]
          : prev,
      );
    }
  }, [lang, t.chat.welcome]);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  async function handleSend(event: FormEvent) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: text },
    ];
    setMessages(updatedMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          lang,
          sessionId: sessionId || "browser-session",
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Unable to reply.");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `${t.chat.errorFallback} ${brand.whatsappDisplay}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="filox-chat-root">
      {open && (
        <div
          className="filox-chat-panel"
          role="dialog"
          aria-label="Filox Assistant"
        >
          <div className="filox-chat-header">
            <div>
              <strong>Filox Assistant</strong>
              <span>{t.chat.subtitle}</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={lang === "es" ? "Cerrar chat" : "Close chat"}
            >
              ×
            </button>
          </div>

          <div className="filox-chat-messages">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`filox-chat-bubble ${
                  msg.role === "user" ? "is-user" : "is-assistant"
                }`}
              >
                {msg.content}
              </div>
            ))}
            {loading && (
              <div className="filox-chat-bubble is-assistant is-typing">
                {t.chat.typing}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form className="filox-chat-input-row" onSubmit={handleSend}>
            <input
              type="text"
              placeholder={t.chat.placeholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              ↗
            </button>
          </form>
        </div>
      )}

      {!open && (
        <button
          type="button"
          className="filox-chat-toggle"
          onClick={() => setOpen(true)}
          aria-label={
            lang === "es" ? "Abrir Filox Assistant" : "Open Filox Assistant"
          }
        >
          AI
        </button>
      )}
    </div>
  );
}
