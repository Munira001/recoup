export type ClaimType = "flight" | "invoice" | "subscription";

export type ClaimStatus =
  | "needs_info"
  | "eligible"
  | "not_eligible"
  | "drafted"
  | "filed"
  | "paid";

export interface ClaimStep {
  label: string;
  done: boolean;
}

export interface ClaimAction {
  label: string;
  primary?: boolean;
  selection: Record<string, string>;
}

export interface EvidenceItem {
  label: string;
  value: string;
}

export interface ClaimCard {
  claimId: string;
  type: ClaimType;
  subtype?: "subscription" | "order" | "food" | "freelance" | "accommodation";
  status: ClaimStatus;
  title: string;
  subtitle: string;
  amountUsd: number | null;
  amountLocal: string | null;
  legalBasis: string | null;
  deadline: string | null;
  evidence: EvidenceItem[];
  steps: ClaimStep[];
  letter: string | null;
  recipient: string | null;
  actions: ClaimAction[];
  submittedBy?: "recoup" | "you";
  escalated?: boolean;
  links?: { label: string; href: string }[];
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface EngineState {
  type?: ClaimType;
  fields: Record<string, string>;
  claimId?: string;
  card?: ClaimCard;
}

export interface EngineRequest {
  message: string;
  history?: ChatTurn[];
  state?: EngineState;
}

export interface EngineResponse {
  reply: string;
  card: ClaimCard | null;
  state: EngineState;
  suggestions: string[];
}

export const USD_PER = {
  EUR: 1.08, GBP: 1.27, USD: 1, CAD: 0.73, AUD: 0.66, NZD: 0.6, INR: 0.012, NGN: 0.00065, GHS: 0.065, KES: 0.0077,
  ZAR: 0.055, BRL: 0.18, MXN: 0.055, AED: 0.27, SAR: 0.27, TRY: 0.029, CHF: 1.13, SGD: 0.74, JPY: 0.0066,
} as const;
export type Currency = keyof typeof USD_PER;

export function toUsd(amount: number, currency: string): number {
  const rate = USD_PER[(currency.toUpperCase() as Currency)] ?? 1;
  return Math.round(amount * rate * 100) / 100;
}

export function usd(n: number): string {
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

export function formatMoney(amount: number, currency: string): string {
  const symbol: Record<string, string> = { EUR: "€", GBP: "£", USD: "$", CAD: "CA$", AUD: "A$", NZD: "NZ$", INR: "₹", NGN: "₦", GHS: "GH₵", KES: "KSh ", ZAR: "R", BRL: "R$", MXN: "MX$", SGD: "S$", JPY: "¥" };
  const s = symbol[currency.toUpperCase()];
  return s ? `${s}${amount.toLocaleString("en-US")}` : `${amount.toLocaleString("en-US")} ${currency}`;
}

export function newClaimId(type: ClaimType): string {
  const prefix = { flight: "FL", invoice: "IN", subscription: "SB" }[type];
  return `${prefix}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
