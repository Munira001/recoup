"use client";

import { ArrowUp, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import AccountLink from "@/components/AccountLink";
import BrandLogo, { logoFor } from "@/components/BrandLogo";
import ClaimCardView from "@/components/ClaimCardView";
import { Logo, Mark } from "@/components/Nav";
import { saveClaim } from "@/components/claimsStore";
import { authHeaders } from "@/lib/supabaseBrowser";
import type { ChatTurn, ClaimAction, ClaimCard, EngineResponse, EngineState } from "@/lib/engine/types";

interface Msg {
  role: "user" | "assistant";
  text: string;
  card?: ClaimCard | null;
}

const STARTERS = [
  "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late",
  "A client owes me $2,400 for an invoice that's 30 days overdue",
  "Adobe charged me $59.99 after I cancelled",
  "Cancel my Netflix subscription and refund the last charge",
];

export default function ChatClient() {
  const params = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [state, setState] = useState<EngineState | undefined>();
  const [suggestions, setSuggestions] = useState<string[]>(STARTERS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs, busy]);

  const send = useCallback(
    async (text: string, display?: string) => {
      if (!text.trim() || busy) return;
      const history: ChatTurn[] = msgs.map((m) => ({ role: m.role, content: m.text }));
      setMsgs((m) => [...m, { role: "user", text: display ?? text }]);
      setInput("");
      setBusy(true);
      try {
        const res = await fetch("/api/engine", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...(await authHeaders()) },
          body: JSON.stringify({ message: text, history, state }),
        });
        const data: EngineResponse = await res.json();
        setState(data.state);
        const cardActions = data.card?.actions?.length ? /draft|file|send it|got paid/i : null;
        setSuggestions((data.suggestions ?? []).filter((s) => !cardActions?.test(s)));
        if (data.card) saveClaim(data.card);
        setMsgs((m) => [...m, { role: "assistant", text: data.reply, card: data.card }]);
      } catch {
        setMsgs((m) => [...m, { role: "assistant", text: "Something went wrong. Please try again." }]);
      } finally {
        setBusy(false);
      }
    },
    [busy, msgs, state],
  );

  useEffect(() => {
    const q = params.get("q");
    if (q && !started.current) {
      started.current = true;
      send(q);
    }
  }, [params, send]);

  const onAction = (a: ClaimAction) => send(JSON.stringify(a.selection), a.label);
  const lastCardIdx = msgs.map((m) => !!m.card).lastIndexOf(true);

  return (
    <div className="flex h-dvh flex-col bg-white">
      <header className="flex h-16 shrink-0 items-center justify-between px-5">
        <Logo />
        <div className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="text-black/60 hover:text-black">My claims</Link>
          <AccountLink className="text-black/60 hover:text-black" />
          <button
            onClick={() => { setMsgs([]); setState(undefined); setSuggestions(STARTERS); }}
            className="rounded-full bg-black/[0.05] px-3.5 py-1.5 text-black/70 hover:bg-black/[0.09]"
          >
            New claim
          </button>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-5 py-8">
          {msgs.length === 0 && (
            <div className="pt-[12vh] text-center">
              <Mark size={30} className="mx-auto" />
              <h1 className="mt-5 text-[40px] leading-tight font-semibold tracking-[-0.035em]">What are you owed?</h1>
              <p className="mx-auto mt-3 max-w-sm text-[15px] text-black/50">A late flight, an unpaid invoice or a charge you didn&apos;t want. Say it in one sentence.</p>
            </div>
          )}
          <div className="space-y-5">
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="animate-rise ml-auto w-fit max-w-[85%] rounded-[22px] bg-[#f2f3f1] px-4 py-2.5 text-[15px] font-medium tracking-[-0.01em] text-black/90">{m.text}</div>
              ) : (
                <div key={i} className="animate-rise space-y-3">
                  <p className="max-w-[90%] text-[15px] leading-relaxed text-black/80">{m.text}</p>
                  {m.card && <ClaimCardView card={m.card} onAction={i === lastCardIdx ? onAction : undefined} />}
                </div>
              ),
            )}
            {busy && (
              <div className="flex w-fit gap-1 rounded-3xl bg-[#f2f3f1] px-4 py-3.5">
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
              </div>
            )}
          </div>
          <div ref={endRef} />
        </div>
      </main>

      <div className="shrink-0 bg-gradient-to-t from-white via-white to-white/0">
        <div className="mx-auto max-w-2xl px-5 pt-3 pb-5">
          {suggestions.length > 0 && !busy && (
            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="flex shrink-0 items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-medium text-black/70 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_12px_-6px_rgba(0,0,0,0.15)] hover:text-emerald">
                  {logoFor(s) && <BrandLogo name={s} className="h-4 w-4" />}
                  {s}
                </button>
              ))}
            </div>
          )}
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-1.5 pl-1.5 shadow-[0_0_0_1px_rgba(0,0,0,0.06),0_10px_30px_-12px_rgba(0,0,0,0.2)] focus-within:shadow-[0_0_0_1.5px_var(--emerald),0_10px_30px_-12px_rgba(0,0,0,0.2)]"
          >
            <button type="button" aria-label="New claim" onClick={() => { setMsgs([]); setState(undefined); setSuggestions(STARTERS); }} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-black/60 hover:bg-black/[0.04]">
              <Plus size={18} strokeWidth={1.7} />
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. My flight BA117 on Oct 2 was 5 hours late"
              className="flex-1 bg-transparent text-[15px] outline-none placeholder:text-black/35"
              maxLength={2000}
            />
            <button disabled={!input.trim() || busy} aria-label="Send" className="grid h-9 w-14 place-items-center rounded-full bg-ink text-white transition hover:bg-emerald disabled:opacity-30">
              <ArrowUp size={17} />
            </button>
          </form>
          <p className="mt-2 text-center text-[11px] text-black/35">Recoup isn&apos;t a law firm. Check letters before sending.</p>
        </div>
      </div>
    </div>
  );
}
