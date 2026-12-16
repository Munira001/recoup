"use client";

import { ArrowUp, Paperclip, Plus } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import AccountLink from "@/components/AccountLink";
import BrandLogo, { logoFor } from "@/components/BrandLogo";
import ClaimCardView from "@/components/ClaimCardView";
import ThemeToggle from "@/components/ThemeToggle";
import { Logo, Mark } from "@/components/Nav";
import { saveClaim } from "@/components/claimsStore";
import { authHeaders, useSession } from "@/lib/supabaseBrowser";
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
  "My Jumia order of ₦45,000 never arrived",
  "My Upwork client hasn't released $600 for a finished milestone",
  "My Airbnb host cancelled my €420 stay the day before check-in",
];

async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")?.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.82));
    return blob ? new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file;
  }
}

export default function ChatClient() {
  const params = useSearchParams();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [state, setState] = useState<EngineState | undefined>();
  const [suggestions, setSuggestions] = useState<string[]>(STARTERS);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef<string | false>(false);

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
        setSuggestions((data.suggestions ?? []).filter((s) => !cardActions?.test(s) && !data.card?.actions?.some((a) => a.label === s)));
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
    if (q && started.current !== q) {
      if (started.current !== false) {
        window.location.reload();
        return;
      }
      started.current = q;
      send(q);
    }
  }, [params, send]);

  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState("");
  const upload = async (list: FileList | null) => {
    if (!list?.length || !state?.claimId || busy) return;
    setUploadError("");
    setBusy(true);
    try {
      const form = new FormData();
      form.set("claimId", state.claimId);
      for (const f of Array.from(list).slice(0, 5)) form.append("files", await shrink(f));
      const res = await fetch("/api/evidence", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      const names = (data.files as { name: string }[]).map((f) => f.name).join(", ");
      setBusy(false);
      await send(JSON.stringify({ action: "attach", claim_id: state.claimId, files: JSON.stringify(data.files) }), `Attached ${names}`);
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : "Upload failed");
      setBusy(false);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onAction = (a: ClaimAction) => send(JSON.stringify(a.selection), a.label);
  const lastCardIdx = msgs.map((m) => !!m.card).lastIndexOf(true);
  const latestFor = new Map<string, number>();
  const firstFor = new Map<string, number>();
  msgs.forEach((m, i) => {
    if (!m.card) return;
    latestFor.set(m.card.claimId, i);
    if (!firstFor.has(m.card.claimId)) firstFor.set(m.card.claimId, i);
  });

  return (
    <div className="flex h-dvh flex-col bg-white">
      <header className="flex h-16 shrink-0 items-center justify-between gap-4 px-4 sm:px-5">
        <Logo />
        <div className="flex items-center gap-3 text-sm whitespace-nowrap sm:gap-4">
          <Link href="/dashboard" className="text-black/60 hover:text-black">My claims</Link>
          <a href="/tracker" className="hidden text-black/60 hover:text-black sm:inline">Tracker</a>
          <AccountLink className="text-black/60 hover:text-black" />
          <button
            onClick={() => { setMsgs([]); setState(undefined); setSuggestions(STARTERS); }}
            aria-label="New claim"
            className="grid h-8 w-8 place-items-center rounded-full bg-black/[0.05] text-black/70 hover:bg-black/[0.09] sm:flex sm:h-auto sm:w-auto sm:px-3.5 sm:py-1.5"
          >
            <Plus size={15} className="sm:hidden" />
            <span className="hidden sm:inline">New claim</span>
          </button>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-5 py-8">
          {msgs.length === 0 && (
            <div className="pt-[12vh] text-center">
              <Mark size={30} className="mx-auto" />
              <h1 className="mt-5 text-[40px] leading-tight font-semibold tracking-[-0.035em]">What are you owed?</h1>
              <p className="mx-auto mt-3 max-w-sm text-[15px] text-black/50">A late flight, an unpaid invoice, an order that never came or a charge you didn&apos;t want. Say it in one sentence, in English, French, Spanish or Portuguese.</p>
            </div>
          )}
          <div className="space-y-5">
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="animate-rise flex items-end justify-end gap-2.5">
                  <div className="w-fit max-w-[80%] rounded-[22px] bg-[#f2f3f1] px-4 py-2.5 text-[15px] font-medium tracking-[-0.01em] text-black/90">{m.text}</div>
                  <UserAvatar />
                </div>
              ) : (
                <div key={i} className="animate-rise flex gap-2.5">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white"><Mark size={13} /></span>
                  <div className={`flex min-w-0 flex-1 gap-3 ${m.card && i === latestFor.get(m.card.claimId) && i !== firstFor.get(m.card.claimId) ? "flex-col-reverse" : "flex-col"}`}>
                    <p className="max-w-[92%] text-[15px] leading-relaxed text-black/80">{m.text}</p>
                    {m.card && i === latestFor.get(m.card.claimId) && <ClaimCardView card={m.card} onAction={i === lastCardIdx ? onAction : undefined} />}
                  </div>
                </div>
              ),
            )}
            {busy && (
              <div className="flex items-center gap-2.5">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-black/[0.08] bg-white"><Mark size={13} /></span>
              <div className="flex w-fit gap-1 rounded-3xl bg-[#f2f3f1] px-4 py-3.5">
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
                <span className="dot h-1.5 w-1.5 rounded-full bg-black/50" />
              </div>
              </div>
            )}
          </div>
          <div ref={endRef} />
        </div>
      </main>

      <div className="shrink-0 bg-gradient-to-t from-white via-white to-white/0">
        <div className="mx-auto max-w-2xl px-5 pt-3 pb-5">
          {suggestions.length > 0 && !busy && (
            <div className="no-scrollbar -mx-5 mb-3 flex gap-2 overflow-x-auto px-5 pb-1 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-32px),transparent)]">
              {suggestions.map((s) => (
                <button key={s} onClick={() => send(s)} className="flex shrink-0 items-center gap-2 rounded-full bg-white px-3.5 py-2 text-[13px] font-medium text-black/70 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_4px_12px_-6px_rgba(0,0,0,0.15)] hover:text-emerald">
                  {logoFor(s) && <span className="grid place-items-center dark:rounded-full dark:bg-[#fff] dark:p-[3px]"><BrandLogo name={s} className="h-4 w-4" /></span>}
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
            {state?.claimId && state.card && (
              <>
                <input ref={fileRef} type="file" accept="image/*,application/pdf" multiple hidden onChange={(e) => upload(e.target.files)} />
                <button type="button" aria-label="Add photos or receipts" title="Add photos or receipts" onClick={() => fileRef.current?.click()} disabled={busy} className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-black/60 hover:bg-black/[0.04] disabled:opacity-30">
                  <Paperclip size={17} strokeWidth={1.7} />
                </button>
              </>
            )}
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
          {uploadError && <p className="mt-2 text-center text-[12px] text-red-600">{uploadError}</p>}
          <p className="mt-2 text-center text-[11px] text-black/35">Recoup isn&apos;t a law firm. Check letters before sending. Write in English, Français, Español or Português.</p>
        </div>
      </div>
    </div>
  );
}

function UserAvatar() {
  const { session } = useSession();
  const meta = session?.user.user_metadata ?? {};
  const photo: string | undefined = meta.avatar_url ?? meta.picture;
  const initial = (meta.full_name ?? meta.name ?? session?.user.email ?? "").trim().charAt(0).toUpperCase();
  return (
    <span className="relative grid h-7 w-7 shrink-0 place-items-center overflow-hidden rounded-full border border-black/[0.08] bg-[#f2f3f1] text-[11.5px] font-semibold tracking-[-0.01em] text-ink">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      ) : initial ? initial : (
        <svg viewBox="0 0 28 28" className="absolute inset-0 h-full w-full text-black/30" aria-hidden>
          <circle cx="14" cy="11" r="4.6" fill="currentColor" />
          <path d="M4.5 27c.9-5.4 4.8-8.6 9.5-8.6s8.6 3.2 9.5 8.6" fill="currentColor" />
        </svg>
      )}
    </span>
  );
}
