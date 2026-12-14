"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { DohertyMark } from "./DohertyMark";
import s from "./doherty.module.css";

function suggestions(room: string) {
  switch (room) {
    case "Home":
    case "Hallway":
      return [
        "What kind of work does Nifemi do?",
        "Which wing should I start with?",
        "How do I book a call?",
      ];
    case "Teardowns":
      return [
        "Why does he do teardowns?",
        "Which teardown should I read first?",
        "Did any company see his redesigns?",
      ];
    case "Raenest teardown":
      return [
        "Why can't Raenest show detailed status updates?",
        "What changed after he spoke to a designer at Raenest?",
        "What does the status glossary explain?",
      ];
    default:
      return [
        "What problem does " + room + " solve?",
        "What was his role on " + room + "?",
        "What trade-offs did he make?",
      ];
  }
}

type Turn = { role: "user" | "assistant"; content: string };

export default function Doherty({ room }: { room: string }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const history = useRef<HTMLDivElement>(null);
  function dismiss() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!open) return;
    close.current?.focus({ preventScroll: true });
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") dismiss();
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [open]);
  useEffect(() => {
    const el = history.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, error, open]);
  async function ask(text: string) {
    if (!text.trim() || busy) return;
    const turns: Turn[] = [...messages, { role: "user", content: text.trim() }];
    setDraft("");
    setBusy(true);
    setMessages(turns);
    setError("");
    try {
      const response = await fetch("/api/doherty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ room, messages: turns.slice(-20) }),
      });
      if (!response.ok) {
        setError((await response.json()).error);
        return;
      }
      const reader = response
        .body!.pipeThrough(new TextDecoderStream())
        .getReader();
      let content = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        content += value;
        setMessages([...turns, { role: "assistant", content }]);
      }
      if (!content) throw Error();
    } catch {
      setError("Doherty couldn't respond just now. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className={s.guide}>
      <button
        className={s.launch}
        aria-label="Ask Doherty"
        ref={trigger}
        aria-expanded={open}
        aria-controls="guide"
        onClick={() => (open ? dismiss() : setOpen(true))}
      >
        <DohertyMark size={20} />
        <span>Ask Doherty</span>
      </button>
      <div
        className={s.panel}
        id="guide"
        hidden={!open}
        role="dialog"
        aria-label="Ask Doherty"
      >
        <header>
          <span className={s.avatar}>
            <DohertyMark size={22} />
          </span>
          <div>
            <strong>Doherty</strong> <small>AI</small>
            <p>Your guide · Answers from my published work</p>
          </div>
          <button ref={close} aria-label="Close guide" onClick={dismiss}>
            <X size={18} />
          </button>
        </header>
        <div className={s.body} ref={history}>
          <p>Hey, ask away.</p>
          <div className="label">You&apos;re in {room}</div>
          {suggestions(room).map((q) => (
            <button key={q} disabled={busy} onClick={() => ask(q)}>
              {q}
            </button>
          ))}
          <div role="log" aria-busy={busy}>
            {messages.map((m, i) => (
              <p key={i} data-role={m.role}>
                {m.content}
              </p>
            ))}
            {busy && messages.at(-1)?.role === "user" && <p>Thinking…</p>}
            {error && <p>{error}</p>}
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={2000}
            aria-label="Ask about this room"
            placeholder="Ask about this room"
          />
          <button disabled={busy || !draft.trim()} aria-label="Send question">
            <ArrowUp size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
