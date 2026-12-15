import Link from "next/link";

export const ASI_ONE_URL = "https://asi1.ai/";

export function Mark({ size = 22, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M6 20V4h7.5a4.5 4.5 0 0 1 0 9H6" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="m11.5 13 6.5 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="18" cy="20" r="1.6" fill="var(--mint)" />
    </svg>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-1.5 text-[19px] font-medium tracking-[-0.02em] ${className}`}>
      <Mark />
      Recoup
    </Link>
  );
}

export const MENU_LINKS: [string, string][] = [
  ["Introducing Recoup", "/#introducing"],
  ["Check what you're owed", "/chat"],
  ["Agent team", "/#agents"],
  ["My claims", "/dashboard"],
  ["Pricing", "/#pricing"],
  ["Questions", "/#faq"],
  ["Open in ASI:One", ASI_ONE_URL],
  ["Terms", "/terms"],
  ["Privacy", "/privacy"],
];
