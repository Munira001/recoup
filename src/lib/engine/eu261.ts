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

export interface FlightAssessment {
  regime: "EU261" | "UK261" | null;
  eligible: boolean;
  reason: string;
  amount: number | null;
  currency: "EUR" | "GBP" | null;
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
  AA: "American Airlines", TK: "Turkish Airlines",
};

export function carrierName(flightNumber: string): string | undefined {
  const code = flightNumber.replace(/\s+/g, "").toUpperCase().match(/^([A-Z0-9]{2})\d/)?.[1];
  return code ? CARRIER_NAME[code] : undefined;
}

export function carrierCountry(flightNumber: string): string | undefined {
  const code = flightNumber.replace(/\s+/g, "").toUpperCase().match(/^([A-Z0-9]{2})\d/)?.[1];
  return code ? CARRIER_COUNTRY[code] : undefined;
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
    regime, eligible: false, amount: null, currency: null, amountUsd: null,
    distanceKm: km, deadline: null, deadlineYears: null,
  } as FlightAssessment;

  if (!regime) {
    return {
      ...base,
      reason: `${input.from.city} → ${input.to.city} isn't covered by EU261 or UK261 (it must depart from the EU/UK, or arrive there on an EU/UK airline).`,
    };
  }
  if (input.extraordinary) {
    return {
      ...base,
      reason: "Airlines don't owe compensation for extraordinary circumstances like severe weather or air-traffic-control strikes. Recoup can still request the airline's evidence.",
    };
  }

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
    regime,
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
