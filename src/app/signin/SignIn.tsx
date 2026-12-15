"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand";
import { supabase, useSession } from "@/lib/supabaseBrowser";

export default function SignIn() {
  const { session, enabled } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (session) router.replace("/dashboard");
  }, [session, router]);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function oauth(provider: "google" | "github") {
    const sb = supabase();
    if (!sb) return;
    const { error } = await sb.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) {
      setError(error.message);
      setState("error");
    }
  }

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
        <Logo />
        <h1 className="mt-8 text-[30px] font-semibold tracking-[-0.03em] text-ink">Sign in or create account</h1>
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
            {OAUTH.includes("google") && (
              <button type="button" onClick={() => oauth("google")} className={providerBtn}>
                <GoogleIcon /> Continue with Google
              </button>
            )}
            {OAUTH.includes("github") && (
              <button type="button" onClick={() => oauth("github")} className={providerBtn}>
                <GitHubIcon /> Continue with GitHub
              </button>
            )}
            {OAUTH.length > 0 && (
              <div className="flex items-center gap-3 py-2 text-[12px] text-black/35">
                <span className="h-px flex-1 bg-black/10" />or<span className="h-px flex-1 bg-black/10" />
              </div>
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
              className="w-full rounded-full border border-black/10 px-5 py-3 text-[15px] outline-none focus:border-black/30"
            />
            <button disabled={state === "sending"} className="w-full rounded-full bg-ink py-3 text-[15px] font-medium text-white transition hover:bg-emerald disabled:opacity-60">
              {state === "sending" ? "Sending link…" : "Continue with email"}
            </button>
            {state === "error" && <p className="text-[13px] text-red-600">{error}</p>}
            <p className="pt-2 text-[12px] text-black/40">
              No password needed. New here? This creates your account. By continuing you agree to our <Link href="/terms" className="underline">Terms</Link> and <Link href="/privacy" className="underline">Privacy policy</Link>.
            </p>
          </form>
        )}
      </div>
    </main>
  );
}

const OAUTH = (process.env.NEXT_PUBLIC_AUTH_PROVIDERS ?? "").split(",").filter(Boolean);

const providerBtn =
  "flex w-full items-center justify-center gap-2.5 rounded-full border border-black/10 py-3 text-[15px] font-medium text-ink transition hover:bg-black/[0.03]";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}
