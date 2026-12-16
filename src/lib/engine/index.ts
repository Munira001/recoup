import { AIRPORTS, findAirport } from "./airports";
import { assessFlight, carrierName } from "./eu261";
import { lookupFlight } from "./flightData";
import { canEmailThirdParties, emailConfigured, sendEmail } from "../email";
import { buildEscalation } from "./escalation";
import { assessInvoice, invoiceJurisdiction, jurisdictionFromText } from "./invoice";
import { flightLetter, invoiceLetter, subscriptionLetter } from "./letters";
import { complete, llmEnabled, parseJsonLoose } from "./llm";
import { parseDate, parseDaysOverdue, parseDelayMinutes, parseFlightNumber, parseMoney, parseRoute } from "./parse";
import { evidenceLinks } from "../db";
import { ACCOMMODATION_RE, MERCHANTS, categoryFromText, categoryOf, extractMerchantName, findMerchant, resolveMerchant } from "./subscriptions";
import {
  formatMoney,
  newClaimId,
  toUsd,
  usd,
  type ClaimAction,
  type ClaimCard,
  type ClaimStatus,
  type ClaimType,
  type EngineRequest,
  type EngineResponse,
  type EngineState,
} from "./types";

export * from "./types";

const STEP_LABELS = ["Check", "Draft", "File", "Follow up", "Paid"];
const STEP_INDEX: Record<ClaimStatus, number> = {
  needs_info: 0, not_eligible: 0, eligible: 1, drafted: 2, filed: 3, paid: 5,
};

function steps(status: ClaimStatus) {
  const n = STEP_INDEX[status];
  return STEP_LABELS.map((label, i) => ({ label, done: i < n }));
}

const START_SUGGESTIONS = [
  "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late",
  "A client owes me $2,400 for an invoice that's 30 days overdue",
  "Adobe charged me $59.99 after I cancelled",
  "My Jumia order of ₦45,000 never arrived",
  "My Upwork client hasn't released $600 for a finished milestone",
  "My Airbnb host cancelled my €420 stay the day before check-in",
];

const FLIGHT_RE = /\b(flight|flew|airline|airport|boarding|landed|ryanair|easyjet|lufthansa|british airways|klm|air france|wizz|vueling|iberia|emirates|united|delta)\b/i;
const INVOICE_RE = /\b(invoice|client|owes me|owe me|unpaid|freelanc|contractor|net ?30|net ?60|hasn't paid|hasnt paid|not paid me|payment terms)\b/i;
const ORDER_RE = /\b(order|ordered|package|parcel|delivered|delivery|arrived|damaged|broken|defective|wrong item|missing items?|not as described|seller|bought|purchased|restaurant|overcharged|marketplace)\b/i;
const SUB_RE = /\b(subscription|subscribed|renew|renewal|charged|charge|refund|membership|cancel(?:led)? my|cancel|unsubscribe|trial)\b/i;

function classify(text: string): ClaimType | undefined {
  const flightNo = parseFlightNumber(text);
  if (ACCOMMODATION_RE.test(text) && !flightNo && !/\b(flight|airline|plane|boarding)\b/i.test(text)) return "subscription";
  if (FLIGHT_RE.test(text)) return "flight";
  if (findMerchant(text)) return "subscription";
  if (flightNo && (parseRoute(text).from || parseDelayMinutes(text) || /cancel/i.test(text))) return "flight";
  if (findMerchant(text)) return "subscription";
  if (/\b(delayed|delay)\b/i.test(text) && !INVOICE_RE.test(text) && !ORDER_RE.test(text)) return "flight";
  if (INVOICE_RE.test(text)) return "invoice";
  if (SUB_RE.test(text) || ORDER_RE.test(text)) return "subscription";
  return undefined;
}

interface LlmExtraction {
  type?: ClaimType | "other" | null;
  flightNumber?: string | null;
  date?: string | null;
  from?: string | null;
  to?: string | null;
  delayHours?: number | null;
  cancelled?: boolean | null;
  extraordinary?: boolean | null;
  client?: string | null;
  amount?: number | null;
  currency?: string | null;
  dueDate?: string | null;
  daysOverdue?: number | null;
  invoiceNumber?: string | null;
  merchant?: string | null;
  reason?: string | null;
  name?: string | null;
}

async function llmExtract(text: string, history: { role: "user" | "assistant"; content: string }[]): Promise<LlmExtraction | null> {
  if (!llmEnabled()) return null;
  const today = new Date().toISOString().slice(0, 10);
  const system = `You extract structured facts for Recoup, an agent that recovers money people are owed. Today is ${today}.
Return ONLY a JSON object with any of these keys you can fill from the latest user message (use null when unknown):
type ("flight" = delayed, cancelled or overbooked flight; "invoice" = a client or customer hasn't paid the user for work or services, including freelance jobs; "subscription" = the user wants money back from a company: subscriptions, dating apps, online orders, marketplaces, restaurants and food delivery, hotels, Airbnb and other accommodation bookings; "other" only if none fit), flightNumber (e.g. "FR1234"), date (YYYY-MM-DD flight date), from (IATA code), to (IATA code), delayHours (arrival delay, number), cancelled (bool), extraordinary (bool, true only if user says weather/ATC strike/security caused it),
client, amount (number), currency (ISO code, e.g. "USD", "EUR", "GBP", "CAD", "INR", "NGN"), dueDate (YYYY-MM-DD), daysOverdue (number), invoiceNumber, merchant (company name, only if the user names it; never guess), reason (short reason for refund), name (user's full name if given).
Merchants Recoup knows: ${MERCHANTS.map((m) => m.name).join(", ")}.`;
  const out = await complete(system, [...history.slice(-6), { role: "user", content: text }], { maxTokens: 300 });
  return parseJsonLoose<LlmExtraction>(out);
}

function mergeFields(state: EngineState, text: string, llm: LlmExtraction | null) {
  const f = state.fields;
  const set = (k: string, v: unknown) => {
    if (v === undefined || v === null || v === "") return;
    f[k] = String(v);
  };
  const type = state.type;
  if (type === "flight") {
    set("flightNumber", parseFlightNumber(text) ?? llm?.flightNumber?.replace(/\s+/g, "").toUpperCase());
    const date = parseDate(text) ?? llm?.date;
    if (date && f.date && date !== f.date) {
      for (const k of ["lookedUp", "verified", "conflict", "liveDelayMinutes", "scheduledArrival", "actualArrival"]) delete f[k];
    }
    set("date", date);
    if (date) {
      if (/\b20\d{2}\b|\b(yesterday|today)\b/i.test(text)) delete f.dateAssumed;
      else f.dateAssumed = "true";
    }
    if (/\bwrong date\b/i.test(text) && f.conflict !== "pending") {
      for (const k of ["date", "dateAssumed", "lookedUp", "verified", "conflict", "liveDelayMinutes", "scheduledArrival", "actualArrival"]) delete f[k];
    }
    const route = parseRoute(text);
    set("from", route.from ?? findAirport(llm?.from ?? undefined)?.iata);
    set("to", route.to ?? findAirport(llm?.to ?? undefined)?.iata);
    let delay = parseDelayMinutes(text) ?? (llm?.delayHours != null ? Math.round(llm.delayHours * 60) : undefined);
    if (f.conflict === "pending") {
      if (/\bwrong date\b/i.test(text)) {
        for (const k of ["date", "lookedUp", "verified", "conflict", "liveDelayMinutes", "scheduledArrival", "actualArrival"]) delete f[k];
      } else if (/\b(use (the )?live|live data|data is right|it was on time)\b/i.test(text)) {
        f.conflict = "live";
        delay = undefined;
      } else if (delay != null || /\b(my (delay|time)|i'?m sure|use mine|keep mine)\b/i.test(text)) {
        f.conflict = "user";
        delay ??= Number(f.reportedDelayMinutes);
      }
    }
    set("delayMinutes", delay);
    set("reportedDelayMinutes", delay);
    if (/cancel/i.test(text) || llm?.cancelled) f.cancelled = "true";
    if (/\b(weather|storm|snow|fog|atc|air traffic|strike by air traffic|security alert)\b/i.test(text) || llm?.extraordinary) f.extraordinary = "true";
    if (/\b(no|not|wasn'?t|nothing)\b.*\b(weather|strike)\b/i.test(text)) delete f.extraordinary;
  } else if (type === "invoice") {
    const money = parseMoney(text);
    set("amount", money?.amount ?? llm?.amount);
    set("currency", money?.currency ?? llm?.currency);
    const overdue = parseDaysOverdue(text) ?? llm?.daysOverdue;
    if (overdue != null) {
      const d = new Date();
      d.setUTCDate(d.getUTCDate() - overdue);
      set("dueDate", d.toISOString().slice(0, 10));
    } else {
      set("dueDate", llm?.dueDate ?? (/\bdue\b/i.test(text) ? parseDate(text) : undefined));
    }
    const client = text.match(/(?:client|customer|company)\s+(?:called\s+|named\s+)?([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*)*)/)?.[1]
      ?? text.match(/^([A-Z][\w&.'-]*(?:\s+[A-Z][\w&.'-]*)*)\s+(?:owes|hasn't|hasnt|has not|won't)/)?.[1];
    set("client", client ?? llm?.client);
    set("invoiceNumber", text.match(/\binv(?:oice)?\s*(?:#|no\.?|number)?\s*([A-Z]*\d[A-Z0-9-]*)\b/i)?.[1] ?? llm?.invoiceNumber);
    const place = jurisdictionFromText(text);
    if (place) f.jurisdiction = place;
  } else if (type === "subscription") {
    const named = llm?.merchant && text.toLowerCase().includes(llm.merchant.toLowerCase().split(/\s+/)[0]) ? llm.merchant : undefined;
    const m = findMerchant(text) ?? (named ? findMerchant(named) : undefined);
    if (m) {
      f.merchant = m.id;
      delete f.merchantName;
    } else {
      const short = f.awaitingMerchant && /^[\w+&.' -]{2,30}$/.test(text.trim()) && text.trim().split(/\s+/).length <= 3 ? text.trim() : undefined;
      set("merchantName", extractMerchantName(text) ?? named ?? short);
    }
    const orderNo = text.match(/\b(?:order|booking|reservation|confirmation|itinerary)\s*(?:number|no\.?|#|id|ref(?:erence)?|code)?\s*(?:is|:)?\s*#?([A-Z0-9][A-Z0-9-]{4,30})/i)?.[1];
    if (orderNo && /\d/.test(orderNo)) f.orderNumber = orderNo;
    const cat = m?.category ?? (f.merchant ? categoryOf(resolveMerchant(f)) : undefined) ?? categoryFromText(text) ?? (f.category as string | undefined);
    if (cat) f.category = cat;
    if ((!cat || cat === "subscription") && /\b(cancel|unsubscribe)\b/i.test(text)) f.wantsCancel = "true";
    const money = parseMoney(text);
    set("amount", money?.amount ?? llm?.amount);
    set("currency", money?.currency ?? llm?.currency);
    set("chargeDate", parseDate(text));
    const stayReason = f.category === "accommodation" ? accommodationReason(text) : undefined;
    if (stayReason) f.reason = stayReason;
    else if (/after (i )?cancel/i.test(text)) f.reason = "I was charged after cancelling my subscription";
    else if (/(didn'?t|did not|never) (use|watch|open|log)/i.test(text)) f.reason = "I have not used the service since this charge";
    else if (/(forgot|auto.?renew|renewed without|didn'?t know|unexpected)/i.test(text)) f.reason = "the subscription auto-renewed without a clear reminder and I have not used it since";
    else if (/(twice|double|duplicate)/i.test(text)) f.reason = "I was charged twice for the same period";
    else if (f.category === "freelance" && /\b(paid|pay|release|released|approve|approved)\b/i.test(text)) f.reason = "the client has not paid for work I delivered as agreed";
    else if (/(never|didn'?t|did not|hasn'?t|has not) (arrive|arrived|come|came|get delivered|been delivered|show(?:ed)? up)|not (been )?delivered|never (got|received) (it|my|the)/i.test(text)) f.reason = "my order never arrived";
    else if (/\b(damaged|broken|defective|faulty|smashed|spoiled|cold)\b/i.test(text)) f.reason = "the item arrived damaged or faulty";
    else if (/wrong (item|order|size|colou?r|food|meal)|not as described|fake|counterfeit/i.test(text)) f.reason = "I received the wrong item, or it was not as described";
    else if (/\bmissing\b/i.test(text)) f.reason = "items were missing from my order";
    else if (/overcharg|charged (me )?(more|extra)|hidden fee|service charge/i.test(text)) f.reason = "I was charged more than the agreed price";
    else set("reason", llm?.reason);
  }
  set("name", text.match(/\bmy name is ([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/)?.[1] ?? llm?.name);
}

function accommodationReason(text: string): string | undefined {
  if (/\bdeposit\b/i.test(text)) return "my security deposit has not been returned";
  if (/\b(overbook|over-book|no rooms?|gave away|turned away|didn'?t have (a|my) room|room wasn'?t available)/i.test(text)) return "the property did not honour my confirmed reservation";
  if (/\b(host|hotel|property|they) (cancel|canceled|cancelled)|cancel(?:led|ed)? (on me|by the (host|hotel|property))/i.test(text)) return "the property cancelled my confirmed booking";
  if (/\b(dirty|filthy|bed ?bugs?|cockroach(es)?|mould|mold|no (hot )?water|no heating|no a\/?c|broken|unsafe|smell|not as (described|advertised|pictured)|different from the (listing|photos)|couldn'?t (get in|check in)|locked out|no key)\b/i.test(text)) return "the accommodation was not as described and not fit to stay in";
  if (/\b(free cancellation|refundable|cancel(?:led|ed)? (my|the) (booking|reservation|stay)|i cancel)/i.test(text)) return "I cancelled within the free-cancellation period and have not been refunded";
  if (/\b(charged (me )?(twice|more|extra)|overcharg|resort fee|hidden fee|extra fee|cleaning fee)/i.test(text)) return "I was charged more than the price I agreed to at booking";
  return undefined;
}

function card(
  state: EngineState,
  type: ClaimType,
  status: ClaimStatus,
  data: Partial<ClaimCard>,
): ClaimCard {
  const claimId = state.claimId ?? newClaimId(type);
  state.claimId = claimId;
  const actions: ClaimAction[] = [];
  const sel = (action: string) => ({ action, claim_id: claimId });
  if (status === "eligible") actions.push({ label: "Draft my claim letter", primary: true, selection: sel("draft_letter") });
  if (status === "drafted") actions.push({ label: canEmailThirdParties() ? (type === "flight" ? "File with the airline" : "Send it") : "Email me the claim pack", primary: true, selection: sel("file_claim") });
  if (status === "filed") actions.push({ label: "I got paid", primary: true, selection: sel("mark_paid") });
  if (status === "filed" && !data.escalated) actions.push({ label: "They refused or didn't reply", selection: sel("escalate") });
  actions.push({ label: "Start a new claim", selection: sel("new_claim") });
  const c: ClaimCard = {
    title: "", subtitle: "", amountUsd: null, amountLocal: null, legalBasis: null, deadline: null,
    evidence: [], letter: null, recipient: null,
    ...data,
    claimId, type, status, steps: steps(status), actions,
  };
  if (c.escalated && status === "filed") c.steps[3].done = true;
  state.card = c;
  return c;
}

function niceDate(d: string): string {
  const t = Date.parse(`${d}T00:00:00Z`);
  return Number.isNaN(t) ? d : new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function clock(ts: string): string {
  return ts.match(/\d{2}:\d{2}/)?.[0] ?? ts;
}

function duration(min: number): string {
  if (min < 60) return `${Math.round(min)} min`;
  const h = Math.round((min / 60) * 10) / 10;
  return `${h} hour${h === 1 ? "" : "s"}`;
}

async function handleFlight(state: EngineState): Promise<Omit<EngineResponse, "state">> {
  const f = state.fields;
  if (!f.flightNumber || !f.date) {
    const need = [!f.flightNumber && "the flight number (e.g. FR1234)", !f.date && "the date you flew, with the year"].filter(Boolean).join(" and ");
    return { reply: `Let's check your flight. What's ${need}?`, card: null, suggestions: ["FR1234 on 2026-11-03", "BA117 yesterday"] };
  }

  let source = "your description";
  if (!f.airline) { const name = carrierName(f.flightNumber); if (name) f.airline = name; }
  if (!f.lookedUp) {
    f.lookedUp = "true";
    const rec = await lookupFlight(f.flightNumber, f.date);
    if (rec) {
      const confirmed = rec.cancelled || rec.arrivalDelayMinutes != null;
      source = confirmed ? "live flight data" : "live route";
      f.verified = confirmed ? "true" : "route";
      if (rec.from) { f.from = rec.from.iata; AIRPORTS[rec.from.iata] ??= rec.from; }
      if (rec.to) { f.to = rec.to.iata; AIRPORTS[rec.to.iata] ??= rec.to; }
      if (rec.airline) f.airline = rec.airline;
      if (rec.cancelled) f.cancelled = "true";
      if (rec.scheduledArrival) f.scheduledArrival = rec.scheduledArrival;
      if (rec.actualArrival) f.actualArrival = rec.actualArrival;
      if (rec.arrivalDelayMinutes != null) {
        const live = Math.max(0, rec.arrivalDelayMinutes);
        const reported = f.reportedDelayMinutes ? Number(f.reportedDelayMinutes) : null;
        f.liveDelayMinutes = String(live);
        if (!rec.cancelled && reported != null && reported - live >= 60) f.conflict = "pending";
        else f.delayMinutes = String(live);
      }
      if (rec.distanceKm) f.distanceKm = String(rec.distanceKm);
    }
  } else if (f.verified) {
    source = f.verified === "true" ? "live flight data" : "live route";
  }

  if (f.conflict === "pending") {
    const reported = Number(f.reportedDelayMinutes);
    const live = Number(f.liveDelayMinutes);
    const times = f.scheduledArrival && f.actualArrival
      ? ` (scheduled ${clock(f.scheduledArrival)}, landed ${clock(f.actualArrival)} UTC)`
      : "";
    return {
      reply: `You said ${f.flightNumber} on ${niceDate(f.date)} arrived ${duration(reported)} late. Live flight data shows it ${live < 15 ? "arrived on time" : `arrived ${duration(live)} late`}${times}. Which is right?`,
      card: null,
      suggestions: ["Use the live data", `It was ${duration(reported)} late`, "Wrong date"],
    };
  }
  if (f.conflict === "live" && f.liveDelayMinutes) {
    f.delayMinutes = f.liveDelayMinutes;
    source = "live flight data";
  }
  if (f.conflict === "user") source = "your delay";

  const from = findAirport(f.from);
  const to = findAirport(f.to);
  if (!from || !to) {
    return {
      reply: `Where did flight ${f.flightNumber} fly from and to? Airport codes work best (e.g. DUB to BCN).`,
      card: null,
      suggestions: ["DUB to BCN", "LHR to JFK"],
    };
  }
  f.fromCity = from.city;
  f.toCity = to.city;
  if (!f.delayMinutes && f.cancelled !== "true") {
    return {
      reply: `How late did ${f.flightNumber} arrive in ${to.city}? Or was it cancelled?`,
      card: null,
      suggestions: ["About 4 hours late", "It was cancelled", "2 hours late"],
    };
  }

  const a = assessFlight({
    flightNumber: f.flightNumber,
    date: f.date,
    from,
    to,
    arrivalDelayMinutes: f.delayMinutes ? Number(f.delayMinutes) : null,
    cancelled: f.cancelled === "true",
    extraordinary: f.extraordinary === "true",
    distanceOverrideKm: f.distanceKm ? Number(f.distanceKm) : null,
  });

  const evidence = [
    { label: "Flight", value: `${f.flightNumber}${f.airline ? ` · ${f.airline}` : ""}` },
    { label: "Route", value: `${from.city} (${from.iata}) → ${to.city} (${to.iata})` },
    { label: "Date", value: niceDate(f.date) },
    { label: f.cancelled === "true" ? "Status" : "Arrival delay", value: f.cancelled === "true" ? "Cancelled" : `${(Number(f.delayMinutes) / 60).toFixed(1)} hours` },
    ...(source === "live flight data" && f.scheduledArrival && f.actualArrival && f.cancelled !== "true"
      ? [{ label: "Arrival (UTC)", value: `Scheduled ${clock(f.scheduledArrival)} · landed ${clock(f.actualArrival)}` }]
      : []),
    { label: "Distance", value: `${a.distanceKm?.toLocaleString("en-US")} km` },
    {
      label: "Source",
      value:
        source === "live flight data"
          ? "Verified with live flight data"
          : source === "live route"
            ? `Flight found in live data · ${f.cancelled === "true" ? "cancellation" : "delay"} reported by you`
            : source === "your delay"
              ? `Delay reported by you · live data showed ${Number(f.liveDelayMinutes) < 15 ? "on time" : duration(Number(f.liveDelayMinutes))}`
              : "Reported by you",
    },
  ];

  f.regime = a.regime ?? "";
  const dateNote = f.dateAssumed ? ` I read the date as ${niceDate(f.date)}. If it was a different year, tap Wrong date.` : "";
  const withDateCheck = (s: string[]) => (f.dateAssumed ? [...s, "Wrong date"] : s);
  if (!a.eligible) {
    const c = card(state, "flight", "not_eligible", {
      title: "Not eligible for compensation",
      subtitle: a.reason,
      legalBasis: a.legalBasis || null,
      evidence,
    });
    return { reply: a.reason + dateNote, card: c, suggestions: withDateCheck(START_SUGGESTIONS.slice(1)) };
  }

  const recipient = `${f.airline ?? "Airline"} customer relations`;
  if (a.kind !== "fixed") {
    const refund = a.kind === "refund";
    const c = card(state, "flight", "eligible", {
      title: refund ? "You're owed a full refund" : "Claim your delay costs back",
      subtitle: a.reason,
      legalBasis: a.legalBasis,
      deadline: a.deadline,
      evidence,
      recipient,
    });
    return {
      reply: `${f.flightNumber} qualifies under ${a.law}. ${a.reason}${a.deadline ? ` Claim by ${a.deadline}.` : ""}${dateNote} Want me to draft the claim letter?`,
      card: c,
      suggestions: withDateCheck(["Draft my claim letter"]),
    };
  }

  const local = formatMoney(a.amount!, a.currency!);
  const c = card(state, "flight", "eligible", {
    title: `You're owed ${usd(a.amountUsd!)}`,
    subtitle: `${local} under ${a.law}, per passenger`,
    amountUsd: a.amountUsd,
    amountLocal: local,
    legalBasis: a.legalBasis,
    deadline: a.deadline,
    evidence,
    recipient,
  });
  f.amount = String(a.amount);
  f.currency = a.currency!;
  return {
    reply: `Good news: ${f.flightNumber} qualifies. You're owed about ${usd(a.amountUsd!)} (${local} under ${a.law}).${a.deadline ? ` You have until ${a.deadline} to claim.` : ""}${source === "your delay" ? " Live data didn't show this delay, so keep proof like a delay email or boarding pass." : ""}${dateNote} Want me to draft the claim letter?`,
    card: c,
    suggestions: withDateCheck(["Draft my claim letter"]),
  };
}

function handleInvoice(state: EngineState): Omit<EngineResponse, "state"> {
  const f = state.fields;
  if (!f.amount) {
    return { reply: "How much are you owed, and who's the client?", card: null, suggestions: ["$2,400 from Acme Studio", "£1,800 from Northwind Ltd"] };
  }
  if (!f.dueDate) {
    return { reply: "When was the invoice due? (e.g. \"30 days overdue\" or \"due Oct 15\")", card: null, suggestions: ["30 days overdue", "Due on Oct 15"] };
  }
  const currency = f.currency || "USD";
  const jurisdiction = invoiceJurisdiction(f.jurisdiction, currency);
  const a = assessInvoice({ amount: Number(f.amount), currency, dueDate: f.dueDate, jurisdiction });
  const extra = a.total - a.principal;
  const c = card(state, "invoice", "eligible", {
    title: `Recover ${formatMoney(a.total, currency)}`,
    subtitle: `${f.client ? `${f.client} · ` : ""}${a.daysOverdue} days overdue${extra > 0 ? ` · includes ${formatMoney(Math.round(extra * 100) / 100, currency)} in late fees and interest` : ""}`,
    amountUsd: a.totalUsd,
    amountLocal: formatMoney(a.total, currency),
    legalBasis: a.legalBasis,
    deadline: a.schedule[a.schedule.length - 1].date,
    evidence: [
      { label: "Client", value: f.client || "Not given yet" },
      { label: "Invoice", value: `${f.invoiceNumber ? `#${f.invoiceNumber} · ` : ""}${formatMoney(a.principal, currency)}` },
      { label: "Due date", value: f.dueDate },
      ...a.schedule.map((s) => ({ label: s.date, value: s.action })),
    ],
    recipient: f.client || "Client",
  });
  return {
    reply: `${f.client ?? "Your client"} owes you ${formatMoney(a.principal, currency)}${extra > 0 ? `, and with statutory interest and fees it's now ${formatMoney(a.total, currency)}` : ""}. I've set up a 5-step reminder plan that escalates to a formal demand. Want me to draft the first letter?`,
    card: c,
    suggestions: ["Draft my claim letter"],
  };
}

function handleSubscription(state: EngineState): Omit<EngineResponse, "state"> {
  const f = state.fields;
  const m = resolveMerchant(f);
  if (!m) {
    f.awaitingMerchant = "true";
    return {
      reply: f.category === "accommodation"
        ? "Which hotel or booking site was it? Any works: Booking.com, Airbnb, Expedia, a hotel you booked directly and more."
        : f.category === "order"
        ? "Which store or marketplace was it? Any shop works: Amazon, eBay, Jumia, Temu, a local store and more."
        : f.category === "food"
          ? "Which restaurant or delivery app was it?"
          : "Which company charged you? Any company works: streaming, apps, dating apps, gyms, shops and more.",
      card: null,
      suggestions: f.category === "accommodation" ? ["Booking.com", "Airbnb", "Expedia", "Hotels.com"] : f.category === "order" ? ["Amazon", "Jumia", "eBay", "Temu"] : f.category === "food" ? ["Uber Eats", "DoorDash", "Chowdeck", "Glovo"] : ["Netflix", "Tinder", "ChatGPT Plus", "My gym"],
    };
  }
  delete f.awaitingMerchant;
  const cancelFirst = f.wantsCancel === "true" && !/after cancelling/.test(f.reason ?? "");
  const amountUsd = f.amount ? toUsd(Number(f.amount), f.currency || "USD") : null;
  const amountLocal = f.amount ? formatMoney(Number(f.amount), f.currency || "USD") : null;
  const odds = { high: "High", medium: "Medium", low: "Low" }[m.odds];
  const cat = categoryOf(m);
  const freelance = cat === "freelance";
  const c = card(state, "subscription", "eligible", {
    subtype: cat,
    title: freelance
      ? amountLocal ? `Recover ${amountLocal} through ${m.name}` : `Get paid through ${m.name}`
      : amountLocal ? `Get ${amountLocal} back from ${m.name}` : cancelFirst ? `Cancel ${m.name} and get a refund` : `Refund from ${m.name}`,
    subtitle: `Chance of success: ${odds}`,
    amountUsd,
    amountLocal,
    legalBasis: m.policy,
    evidence: [
      { label: freelance ? "Platform" : cat === "order" ? "Store" : cat === "food" ? "Restaurant / app" : cat === "accommodation" ? "Hotel / booking site" : "Merchant", value: m.name },
      ...(cancelFirst ? [{ label: "How to cancel", value: m.cancel }] : []),
      { label: "Where to send", value: m.channel },
      { label: "Strategy", value: m.tip },
    ],
    recipient: m.name,
  });
  return {
    reply: cancelFirst
      ? `To cancel ${m.name}: ${m.cancel.replace(/\.$/, "")}. ${m.policy} Your chance of a refund is ${odds.toLowerCase()}. Want me to draft the cancellation and refund request?`
      : `${m.policy} Your chance of success is ${odds.toLowerCase()}. Want me to draft the ${freelance ? "payment request to your client" : "refund request"}?`,
    card: c,
    suggestions: ["Draft my claim letter"],
  };
}

function parseSelection(message: string): Record<string, string> | null {
  const s = message.trim();
  if (s.startsWith("{") && s.endsWith("}")) {
    try {
      const d = JSON.parse(s);
      if (d && typeof d === "object" && typeof d.action === "string") {
        const alias: Record<string, string> = { draft: "draft_letter", file: "file_claim", paid: "mark_paid", new: "new_claim", refused: "escalate" };
        return { ...d, action: alias[d.action] ?? d.action };
      }
    } catch {}
  }
  const t = s.toLowerCase();
  if (/\b(draft|write)\b.*\b(letter|claim|request|email)\b/.test(t) || t === "yes" || t === "yes please") return { action: "draft_letter" };
  if (/\b(file|send)\b.*\b(it|claim|airline|letter|now)\b/.test(t)) return { action: "file_claim" };
  if (/\b(refused|rejected|denied|declined|said no|turned (me|it|us) down|no (reply|response|answer)|(didn'?t|did not|haven'?t|have not|hasn'?t|has not|won'?t|will not) (reply|respond|answer|refund|pay)|ignor(ed|ing)|escalate)\b/.test(t)) return { action: "escalate", reason: /\b(refused|rejected|denied|declined|said no|turned|won'?t|will not)\b/.test(t) ? "refused" : "no_reply" };
  if (/\b(got paid|(was|been|they|airline|client|merchant|it|has|have) paid|paid (me|us|out|in full)|money (arrived|came)|refund(ed)? (arrived|received|came)|received (the |my )?(money|payment|refund|compensation)|mark (as )?paid)\b/.test(t)) return { action: "mark_paid" };
  if (/\b(new claim|start over|another claim|check another)\b/.test(t)) return { action: "new_claim" };
  return null;
}

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;

async function fileClaim(state: EngineState): Promise<Omit<EngineResponse, "state">> {
  const prev = state.card!;
  const followUp = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  const user = state.fields.email;
  const counterparty = state.fields.recipientEmail;
  let sentNote = "";
  if (user && prev.letter) {
    const direct = Boolean(counterparty && canEmailThirdParties());
    const howTo = prev.type === "flight"
      ? `Submit this letter through ${state.fields.airline ?? "the airline"}'s official compensation or refund form, or email it to their customer relations team. Attach your boarding pass and booking confirmation.`
      : prev.type === "subscription"
        ? state.fields.category === "freelance"
          ? "Send this to your client through the platform's messages, so it's on record."
          : state.fields.category === "accommodation"
            ? "Send this through the booking's Help page or messages, or email it to the hotel, so it's on record. Attach your confirmation and any photos."
            : "Paste this into the merchant's support chat or email it to their support address."
        : "Email this to your client from your own account.";
    const files = JSON.parse(state.fields.attachments || "[]") as { path: string; name: string }[];
    const links = await evidenceLinks(files.map((a) => a.path), 7 * 86400);
    const attachments = links.map((l) => ({ filename: files.find((a) => a.path === l.path)?.name ?? "evidence", path: l.url }));
    const result = await sendEmail({
      attachments,
      to: direct ? [counterparty!] : [user],
      cc: direct ? [user] : undefined,
      replyTo: user,
      subject: `${prev.title} · claim ${prev.claimId}`,
      text: direct
        ? prev.letter
        : `Your Recoup claim is ready.\n\n${howTo}\n\nRecoup will remind you on ${followUp} if there's no reply.\n\n---\n\n${prev.letter}`,
    });
    if (!result.ok) {
      console.warn(`claim email failed: ${result.error}`);
      state.fields.emailFailed = "true";
    } else sentNote = direct ? `Sent to ${counterparty} with you in copy. ` : `Sent the claim pack to ${user}, with how to submit it. `;
    state.fields.sentAt = new Date().toISOString();
  }
  const failNote = state.fields.emailFailed === "true" ? "I couldn't email the claim pack just now. Tap Download claim pack on the card to save it, then send the letter yourself with Send from my email. " : "";
  delete state.fields.emailFailed;
  const c = card(state, prev.type, "filed", {
    ...prev,
    evidence: user && sentNote ? [...prev.evidence, { label: "Emailed", value: user }] : prev.evidence,
    submittedBy: sentNote.startsWith("Sent to ") ? "recoup" : "you",
  });
  return {
    reply: sentNote && !sentNote.startsWith("Sent to ")
      ? `${sentNote}Submit it to ${c.recipient === "Client" ? "your client" : c.recipient} using the steps in that email. I'll remind you on ${followUp} if there's no reply. Track it in your dashboard.`
      : `${failNote}${sentNote}Filed. I'll follow up with ${c.recipient} on ${followUp} if there's no reply, and escalate after that. Track it in your dashboard.`,
    card: c,
    suggestions: ["Start a new claim"],
  };
}

async function escalate(state: EngineState, reason?: string): Promise<Omit<EngineResponse, "state">> {
  const prev = state.card!;
  if (prev.escalated) {
    return { reply: "This claim is already escalated. Tell me when you get paid.", card: prev, suggestions: ["I got paid"] };
  }
  state.fields.escalationReason = reason === "refused" ? "refused" : "no_reply";
  const e = buildEscalation(prev, state.fields);
  let note = "";
  if (state.fields.email && emailConfigured()) {
    const r = await sendEmail({
      to: [state.fields.email],
      subject: `${e.title} · claim ${prev.claimId}`,
      text: `Your Recoup escalation is ready.\n\n${e.howTo}\n\n---\n\n${e.letter}`,
    });
    if (r.ok) note = ` I've emailed it to ${state.fields.email}.`;
  }
  const c = card(state, prev.type, "filed", {
    ...prev,
    title: e.title,
    letter: e.letter,
    recipient: e.recipient,
    escalated: true,
    submittedBy: "you",
    links: claimLinks(prev.type, state.fields, e.letter, prev.type === "subscription" && state.fields.category !== "freelance" ? "bank" : prev.type === "flight" ? e.recipient : undefined),
    evidence: [...prev.evidence.filter((x) => x.label !== "Escalation"), ...e.evidence],
  });
  const start = state.fields.escalationReason === "refused" ? "A refusal isn't the end." : "No reply in 14 days means it's time to escalate.";
  return {
    reply: `${start} Here's the next step: a letter to ${e.recipient === "Client" ? "your client" : e.recipient.replace(/^Your /, "your ")}. ${e.howTo}${note}`,
    card: c,
    suggestions: ["I got paid"],
  };
}

const search = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;
const AIRLINE_FORMS: Record<string, string> = {
  "British Airways": "https://www.britishairways.com/content/information/delays-and-disruption/compensation",
};

function mailtoLink(letter: string, to?: string) {
  const [first, ...rest] = letter.split("\n");
  const subject = first.replace(/^Subject:\s*/, "");
  return `mailto:${to ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(rest.join("\n").trim())}`;
}

function claimLinks(type: ClaimType, f: Record<string, string>, letter: string, target?: string): { label: string; href: string }[] {
  const links = [{ label: "Send from my email", href: mailtoLink(letter, type === "subscription" && target === "bank" ? undefined : f.recipientEmail) }];
  if (target === "bank") return links;
  if (target) return [{ label: "Find the complaint form", href: search(`${target} passenger complaint form`) }, ...links];
  if (type === "flight") {
    const airline = f.airline;
    if (airline) links.unshift({ label: `${AIRLINE_FORMS[airline] ? "Open" : "Find"} ${airline}${airline.endsWith("s") ? "'" : "'s"} claim form`, href: AIRLINE_FORMS[airline] ?? search(`${airline} compensation claim form`) });
  } else if (type === "subscription") {
    const m = resolveMerchant(f);
    const domain = m?.channel.match(/\b((?:[a-z0-9-]+\.)+(?:com|ie|co\.uk)(?:\/[\w/-]*)?)/i)?.[1];
    if (m && domain && m.id !== "gym") links.unshift({ label: `Open ${m.name.split(" (")[0]} support`, href: `https://${domain}` });
    else if (m && !MERCHANTS.includes(m)) links.unshift({ label: `Find ${m.name} support`, href: search(`${m.name} customer support refund`) });
  }
  return links;
}

function draft(state: EngineState): Omit<EngineResponse, "state"> | null {
  const c = state.card;
  if (!c || c.status !== "eligible") return null;
  const f = state.fields;
  let letter = "";
  if (c.type === "flight") {
    const from = findAirport(f.from)!;
    const to = findAirport(f.to)!;
    const a = assessFlight({
      flightNumber: f.flightNumber, date: f.date, from, to,
      arrivalDelayMinutes: f.delayMinutes ? Number(f.delayMinutes) : null,
      cancelled: f.cancelled === "true",
      distanceOverrideKm: f.distanceKm ? Number(f.distanceKm) : null,
    });
    letter = flightLetter(f, a);
  } else if (c.type === "invoice") {
    const currency = f.currency || "USD";
    const jurisdiction = invoiceJurisdiction(f.jurisdiction, currency);
    const a = assessInvoice({ amount: Number(f.amount), currency, dueDate: f.dueDate, jurisdiction });
    letter = invoiceLetter(f, a, a.daysOverdue >= 21 ? "demand" : "reminder");
  } else {
    const m = resolveMerchant(f)!;
    const cat = categoryOf(m);
    if ((cat === "order" || cat === "food" || cat === "accommodation") && !f.orderNumber && !f.askedOrder) {
      f.askedOrder = "true";
      f.pending = "order";
      return {
        reply: cat === "accommodation"
          ? `What's the booking reference or confirmation number? It's in your ${m.name} confirmation email or app. If you don't have it, tap Skip.`
          : `What's the order number? It's in your ${m.name} order confirmation or app. If you don't have it, tap Skip.`,
        card: c,
        suggestions: ["Skip"],
      };
    }
    letter = subscriptionLetter(f, m);
  }
  const refLabel = f.category === "accommodation" ? "Booking reference" : "Order number";
  const extra = f.orderNumber && !c.evidence.some((e) => e.label === refLabel) ? [{ label: refLabel, value: f.orderNumber }] : [];
  const next = card(state, c.type, "drafted", { ...c, evidence: [...c.evidence, ...extra], letter, links: claimLinks(c.type, f, letter) });
  return {
    reply: `Here's your letter, ready to send to ${c.recipient === "Client" ? "your client" : c.recipient}. Add your name and check the details. Then send it from your own email or the official form in one tap, and I'll track the deadlines.`,
    card: next,
    suggestions: ["File it now"],
  };
}

export async function runEngine(req: EngineRequest): Promise<EngineResponse> {
  const state: EngineState = req.state ? structuredClone(req.state) : { fields: {} };
  state.fields ??= {};
  const text = req.message.trim();
  const sel = parseSelection(text);

  if (sel?.action === "new_claim") {
    return { reply: "Sure. What are you owed money for?", card: null, state: { fields: {} }, suggestions: START_SUGGESTIONS };
  }
  if (sel?.action === "attach" && state.card && state.claimId) {
    const prefix = `${state.claimId.toUpperCase()}/`;
    let incoming: { path: string; name: string }[] = [];
    try {
      incoming = (JSON.parse(String(sel.files ?? "[]")) as { path: string; name: string }[]).filter(
        (a) => typeof a?.path === "string" && a.path.startsWith(prefix) && /^[\w-]+\/[0-9a-f-]{36}\.\w{1,5}$/.test(a.path),
      );
    } catch {}
    if (incoming.length) {
      const all = [...(JSON.parse(state.fields.attachments || "[]") as { path: string; name: string }[]), ...incoming].slice(0, 10);
      state.fields.attachments = JSON.stringify(all);
      const evidence = [...state.card.evidence.filter((e) => e.label !== "Attached"), { label: "Attached", value: all.map((a) => a.name).join(", ") }];
      state.card = { ...state.card, evidence };
      return {
        reply: `Added ${incoming.map((a) => a.name).join(", ")} to your claim. ${state.card.status === "filed" ? "Keep it ready in case they ask for proof." : "It will go out with your claim pack."}`,
        card: state.card,
        state,
        suggestions: [],
      };
    }
  }
  if (state.fields.pending === "order" && state.card?.status === "eligible" && (!sel || sel.action === "draft_letter")) {
    delete state.fields.pending;
    const no = [...text.matchAll(/[A-Z0-9][A-Z0-9-]{3,30}/gi)].map((x) => x[0]).find((x) => /\d/.test(x));
    if (no && !sel) state.fields.orderNumber = no;
    const r = draft(state);
    if (r) return { ...r, state };
  }
  if (sel?.action === "draft_letter") {
    const r = draft(state);
    if (r) return { ...r, state };
  }
  const emailInText = text.match(EMAIL_RE)?.[0];
  if (state.card?.status === "drafted" && (sel?.action === "file_claim" || (state.fields.pending === "file" && emailInText))) {
    if (emailInText) {
      state.fields.email = emailInText.toLowerCase();
      state.fields.consentAt = new Date().toISOString();
    }
    if (emailConfigured() && !state.fields.email) {
      state.fields.pending = "file";
      return {
        reply: canEmailThirdParties()
          ? "What's your email? By sending it, you authorize Recoup to send this claim on your behalf, with you in copy. I'll track replies and deadlines for you."
          : "What's your email? I'll send you the claim pack with exactly how to submit it, then track deadlines and remind you to follow up.",
        card: state.card,
        state,
        suggestions: [],
      };
    }
    delete state.fields.pending;
    return { ...(await fileClaim(state)), state };
  }
  if (sel?.action === "escalate" && state.card?.status === "filed") {
    return { ...(await escalate(state, sel.reason)), state };
  }
  if (sel?.action === "mark_paid" && state.card?.status === "filed") {
    const c = card(state, state.card.type, "paid", { ...state.card, title: state.card.amountUsd ? `Recovered ${state.card.type !== "flight" && state.card.amountLocal ? state.card.amountLocal : usd(state.card.amountUsd)}` : "Recovered" });
    return { reply: "Congrats, money recovered! Share your win so friends can get theirs back too.", card: c, state, suggestions: ["Start a new claim"] };
  }
  if ((state.card?.status === "filed" || state.card?.status === "paid") && !sel && !classify(text)) {
    if (emailInText) state.fields.email = emailInText.toLowerCase();
    const reply = state.card.status === "paid"
      ? "This claim is closed and paid. Want to check another one?"
      : `This claim is filed${state.fields.email ? `, and updates go to ${state.fields.email}` : ""}. Tell me when you get paid, or start a new claim.`;
    return { reply, card: state.card, state, suggestions: state.card.status === "filed" ? ["I got paid", "Start a new claim"] : ["Start a new claim"] };
  }

  const history = req.history ?? [];
  const detected = classify(text);
  const newFlightNo = parseFlightNumber(text);
  const newMerchant = detected === "subscription" ? findMerchant(text)?.id : undefined;
  const switchedPurchase = detected === "subscription" && state.type === "subscription" && (
    (newMerchant && state.fields.merchant && newMerchant !== state.fields.merchant)
    || (state.fields.category === "subscription" && !!categoryFromText(text))
  );
  if (state.card && !sel && detected && (detected !== state.type || newFlightNo || switchedPurchase)) {
    state.fields = {};
    delete state.type;
    delete state.card;
    delete state.claimId;
  }
  if (!state.type || (detected && detected !== state.type && !state.card)) {
    let type = detected;
    let llm: LlmExtraction | null = null;
    if (!type) {
      llm = await llmExtract(text, history);
      if (llm?.type && llm.type !== "other") type = llm.type;
    }
    if (!type) {
      return {
        reply: "I recover money you're owed: delayed or cancelled flights, hotel and accommodation bookings, unpaid invoices, subscriptions and orders. What happened?",
        card: null,
        state,
        suggestions: START_SUGGESTIONS,
      };
    }
    if (state.type !== type) state.fields = {};
    state.type = type;
    mergeFields(state, text, llm ?? (await llmExtract(text, history)));
  } else {
    const quick = state.type === "flight" ? parseFlightNumber(text) || parseDate(text) || parseDelayMinutes(text) || /cancel/i.test(text) || parseRoute(text).from
      : state.type === "invoice" ? parseMoney(text) || parseDaysOverdue(text)
      : findMerchant(text) || extractMerchantName(text) || state.fields.awaitingMerchant;
    mergeFields(state, text, quick ? null : await llmExtract(text, history));
  }

  const out = state.type === "flight" ? await handleFlight(state)
    : state.type === "invoice" ? handleInvoice(state)
    : handleSubscription(state);
  return { ...out, state };
}

export { START_SUGGESTIONS };
