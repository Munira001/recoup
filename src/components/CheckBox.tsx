"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CheckBox() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/chat?q=${encodeURIComponent(q.trim())}`); }}
      className="mx-auto mt-7 flex max-w-[460px] items-center rounded-full bg-white py-1.5 pr-1.5 pl-6 shadow-[0_0_0_1px_rgba(0,0,0,0.05),0_8px_28px_-10px_rgba(0,0,0,0.18)]"
    >
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="My flight BA117 on Oct 2 was 5 hours late"
        className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-black/40"
      />
      <button className="rounded-full bg-ink px-5 py-2.5 text-[14px] font-medium text-white transition hover:bg-emerald">Check</button>
    </form>
  );
}
