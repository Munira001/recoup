import { AIRPORTS, type Airport } from "./airports";

export interface FlightRecord {
  flightNumber: string;
  airline: string | null;
  date: string;
  from: Airport | null;
  to: Airport | null;
  scheduledArrival: string | null;
  actualArrival: string | null;
  arrivalDelayMinutes: number | null;
  cancelled: boolean;
  distanceKm: number | null;
  source: "aerodatabox" | "user";
}

interface AdbAirport {
  iata?: string;
  name?: string;
  municipalityName?: string;
  countryCode?: string;
  location?: { lat: number; lon: number };
}
interface AdbMovement {
  airport?: AdbAirport;
  scheduledTime?: { utc?: string };
  revisedTime?: { utc?: string };
  runwayTime?: { utc?: string };
}
interface AdbFlight {
  number?: string;
  status?: string;
  airline?: { name?: string };
  departure?: AdbMovement;
  arrival?: AdbMovement;
  greatCircleDistance?: { km?: number };
}

function toAirport(a?: AdbAirport): Airport | null {
  if (!a?.iata) return null;
  if (a.location && a.countryCode) {
    return {
      iata: a.iata,
      city: a.municipalityName ?? a.name ?? a.iata,
      country: a.countryCode.toUpperCase(),
      lat: a.location.lat,
      lon: a.location.lon,
    };
  }
  return AIRPORTS[a.iata] ?? null;
}

function parseUtc(s?: string): number | null {
  if (!s) return null;
  const t = Date.parse(s.replace(" ", "T").replace(/Z?$/, "Z"));
  return Number.isNaN(t) ? null : t;
}

export async function lookupFlight(flightNumber: string, date: string): Promise<FlightRecord | null> {
  const key = process.env.FLIGHT_DATA_API_KEY;
  if (!key) return null;
  const num = flightNumber.replace(/\s+/g, "").toUpperCase();
  try {
    const res = await fetch(
      `https://aerodatabox.p.rapidapi.com/flights/number/${encodeURIComponent(num)}/${date}?withAircraftImage=false&withLocation=false`,
      {
        headers: { "X-RapidAPI-Key": key, "X-RapidAPI-Host": "aerodatabox.p.rapidapi.com" },
        signal: AbortSignal.timeout(12_000),
      },
    );
    if (!res.ok) return null;
    const list = (await res.json()) as AdbFlight[];
    const f = Array.isArray(list) ? list[0] : null;
    if (!f) return null;
    const scheduled = parseUtc(f.arrival?.scheduledTime?.utc);
    const actual = parseUtc(f.arrival?.runwayTime?.utc) ?? parseUtc(f.arrival?.revisedTime?.utc);
    const cancelled = /cancel/i.test(f.status ?? "");
    return {
      flightNumber: f.number?.replace(/\s+/g, "") ?? num,
      airline: f.airline?.name ?? null,
      date,
      from: toAirport(f.departure?.airport),
      to: toAirport(f.arrival?.airport),
      scheduledArrival: f.arrival?.scheduledTime?.utc ?? null,
      actualArrival: f.arrival?.runwayTime?.utc ?? f.arrival?.revisedTime?.utc ?? null,
      arrivalDelayMinutes: scheduled && actual ? Math.round((actual - scheduled) / 60000) : null,
      cancelled,
      distanceKm: f.greatCircleDistance?.km ? Math.round(f.greatCircleDistance.km) : null,
      source: "aerodatabox",
    };
  } catch {
    return null;
  }
}
