import { findAirport } from "./airports";
import { assessInvoice, COURTS, invoiceJurisdiction } from "./invoice";
import { invoiceLetter } from "./letters";
import { categoryOf, resolveMerchant } from "./subscriptions";
import { formatMoney, type ClaimCard, type EvidenceItem } from "./types";

export interface Escalation {
  title: string;
  recipient: string;
  letter: string;
  howTo: string;
  evidence: EvidenceItem[];
}

const sign = (name?: string) => `Kind regards,\n${name || "[Your name]"}`;

const FLIGHT_BODIES: Record<string, [string, string]> = {
  GB: ["the airline's approved ADR scheme (AviationADR or CEDR), or the CAA if the airline isn't a member", "Search \"CAA resolve your complaint\" to find which ADR scheme the airline belongs to, and submit there."],
  IE: ["the Commission for Aviation Regulation (CAR)", "Submit it through the complaint form on aviationreg.ie."],
  ES: ["AESA, Spain's aviation safety agency", "Submit it through the passenger complaint form on seguridadaerea.gob.es."],
  FR: ["the DGAC, France's civil aviation authority", "Submit it through the passenger complaint form on ecologie.gouv.fr (DGAC)."],
  DE: ["söp, Germany's transport conciliation body", "Submit it through the online form on soep-online.de. It's free for passengers."],
  IT: ["ENAC, Italy's civil aviation authority", "Submit it through the passenger rights form on enac.gov.it."],
  NL: ["the ILT, the Dutch transport inspectorate", "Submit it through the passenger rights form on ilent.nl."],
  PT: ["ANAC, Portugal's civil aviation authority", "Submit it through the complaints portal on anac.pt."],
  BE: ["the FPS Mobility and Transport passenger rights service", "Submit it through the complaint form on mobilit.belgium.be."],
  CA: ["the Canadian Transportation Agency (CTA)", "Submit it through the air travel complaint form on otc-cta.gc.ca. It's free."],
  US: ["the U.S. Department of Transportation's Office of Aviation Consumer Protection", "Submit it through the air travel complaint form on transportation.gov/airconsumer. Airlines must respond to DOT complaints."],
  IN: ["AirSewa, India's Ministry of Civil Aviation grievance portal", "Submit it on airsewa.gov.in, or call the National Consumer Helpline on 1915."],
  BR: ["consumidor.gov.br and ANAC", "Submit it on consumidor.gov.br, the government platform airlines answer within 10 days."],
  GH: ["the Ghana Civil Aviation Authority (GCAA)", "Send it to the GCAA's consumer protection unit (contacts on gcaa.com.gh), and copy the airline."],
  NG: ["the NCAA Consumer Protection Directorate", "Send it to the Nigerian Civil Aviation Authority's consumer protection desk (contacts on ncaa.gov.ng), or visit their airport office."],
};

const REGIME_COUNTRY: Record<string, string> = { APPR: "CA", US_DOT: "US", DGCA: "IN" };

function refusedPhrase(f: Record<string, string>, who: string) {
  return f.escalationReason === "refused" ? `${who} rejected my claim` : `${who} has not responded within 14 days`;
}

export function buildEscalation(card: ClaimCard, f: Record<string, string>): Escalation {
  const sent = f.sentAt ? ` on ${f.sentAt.slice(0, 10)}` : "";
  if (card.type === "flight") {
    const country = REGIME_COUNTRY[f.regime ?? ""] ?? findAirport(f.from)?.country ?? "";
    const european = f.regime === "EU261" || f.regime === "UK261";
    const [body, howTo] = FLIGHT_BODIES[country] ?? (european ? [
      "the national enforcement body for air passenger rights",
      "Find the enforcement body for the departure country on the European Commission's air passenger rights page and submit it there.",
    ] : [
      "your country's civil aviation authority or consumer protection agency",
      "Search for the civil aviation authority's passenger complaint form in the country you departed from, and submit it there.",
    ]);
    const airline = f.airline ?? "the airline";
    const what = f.cancelled === "true" ? "was cancelled" : `arrived ${(Number(f.delayMinutes) / 60).toFixed(1)} hours late`;
    const letter = `Subject: Complaint: ${airline} refused compensation for flight ${f.flightNumber} on ${f.date}

Dear Sir or Madam,

I am asking you to review my claim against ${airline}. Flight ${f.flightNumber} from ${f.fromCity ?? f.from} to ${f.toCity ?? f.to} on ${f.date}${f.bookingRef ? ` (booking reference ${f.bookingRef})` : ""} ${what}.

I claimed ${card.amountLocal ?? (card.title.includes("refund") ? "a full refund" : card.title.includes("costs") ? "my delay costs" : "the compensation owed")} from ${airline}${sent} under ${card.legalBasis?.split(":")[0] ?? "the applicable passenger rights rules"}. ${refusedPhrase(f, airline)}, and no evidence that the disruption was outside their control has been provided.

Please investigate and require ${airline} to pay what is owed. I've attached my booking confirmation, boarding pass and my original claim.

${sign(f.name)}`;
    return {
      title: `Escalated: ${card.amountLocal ?? "compensation"} from ${airline}`,
      recipient: body.replace(/^the airline's /, `${airline}${airline.endsWith("s") ? "'" : "'s"} `).replace(/^the /, "").replace(/^./, (c) => c.toUpperCase()),
      letter,
      howTo: `${howTo} If that fails too, you can claim through the small-claims court${european ? " (EU: European Small Claims Procedure, up to €5,000; UK: Money Claim Online)" : f.regime === "MONTREAL" ? ". Under the Montreal Convention you can usually sue in your home country if the airline operates there" : " in your country"}.`,
      evidence: [{ label: "Escalation", value: body.replace(/^the airline's /, `${airline}${airline.endsWith("s") ? "'" : "'s"} `).replace(/^the /, "") }],
    };
  }

  if (card.type === "invoice") {
    const currency = f.currency || "USD";
    const jurisdiction = invoiceJurisdiction(f.jurisdiction, currency);
    const a = assessInvoice({ amount: Number(f.amount), currency, dueDate: f.dueDate, jurisdiction });
    const client = f.client || "[Client name]";
    if (card.letter?.startsWith("Subject: Payment reminder")) {
      return {
        title: `Final demand: ${formatMoney(a.total, a.currency)} from ${f.client || "your client"}`,
        recipient: f.client || "Client",
        letter: invoiceLetter(f, { ...a, daysOverdue: Math.max(a.daysOverdue, 1) }, "demand"),
        howTo: "Email this formal demand to your client. It adds statutory interest and recovery costs and gives 14 days to pay.",
        evidence: [{ label: "Escalation", value: "Formal demand with interest" }],
      };
    }
    const court = COURTS[jurisdiction];
    const inv = f.invoiceNumber ? `invoice ${f.invoiceNumber}` : "my invoice";
    const letter = `Subject: Letter before court action: ${inv}

Dear ${client},

Despite my formal demand${sent}, ${inv} remains unpaid. The amount now due is ${formatMoney(a.total, a.currency)}${a.interest + a.fixedFee > 0 ? `, including statutory interest and recovery costs (${a.legalBasis})` : ""}.

If I do not receive full payment within 14 days of this letter, I will file a claim through ${court} without further notice. I will also seek court fees${a.interest > 0 ? " and further interest" : ""}.

If you dispute any part of this debt, please tell me in writing within 14 days with your reasons.

${sign(f.name)}`;
    return {
      title: `Court notice: ${formatMoney(a.total, a.currency)} from ${f.client || "your client"}`,
      recipient: f.client || "Client",
      letter,
      howTo: `Email this to your client and keep proof of sending. If they still don't pay after 14 days, file at ${court}.`,
      evidence: [{ label: "Escalation", value: "Small-claims court notice" }],
    };
  }

  const m = resolveMerchant(f);
  const merchant = m?.name ?? card.recipient ?? "the merchant";
  const cat = categoryOf(m);
  if (cat === "freelance") {
    const owed = card.amountLocal ?? "the agreed amount";
    const letter = `Subject: Final demand for payment: ${owed}

Hello,

I delivered the agreed work on ${merchant}${sent ? ` and asked for payment${sent}` : ""}, but ${owed} is still unpaid.

This is my final request. If payment isn't released within 7 days, I will escalate the dispute with ${merchant} and pursue the debt through the small-claims process where you are based, including any costs allowed.

${sign(f.name)}`;
    return {
      title: `Final demand: ${owed} via ${merchant}`,
      recipient: "Your client",
      letter,
      howTo: `Open a dispute on ${merchant} (${m?.channel ?? "the contract page"}) and send this message to the client there, so it's on record.`,
      evidence: [{ label: "Escalation", value: `${merchant} dispute + final demand` }],
    };
  }
  const store = m?.id === "apple" ? "Apple" : m?.id === "google" ? "Google Play" : null;
  const amount = card.amountLocal ?? "the charge";
  const letter = `Subject: Card dispute: ${merchant} charge of ${amount}${f.chargeDate ? ` on ${f.chargeDate}` : ""}

Hello,

I'm disputing a charge of ${amount} from ${merchant}${f.chargeDate ? ` dated ${f.chargeDate}` : ""} on my card ending [last 4 digits].

Reason: ${f.reason || (cat === "subscription" ? "the subscription renewed without my authorization and I have not used it since" : cat === "accommodation" ? "the accommodation was not provided as booked" : "the goods were not received or not as described")}. I asked ${merchant} for a refund${sent} and ${f.escalationReason === "refused" ? "they refused" : "they have not responded within 14 days"}.

Please open a chargeback ${cat === "subscription" ? "for a cancelled or unauthorized recurring transaction and block future charges from this merchant" : cat === "accommodation" ? "for services not provided or not as described" : "for goods or services not received or not as described"}. If this is a credit card, I'm also exercising my billing-error rights under the Fair Credit Billing Act where it applies. I've attached my refund request and any cancellation confirmation.

${sign(f.name)}`;
  return {
    title: `Dispute ${amount} with your bank`,
    recipient: "Your bank or card issuer",
    letter,
    howTo: `${store ? `First request a refund through ${store === "Apple" ? "reportaproblem.apple.com" : "your Google Play order history"}, since ${store} billed you. If that fails, open your banking app` : "Open your banking app"} → the ${merchant} transaction → Dispute or Report a problem, and paste this letter. Do it within 60 days of the statement date. Most banks decide within 30 to 90 days.`,
    evidence: [{ label: "Escalation", value: "Card chargeback" }],
  };
}
