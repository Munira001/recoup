"use client";

import Link from "next/link";
import { supabase, useSession } from "@/lib/supabaseBrowser";

export default function AccountLink({
  className = "text-[14px] font-medium text-black/60 hover:text-black",
  label = "Sign in",
}: { className?: string; label?: string }) {
  const { session } = useSession();
  return session ? (
    <button onClick={() => supabase()?.auth.signOut()} className={className} title={session.user.email ?? undefined}>Sign out</button>
  ) : (
    <Link href="/signin" className={className}>{label}</Link>
  );
}
