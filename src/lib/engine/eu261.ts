import { EU_EEA_CH, distanceKm, type Airport } from "./airports";
import { formatMoney, toUsd } from "./types";

const CARRIER_COUNTRY: Record<string, string> = {
  FR: "IE", EI: "IE", U2: "GB", EC: "AT", EJU: "AT", BA: "GB", VS: "GB", LS: "GB", BY: "GB",
  LH: "DE", EW: "DE", DE: "DE", AF: "FR", TO: "FR", KL: "NL", HV: "NL", IB: "ES", VY: "ES",
  UX: "ES", W6: "HU", SK: "SE", AY: "FI", TP: "PT", AZ: "IT", LX: "CH", OS: "AT", SN: "BE",
  DY: "NO", D8: "NO", LO: "PL", OK: "CZ", A3: "GR", RO: "RO", BT: "LV", FI: "IS",
};

const CLAIM_YEARS: Record<string, number> = {
  GB: 6, IE: 6, DE: 3, FR: 5, ES: 5, IT: 2, NL: 2, BE: 1, PT: 3, AT: 3, DK: 3, SE: 10,
  FI: 3, NO: 3, PL: 1, CZ: 3, GR: 5, HU: 5, CH: 10, IS: 4, RO: 3,
};

export type Regime = "EU261" | "UK261" | "APPR" | "DGCA" | "US_DOT" | "MONTREAL" | "LOCAL";

export interface FlightAssessment {
  regime: Regime | null;
  kind: "fixed" | "refund" | "costs";
  law: string;
  legalBasis: string;
  eligible: boolean;
  reason: string;
  amount: number | null;
  currency: string | null;
  amountUsd: number | null;
  distanceKm: number | null;
  deadline: string | null;
  deadlineYears: number | null;
}

const CARRIER_NAME: Record<string, string> = {
  FR: "Ryanair", EI: "Aer Lingus", U2: "easyJet", EC: "easyJet Europe", BA: "British Airways",
  VS: "Virgin Atlantic", LS: "Jet2", BY: "TUI Airways", LH: "Lufthansa", EW: "Eurowings", DE: "Condor",
  AF: "Air France", TO: "Transavia France", KL: "KLM", HV: "Transavia", IB: "Iberia", VY: "Vueling",
  UX: "Air Europa", W6: "Wizz Air", SK: "SAS", AY: "Finnair", TP: "TAP Air Portugal", AZ: "ITA Airways",
  LX: "SWISS", OS: "Austrian Airlines", SN: "Brussels Airlines", DY: "Norwegian", D8: "Norwegian",
  LO: "LOT Polish Airlines", OK: "Czech Airlines", A3: "Aegean Airlines", RO: "TAROM", BT: "airBaltic",
  FI: "Icelandair", EK: "Emirates", QR: "Qatar Airways", UA: "United Airlines", DL: "Delta Air Lines",
  AA: "American Airlines", TK: "Turkish Airlines", AC: "Air Canada", WS: "WestJet", PD: "Porter Airlines", TS: "Air Transat",
  F8: "Flair Airlines", AI: "Air India", "6E": "IndiGo", SG: "SpiceJet", QP: "Akasa Air", IX: "Air India Express",
  P4: "Air Peace", W3: "Arik Air", ET: "Ethiopian Airlines", KQ: "Kenya Airways", SA: "South African Airways",
  MS: "EgyptAir", AT: "Royal Air Maroc", WB: "RwandAir", LA: "LATAM", G3: "GOL", AD: "Azul", AV: "Avianca",
  AM: "Aeroméxico", WN: "Southwest Airlines", B6: "JetBlue", AS: "Alaska Airlines", NK: "Spirit Airlines",
  F9: "Frontier Airlines", SV: "Saudia", EY: "Etihad Airways", LY: "El Al", PK: "PIA", SQ: "Singapore Airlines",
  CX: "Cathay Pacific", NH: "ANA", JL: "Japan Airlines", KE: "Korean Air", QF: "Qantas", VA: "Virgin Australia",
  NZ: "Air New Zealand", CA: "Air China", MU: "China Eastern Airlines", CZ: "China Southern Airlines",
  PC: "Pegasus Airlines", AK: "AirAsia", CM: "Copa Airlines", AW: "Africa World Airlines", OP: "PassionAir",
};

const INDIAN_CARRIERS = new Set(["AI", "6E", "SG", "QP", "IX"]);
const SDR_USD = 1.35;
const MONTREAL_DELAY_SDR = 6303;

export function carrierName(flightNumber: string): string | undefined {
  const code = flightNumber.replace(/\s+/g, "").toUpperCase().match(/^([A-Z0-9]{2})\d/)?.[1];
  return code ? CARRIER_NAME[code] : undefined;
}

const carrierCode = (flightNumber: string) => flightNumber.replace(/\s+/g, "").toUpperCase().match(/^([A-Z0-9]{2})\d/)?.[1];

export function carrierCountry(flightNumber: string): string | undefined {
  const code = carrierCode(flightNumber);
  return code ? CARRIER_COUNTRY[code] : undefined;
}

const LOCAL_RULES: Record<string, [string, string, string]> = {
  BR: ["Brazil's ANAC Resolution 400", "ANAC Resolution 400/2016", "Brazilian airlines must give care after 1h, meals after 2h, and rebooking or a full refund after 4h."],
  NG: ["Nigeria's Civil Aviation Regulations", "Nigeria Civil Aviation Regulations, Part 19 (consumer protection)", "Nigerian rules require refreshments, rebooking or a refund for long delays and cancellations."],
  TR: ["Turkey's Air Passenger Rights Regulation", "SHY-Passenger Regulation (Turkey)", "Turkish rules require care, rebooking or a refund for long delays and cancellations."],
};

function addYears(date: string, years: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + years);
  return d.toISOString().slice(0, 10);
}

function globalAssessment(input: { flightNumber: string; date: string; from: Airport; to: Airport; arrivalDelayMinutes: number | null; cancelled: boolean }, km: number): FlightAssessment {
  const { from, to, cancelled } = input;
  const delay = input.arrivalDelayMinutes ?? 0;
  const h = (delay / 60).toFixed(1);
  const intl = from.country !== to.country;
  const code = carrierCode(input.flightNumber) ?? "";
  const base = { eligible: true, amount: null, currency: null, amountUsd: null, distanceKm: km, deadline: null, deadlineYears: null };
  const montreal = (): FlightAssessment => ({
    ...base,
    regime: "MONTREAL",
    kind: "costs",
    law: "the Montreal Convention",
    legalBasis: "Montreal Convention 1999, Art. 19 and 22",
    reason: `${from.city} → ${to.city} is an international flight, so the Montreal Convention applies: the airline must repay costs the ${cancelled ? "cancellation" : "delay"} caused you (meals, hotel, transport, missed bookings), up to ${MONTREAL_DELAY_SDR.toLocaleString("en-US")} SDR (about $${(Math.round((MONTREAL_DELAY_SDR * SDR_USD) / 100) * 100).toLocaleString("en-US")}).`,
    deadline: addYears(input.date, 2),
    deadlineYears: 2,
  });

  if (from.country === "CA" || to.country === "CA") {
    const law = "Canada's Air Passenger Protection Regulations";
    if (!cancelled && delay < 180) return { ...base, eligible: false, regime: "APPR", kind: "fixed", law, legalBasis: "APPR (SOR/2019-150), s. 19", reason: `Your arrival delay was ${h}h. Canada's APPR compensation starts at 3 hours late.` };
    const amount = cancelled || delay < 360 ? 400 : delay < 540 ? 700 : 1000;
    return {
      ...base,
      regime: "APPR", kind: "fixed", law, legalBasis: "APPR (SOR/2019-150), s. 19",
      reason: `${cancelled ? "Cancelled" : `Arrived ${h}h late`} on a Canadian route: CA$${amount} per passenger from a large airline (CA$125–500 from a small one) if the cause was within the airline's control and not safety-related.`,
      amount, currency: "CAD", amountUsd: toUsd(amount, "CAD"), deadline: addYears(input.date, 1), deadlineYears: 1,
    };
  }

  if (from.country === "IN" && (to.country === "IN" || INDIAN_CARRIERS.has(code))) {
    const law = "India's DGCA passenger charter (CAR Section 3, Series M, Part IV)";
    const legalBasis = "DGCA CAR Section 3, Series M, Part IV";
    if (cancelled) {
      const blockHours = km / 750 + 0.4;
      const amount = blockHours <= 1 ? 5000 : blockHours <= 2 ? 7500 : 10000;
      return {
        ...base, regime: "DGCA", kind: "fixed", law, legalBasis,
        reason: `Cancelled with under 2 weeks' notice: up to ₹${amount.toLocaleString("en-IN")} (or your one-way base fare plus fuel charge, if lower), on top of a refund or alternative flight.`,
        amount, currency: "INR", amountUsd: toUsd(amount, "INR"),
      };
    }
    if (delay >= 360) {
      return { ...base, regime: "DGCA", kind: "refund", law, legalBasis, reason: `Delayed ${h}h: under India's DGCA rules you can choose an alternative flight or a full refund, plus meals and a hotel for long overnight delays.` };
    }
    if (intl) return montreal();
    return { ...base, eligible: false, regime: "DGCA", kind: "fixed", law, legalBasis, reason: `India's DGCA rules give meals and refreshments for delays, but no cash compensation under 6 hours. A ${h}h delay doesn't qualify for a refund.` };
  }

  if (from.country === "US" || to.country === "US") {
    const law = "U.S. DOT refund rules (14 CFR Part 260)";
    const significant = cancelled || delay >= (intl ? 360 : 180);
    if (significant) {
      return {
        ...base, regime: "US_DOT", kind: "refund", law, legalBasis: "14 CFR Part 260 (DOT automatic refund rule)",
        reason: `${cancelled ? "Cancelled" : `Delayed ${h}h`}: if you didn't fly or accept another flight, U.S. law requires a full cash refund of your ticket within 7 business days (credit card) or 20 days (other payments).${intl ? " The Montreal Convention also covers costs the delay caused you." : ""}`,
      };
    }
    if (intl) return montreal();
    return { ...base, eligible: false, regime: "US_DOT", kind: "refund", law, legalBasis: "14 CFR Part 260", reason: `U.S. law doesn't require cash compensation for a ${h}h domestic delay (refunds start at 3 hours). Many airlines still give meal or hotel vouchers when the delay is their fault.` };
  }

  if (!cancelled && delay < 120) {
    return { ...base, eligible: false, regime: intl ? "MONTREAL" : "LOCAL", kind: "costs", law: intl ? "the Montreal Convention" : "local rules", legalBasis: "", reason: `A ${h}h delay is too short for a claim. Under 2 hours, airlines rarely owe anything beyond refreshments.` };
  }
  if (intl) return montreal();
  const [law, legalBasis, summary] = LOCAL_RULES[from.country] ?? [
    "the airline's conditions of carriage and local consumer law",
    "Conditions of carriage and national consumer protection law",
    "Most airlines' conditions of carriage promise a refund or rebooking for long delays and cancellations.",
  ];
  return {
    ...base, regime: "LOCAL", kind: "costs", law, legalBasis,
    reason: `${cancelled ? "Cancelled" : `Delayed ${h}h`} on a domestic flight. ${summary} Recoup can claim your costs back (meals, hotel, transport) and a refund if you didn't fly.`,
  };
}

function regimeFor(from: Airport, to: Airport, carrier?: string): "EU261" | "UK261" | null {
  const euCarrier = carrier ? EU_EEA_CH.has(carrier) : false;
  const ukCarrier = carrier === "GB";
  if (EU_EEA_CH.has(from.country)) return "EU261";
  if (from.country === "GB") return "UK261";
  if (EU_EEA_CH.has(to.country) && euCarrier) return "EU261";
  if (to.country === "GB" && (ukCarrier || euCarrier)) return "UK261";
  return null;
}

export function assessFlight(input: {
  flightNumber: string;
  date: string;
  from: Airport;
  to: Airport;
  arrivalDelayMinutes: number | null;
  cancelled: boolean;
  noticeDays?: number | null;
  extraordinary?: boolean;
  distanceOverrideKm?: number | null;
}): FlightAssessment {
  const carrier = carrierCountry(input.flightNumber);
  const regime = regimeFor(input.from, input.to, carrier);
  const km = input.distanceOverrideKm ?? distanceKm(input.from, input.to);
  const base = {
    regime, kind: "fixed", eligible: false, amount: null, currency: null, amountUsd: null,
    law: regime === "UK261" ? "UK261" : "EU261",
    legalBasis: regime === "UK261" ? "UK261 (retained Reg. 261/2004)" : "EU261 (Reg. 261/2004), Art. 7",
    distanceKm: km, deadline: null, deadlineYears: null,
  } as FlightAssessment;

  if (input.extraordinary) {
    return {
      ...base,
      reason: "Airlines don't owe compensation for extraordinary circumstances like severe weather or air-traffic-control strikes. Recoup can still request the airline's evidence.",
    };
  }

  if (!regime) return globalAssessment(input, km);

  const longHaul = km > 3500;
  let qualifies = false;
  let why = "";
  if (input.cancelled) {
    if (input.noticeDays != null && input.noticeDays >= 14) {
      return { ...base, reason: "Cancellations announced 14+ days before departure don't qualify for compensation (you're still owed a refund or rebooking)." };
    }
    qualifies = true;
    why = "cancelled with less than 14 days' notice";
  } else if (input.arrivalDelayMinutes != null) {
    if (input.arrivalDelayMinutes < 180) {
      const h = (input.arrivalDelayMinutes / 60).toFixed(1);
      return { ...base, reason: `Your arrival delay was ${h}h. Compensation starts at 3 hours late at the destination.` };
    }
    qualifies = true;
    why = `arrived ${(input.arrivalDelayMinutes / 60).toFixed(1)}h late`;
  }
  if (!qualifies) return { ...base, reason: "I need the arrival delay (or whether the flight was cancelled) to finish the check." };

  const intraEu = EU_EEA_CH.has(input.from.country) && EU_EEA_CH.has(input.to.country);
  const band = km <= 1500 ? 0 : longHaul && !intraEu ? 2 : 1;
  const currency = regime === "EU261" ? "EUR" : "GBP";
  let amount = (regime === "EU261" ? [250, 400, 600] : [220, 350, 520])[band];
  if (band === 2 && !input.cancelled && input.arrivalDelayMinutes != null && input.arrivalDelayMinutes < 240) {
    amount = amount / 2;
  }

  const years = CLAIM_YEARS[input.from.country] ?? CLAIM_YEARS[carrier ?? ""] ?? 2;
  const d = new Date(`${input.date}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + years);
  const deadline = d.toISOString().slice(0, 10);
  const expired = d.getTime() < Date.now();

  return {
    ...base,
    eligible: !expired,
    reason: expired
      ? `This flight qualified, but the ${years}-year claim window closed on ${deadline}.`
      : `Flight ${why}, ${km.toLocaleString("en-US")} km, covered by ${regime}: ${formatMoney(amount, currency)} per passenger.`,
    amount,
    currency,
    amountUsd: toUsd(amount, currency),
    distanceKm: km,
    deadline,
    deadlineYears: years,
  };
}
