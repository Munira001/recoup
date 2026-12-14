"use client";

import Link from "next/link";
import { useState } from "react";
import { Logo } from "@/components/brand";
import { supabase, useSession } from "@/lib/supabaseBrowser";

export default function SignIn() {
  const { session, enabled } = useSession();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = supabase();
    if (!sb || !email.trim()) return;
    setState("sending");
    const { error } = await sb.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) {
      setError(error.message);
      setState("error");
    } else setState("sent");
  }

  return (
    <main className="grid min-h-screen place-items-center bg-white px-6">
      <div className="w-full max-w-[380px] text-center">
        <Link href="/" className="inline-block"><Logo /></Link>
        <h1 className="mt-8 text-[30px] font-semibold tracking-[-0.03em] text-ink">Sign in to Recoup</h1>
        <p className="mt-2 text-[15px] text-black/55">See your claims on any device and get updates when money moves.</p>
        {session ? (
          <div className="mt-8 space-y-3">
            <p className="text-[14px] text-black/60">Signed in as {session.user.email}</p>
            <Link href="/dashboard" className="block rounded-full bg-ink py-3 text-[15px] font-medium text-white hover:bg-emerald">Go to my claims</Link>
          </div>
        ) : !enabled ? (
          <p className="mt-8 rounded-2xl bg-black/[0.04] p-4 text-[14px] text-black/60">Accounts are launching soon. Your claims are saved on this device until then.</p>
        ) : state === "sent" ? (
          <p className="mt-8 rounded-2xl bg-mint/15 p-4 text-[14px] text-emerald">Check your inbox: we sent a sign-in link to {email}.</p>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-3">
            <input
              type="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="w-full rounded-full border border-black/10 px-5 py-3 text-[15px] outline-none focus:border-black/30"
            />
            <button disabled={state === "sending"} className="w-full rounded-full bg-ink py-3 text-[15px] font-medium text-white transition hover:bg-emerald disabled:opacity-60">
              {state === "sending" ? "Sending link…" : "Email me a sign-in link"}
            </button>
            {state === "error" && <p className="text-[13px] text-red-600">{error}</p>}
            <p className="pt-2 text-[12px] text-black/40">
              No password needed. By continuing you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy policy</Link>.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}
