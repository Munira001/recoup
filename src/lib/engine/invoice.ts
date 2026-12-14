import { formatMoney, toUsd } from "./types";

export interface InvoiceAssessment {
  daysOverdue: number;
  currency: string;
  principal: number;
  interest: number;
  fixedFee: number;
  total: number;
  totalUsd: number;
  legalBasis: string;
  schedule: { day: number; date: string; action: string }[];
  deadline: string;
}

const BASE_RATE = Number(process.env.CENTRAL_BANK_BASE_RATE ?? "4");

function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function assessInvoice(input: {
  amount: number;
  currency: string;
  dueDate: string | null;
  jurisdiction: "UK" | "EU" | "US";
  today?: Date;
}): InvoiceAssessment {
  const today = input.today ?? new Date();
  const todayIso = today.toISOString().slice(0, 10);
  const due = input.dueDate ?? todayIso;
  const daysOverdue = Math.max(0, Math.floor((today.getTime() - Date.parse(`${due}T00:00:00Z`)) / 86400000));
  const currency = input.currency.toUpperCase();

  let interest = 0;
  let fixedFee = 0;
  let legalBasis: string;
  if (input.jurisdiction === "UK") {
    interest = (input.amount * ((8 + BASE_RATE) / 100) * daysOverdue) / 365;
    fixedFee = daysOverdue > 0 ? (input.amount < 1000 ? 40 : input.amount < 10000 ? 70 : 100) : 0;
    legalBasis = `Late Payment of Commercial Debts (Interest) Act 1998: 8% + ${BASE_RATE}% base rate, plus ${formatMoney(fixedFee, "GBP")} fixed compensation`;
  } else if (input.jurisdiction === "EU") {
    interest = (input.amount * ((8 + BASE_RATE) / 100) * daysOverdue) / 365;
    fixedFee = daysOverdue > 0 ? 40 : 0;
    legalBasis = "EU Late Payment Directive 2011/7/EU: reference rate + 8%, plus €40 recovery costs";
  } else {
    legalBasis = "Your contract terms, then a formal demand letter and small-claims court if unpaid";
  }
  interest = Math.round(interest * 100) / 100;
  const total = Math.round((input.amount + interest + fixedFee) * 100) / 100;

  const steps: [number, string][] = [
    [0, "Friendly reminder with invoice attached"],
    [7, "Firm reminder citing payment terms"],
    [14, "Final notice: late fees and interest now apply"],
    [21, "Formal letter before action / demand letter"],
    [35, input.jurisdiction === "US" ? "File in small-claims court" : input.jurisdiction === "UK" ? "File via Money Claim Online" : "File a European Small Claims procedure"],
  ];

  return {
    daysOverdue,
    currency,
    principal: input.amount,
    interest,
    fixedFee,
    total,
    totalUsd: toUsd(total, currency),
    legalBasis,
    schedule: steps.map(([day, action]) => ({ day, date: addDays(todayIso, day), action })),
    deadline: addDays(due, input.jurisdiction === "US" ? 365 * 3 : 365 * 6),
  };
}
