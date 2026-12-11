import { useState, useRef, useEffect } from "react";
import { useTranslation } from "react-i18next";
import ReactMarkdown from "react-markdown";
import { Link } from "wouter";
import { MessageCircle, X, Sparkles, ArrowUp, Loader2 } from "lucide-react";
import { trpc } from "../lib/trpc";
import type { Locale } from "../lib/i18n";
export function Conversation({
  floating = false,
  onClose,
}: {
  floating?: boolean;
  onClose?: () => void;
}) {
  const { t, i18n } = useTranslation();
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "assistant"; content: string }>
  >([]);
  const [input, setInput] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const send = trpc.assistant.chat.useMutation();
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [messages, send.isPending]);
  async function ask(content: string) {
    if (!content.trim() || send.isPending) return;
    const next = [
      ...messages,
      { role: "user" as const, content: content.trim() },
    ];
    setMessages(next);
    setInput("");
    try {
      const response = await send.mutateAsync({
        messages: next
          .slice(-12)
          .map(m => ({ ...m, content: m.content.slice(0, 1000) })),
        locale: i18n.language as Locale,
      });
      setMessages([...next, { role: "assistant", content: response.reply }]);
    } catch {
      setMessages(messages);
      setInput(content);
    }
  }
  return (
    <section
      className={"conversation " + (floating ? "chat-panel" : "")}
      aria-label={t("chatTitle")}
    >
      <div className="conversation-header">
        <span className="ai-avatar">
          <Sparkles size={20} />
        </span>
        <div>
          <h2>{t("chatTitle")}</h2>
          <p>{t("chatStatus")}</p>
        </div>
        {onClose && (
          <button onClick={onClose} aria-label={t("close")}>
            <X size={18} />
          </button>
        )}
      </div>
      <div className="chat-messages" aria-live="polite">
        <div className="chat-message">
          <p>{t(floating ? "chatWelcome" : "assistantWelcome")}</p>
          {messages.length === 0 && (
            <div className="chat-suggestions">
              {["suggestion1", "suggestion2", "suggestion3"].map(key => (
                <button key={key} onClick={() => ask(t(key))}>
                  {t(key)}
                </button>
              ))}
            </div>
          )}
        </div>
        {messages.map((m, i) => (
          <div className={"chat-message " + m.role} key={i}>
            <ReactMarkdown
              skipHtml
              components={{
                a: ({ href, children }) => (
                  <Link href={href || "/explore"}>{children}</Link>
                ),
              }}
            >
              {m.content}
            </ReactMarkdown>
          </div>
        ))}
        {send.isPending && (
          <div className="chat-message loading">
            <Loader2 size={13} className="inline animate-spin" />{" "}
            {t("thinking")}
          </div>
        )}
        {send.error && (
          <div className="form-error" role="alert">
            {t("error")}
            <button
              className="text-link"
              style={{ marginLeft: 12 }}
              onClick={() => ask(input)}
            >
              {t("retry")}
            </button>
          </div>
        )}
        <div ref={end} />
      </div>
      <form
        className="chat-composer"
        onSubmit={e => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input
          value={input}
          maxLength={1000}
          onChange={e => setInput(e.target.value)}
          placeholder={t("chatPlaceholder")}
          aria-label={t("chatPlaceholder")}
          disabled={send.isPending}
        />
        <button
          className="send-button"
          disabled={!input.trim() || send.isPending}
          aria-label={t("send")}
        >
          {send.isPending ? (
            <Loader2 className="animate-spin" size={17} />
          ) : (
            <ArrowUp size={18} />
          )}
        </button>
      </form>
      <p className="chat-disclaimer">{t("chatDisclaimer")}</p>
    </section>
  );
}
export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  return (
    <>
      {open && <Conversation floating onClose={() => setOpen(false)} />}
      <button
        className="chat-fab"
        aria-label={t(open ? "close" : "chatTitle")}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? <X size={22} /> : <MessageCircle size={23} />}
      </button>
    </>
  );
}
