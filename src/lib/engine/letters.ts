import type { FlightAssessment } from "./eu261";
import type { InvoiceAssessment } from "./invoice";
import { categoryOf, type Merchant } from "./subscriptions";
import { formatMoney } from "./types";

const sign = (name?: string) => `Kind regards,\n${name || "[Your name]"}`;

const FLIGHT_LAW: Record<string, string> = {
  EU261: "Regulation (EC) No 261/2004 (EU261) and the CJEU rulings in Sturgeon (C-402/07) and Nelson (C-581/10)",
  UK261: "Regulation (EC) No 261/2004 as retained in UK law (UK261)",
  APPR: "section 19 of Canada's Air Passenger Protection Regulations (SOR/2019-150)",
  DGCA: "the DGCA Civil Aviation Requirements, Section 3, Series M, Part IV",
  US_DOT: "the U.S. Department of Transportation's refund rule (14 CFR Part 260)",
  MONTREAL: "Article 19 of the Montreal Convention 1999",
};

export function flightLetter(f: Record<string, string>, a: FlightAssessment): string {
  const law = FLIGHT_LAW[a.regime ?? ""] ?? a.legalBasis;
  const what = f.cancelled === "true"
    ? "was cancelled"
    : `arrived at its destination ${(Number(f.delayMinutes) / 60).toFixed(1)} hours late`;
  const ask = a.kind === "fixed"
    ? `Under ${law}, I am entitled to fixed compensation of ${formatMoney(a.amount ?? 0, a.currency ?? "EUR")}${a.distanceKm ? ` for a flight of ${a.distanceKm.toLocaleString("en-US")} km` : ""}.

Please pay this amount within 14 days to the account details I will provide on request. If you believe the disruption was outside your control, please send evidence of the specific circumstances and the measures you took to avoid it.`
    : a.kind === "refund"
      ? `Under ${law}, I am entitled to a full refund of my ticket, because I did not travel on the disrupted flight or accept the alternative offered.

Please refund the full fare of [ticket price], including taxes and fees, to my original payment method${a.regime === "US_DOT" ? ". U.S. rules require this within 7 business days for card payments" : " within 14 days"}.`
      : `Under ${law}, the airline is liable for damage caused by the ${f.cancelled === "true" ? "cancellation" : "delay"}. As a direct result I incurred these costs (receipts attached):
- [Meals and drinks: amount]
- [Hotel: amount]
- [Taxi or other transport: amount]
- [Missed connections, bookings or events: amount]

Please reimburse the total of [total amount] within 14 days.${a.regime === "MONTREAL" ? " Under Article 19, you can only avoid this by proving you took all reasonable measures to avoid the delay." : ""}`;
  return `Subject: ${a.kind === "refund" ? "Refund request" : a.kind === "costs" ? "Claim for delay costs" : "Compensation claim"}: flight ${f.flightNumber} on ${f.date}

Dear Customer Relations team,

I was a passenger on flight ${f.flightNumber} from ${f.fromCity ?? f.from} to ${f.toCity ?? f.to} on ${f.date}${f.bookingRef ? ` (booking reference ${f.bookingRef})` : ""}. The flight ${what}.

${ask}

If I do not receive a satisfactory response within 14 days, I will escalate this claim to the relevant regulator or consumer body.

${sign(f.name)}`;
}

export function invoiceLetter(f: Record<string, string>, a: InvoiceAssessment, stage: "reminder" | "demand"): string {
  const inv = f.invoiceNumber ? `invoice ${f.invoiceNumber}` : "my invoice";
  const client = f.client || "[Client name]";
  if (stage === "reminder") {
    return `Subject: Payment reminder: ${inv} (${formatMoney(a.principal, a.currency)})

Hi ${client},

A quick reminder that ${inv} for ${formatMoney(a.principal, a.currency)}${f.dueDate ? `, due on ${f.dueDate},` : ""} is now ${a.daysOverdue} days overdue.

Could you confirm when payment will be made? I've attached the invoice again for convenience.

Thanks,
${f.name || "[Your name]"}`;
  }
  return `Subject: Formal demand for payment: ${inv}

Dear ${client},

Our records show that ${inv} for ${formatMoney(a.principal, a.currency)}${f.dueDate ? `, due on ${f.dueDate},` : ""} remains unpaid after ${a.daysOverdue} days.

Amount now due:
- Invoice: ${formatMoney(a.principal, a.currency)}
- Statutory interest: ${formatMoney(a.interest, a.currency)}
- Fixed recovery costs: ${formatMoney(a.fixedFee, a.currency)}
- Total: ${formatMoney(a.total, a.currency)}

Basis: ${a.legalBasis}.

Please pay the total within 14 days of this letter. If payment is not received, I intend to begin court proceedings to recover the debt, interest and costs without further notice.

${sign(f.name)}`;
}

export function subscriptionLetter(f: Record<string, string>, m: Merchant): string {
  const cat = categoryOf(m);
  if (cat === "freelance") {
    const owed = f.amount ? formatMoney(Number(f.amount), f.currency || "USD") : "the agreed amount";
    return `Subject: Payment request for completed work on ${m.name}

Hello,

I completed and delivered the work we agreed on ${m.name}${f.chargeDate ? ` on ${f.chargeDate}` : ""}. Payment of ${owed} is still outstanding.

Please approve and release the payment on ${m.name} within 7 days. If there is a problem with the work, tell me in writing so I can fix it.

If payment isn't released by then, I will open a dispute through ${m.name}'s dispute process and, if needed, pursue the debt formally.

${sign(f.name)}`;
  }
  if (cat === "accommodation") {
    const paid = f.amount ? formatMoney(Number(f.amount), f.currency || "USD") : "the amount I paid";
    const reason = f.reason || "the accommodation was not provided as booked";
    return `Subject: Refund request: ${m.name} booking${f.orderNumber ? ` ${f.orderNumber}` : ""}

Hello ${m.name} team,

I'm requesting a refund of ${paid} for my booking${f.chargeDate ? ` for ${f.chargeDate}` : ""}${f.email ? ` (account ${f.email})` : ""}.${f.orderNumber ? ` Booking reference: ${f.orderNumber}.` : ""}

What happened: ${reason}.${f.attachments && f.attachments !== "[]" ? " I've attached my confirmation and photos as evidence." : ""}

Under the terms I booked on and consumer law, I'm entitled to my money back for accommodation that wasn't provided as agreed. Please refund the full amount to my original payment method within 14 days. If you can't, please explain why in writing, and I will ask my card issuer to reverse the payment as services not provided.

${sign(f.name)}`;
  }
  if (cat === "order" || cat === "food") {
    const paid = f.amount ? formatMoney(Number(f.amount), f.currency || "USD") : "the amount I paid";
    const reason = f.reason || (cat === "food" ? "my order was not delivered as ordered" : "my order was not delivered as described");
    return `Subject: Refund request: ${m.name} order${f.chargeDate ? ` of ${f.chargeDate}` : ""}

Hello ${m.name} Support,

I'm requesting a full refund of ${paid} for my ${cat === "food" ? "food " : ""}order${f.chargeDate ? ` placed on ${f.chargeDate}` : ""}${f.email ? ` (account ${f.email})` : ""}.${f.orderNumber ? ` Order number: ${f.orderNumber}.` : ""}

What happened: ${reason}.${f.attachments && f.attachments !== "[]" ? " I've attached photos and receipts as evidence." : ""}

Please refund the full amount to my original payment method within 14 days. If you can't, please explain why in writing, and I will ask my card issuer or payment provider to reverse the payment.

${sign(f.name)}`;
  }
  const amount = f.amount ? formatMoney(Number(f.amount), f.currency || "USD") : "the latest charge";
  const reason = f.reason || "I did not intend to renew and have not used the service since the charge";
  const cancelFirst = f.wantsCancel === "true" && !/after cancelling/.test(f.reason ?? "");
  if (cancelFirst) {
    return `Subject: Cancellation and refund request: ${m.name}

Hello ${m.name} Support,

Please cancel my ${m.name} subscription${f.email ? ` (${f.email})` : ""} with immediate effect and confirm the cancellation in writing.

I'm also requesting a full refund of ${amount}${f.chargeDate ? ` charged on ${f.chargeDate}` : ""}. Reason: ${reason}.

Please reverse the charge to my original payment method. If a refund is not possible, please explain why in writing so I can consider disputing the charge with my card issuer.

${sign(f.name)}`;
  }
  return `Subject: Refund request: ${m.name} charge${f.chargeDate ? ` on ${f.chargeDate}` : ""}

Hello ${m.name} Support,

I'm requesting a full refund of ${amount}${f.chargeDate ? ` charged on ${f.chargeDate}` : ""} to my account${f.email ? ` (${f.email})` : ""}.

Reason: ${reason}.

I have cancelled the subscription and ask that the charge be reversed to my original payment method. If a refund is not possible, please explain why in writing so I can consider disputing the charge with my card issuer.

${sign(f.name)}`;
}
