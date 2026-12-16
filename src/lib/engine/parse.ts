import { AIRPORTS, findAirport } from "./airports";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function iso(y: number, m: number, d: number): string {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function parseDate(text: string, today = new Date()): string | undefined {
  const t = text.toLowerCase();
  const isoMatch = t.match(/\b(20\d{2})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) return iso(+isoMatch[1], +isoMatch[2] - 1, +isoMatch[3]);
  const slash = t.match(/\b(\d{1,2})\/(\d{1,2})\/(20\d{2})\b/);
  if (slash) return iso(+slash[3], +slash[1] - 1, +slash[2]);
  if (/\byesterday\b/.test(t)) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - 1);
    return d.toISOString().slice(0, 10);
  }
  if (/\btoday\b/.test(t)) return today.toISOString().slice(0, 10);
  const mon = "(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\\.?";
  const a = t.match(new RegExp(`\\b${mon}\\s+(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?(?:,?\\s+(20\\d{2}))?`));
  const b = t.match(new RegExp(`\\b(\\d{1,2})(?!\\d)(?:st|nd|rd|th)?\\s+(?:of\\s+)?${mon}(?:,?\\s+(20\\d{2}))?`));
  let m: number | undefined, d: number | undefined, y: number | undefined;
  if (a) { m = MONTHS.indexOf(a[1]); d = +a[2]; y = a[3] ? +a[3] : undefined; }
  else if (b) { m = MONTHS.indexOf(b[2]); d = +b[1]; y = b[3] ? +b[3] : undefined; }
  if (m === undefined || d === undefined || m < 0) return undefined;
  if (!y) {
    y = today.getUTCFullYear();
    if (Date.UTC(y, m, d) > today.getTime()) y -= 1;
  }
  return iso(y, m, d);
}

const COMMON_WORDS = new Set(["me", "is", "it", "as", "an", "or", "up", "so", "no", "if", "we", "us", "my", "be", "do", "go", "he", "am", "pm", "of"]);

export function parseFlightNumber(text: string): string | undefined {
  const m = text.match(/\b([a-z]{2}|[a-z]\d|\d[a-z])\s?(\d{1,4})\b/gi);
  if (!m) return undefined;
  for (const cand of m) {
    const clean = cand.replace(/\s+/g, "").toUpperCase();
    if (/^\d+H$/.test(clean) || /^(ON|IN|AT|TO|BY|OF)\d/.test(clean)) continue;
    if (/^[a-z]{2}\s/.test(cand) && COMMON_WORDS.has(cand.slice(0, 2))) continue;
    if (/^[A-Z0-9]{2}\d{1,4}$/.test(clean)) return clean;
  }
  return undefined;
}

export function parseDelayMinutes(text: string): number | undefined {
  const t = text.toLowerCase();
  const hm = t.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hours?)\b(?:\s*(?:and\s*)?(\d+)\s*(?:m|min|mins|minutes?)\b)?/);
  if (hm) return Math.round(parseFloat(hm[1]) * 60 + (hm[2] ? +hm[2] : 0));
  const words: Record<string, number> = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
  const w = t.match(/\b(two|three|four|five|six|seven|eight|nine|ten|twelve)\s+hours?\b/);
  if (w) return words[w[1]] * 60;
  const mins = t.match(/(\d+)\s*(?:m|min|mins|minutes)\b/);
  if (mins) return +mins[1];
  return undefined;
}

export function parseRoute(text: string): { from?: string; to?: string } {
  const codes = (text.match(/\b[A-Z]{3}\b/g) ?? []).filter((c) => AIRPORTS[c]);
  if (codes.length >= 2) return { from: codes[0], to: codes[1] };
  const m = text.match(/from\s+([a-zà-ü .'-]+?)\s+to\s+([a-zà-ü .'-]+?)(?:[,.!?]|\s+(?:on|was|got|and|flight|yesterday|today|last)\b|$)/i);
  if (m) {
    const from = findAirport(m[1])?.iata;
    const to = findAirport(m[2])?.iata;
    return { from, to };
  }
  const arrow = text.match(/([A-Za-z .'-]+?)\s*(?:->|→|–|—|to)\s*([A-Za-z .'-]+)/);
  if (arrow) {
    const from = findAirport(arrow[1].trim().split(/\s+/).pop())?.iata;
    const to = findAirport(arrow[2].trim().split(/\s+/)[0])?.iata;
    if (from && to) return { from, to };
  }
  return {};
}

const SYMBOLS: [string, string][] = [
  ["CA$", "CAD"], ["C$", "CAD"], ["A$", "AUD"], ["AU$", "AUD"], ["NZ$", "NZD"], ["R$", "BRL"], ["MX$", "MXN"], ["S$", "SGD"], ["GH₵", "GHS"],
  ["KSh", "KES"], ["$", "USD"], ["€", "EUR"], ["£", "GBP"], ["₹", "INR"], ["₦", "NGN"], ["¥", "JPY"],
];
const WORDS: [RegExp, string][] = [
  [/^(usd|dollars?|bucks)$/, "USD"], [/^(eur|euros?)$/, "EUR"], [/^(gbp|pounds?|quid)$/, "GBP"], [/^(cad|canadian dollars?)$/, "CAD"],
  [/^(aud|australian dollars?)$/, "AUD"], [/^(nzd)$/, "NZD"], [/^(inr|rupees?|rs)$/, "INR"], [/^(ngn|naira)$/, "NGN"], [/^(ghs|cedis?)$/, "GHS"],
  [/^(kes|shillings?)$/, "KES"], [/^(zar|rand)$/, "ZAR"], [/^(brl|reais|reals?)$/, "BRL"], [/^(mxn|pesos?)$/, "MXN"], [/^(aed|dirhams?)$/, "AED"],
  [/^(sar|riyals?)$/, "SAR"], [/^(try|lira)$/, "TRY"], [/^(chf|francs?)$/, "CHF"], [/^(sgd)$/, "SGD"], [/^(jpy|yen)$/, "JPY"],
];
const esc = (x: string) => x.replace(/[$.]/g, "\\$&");

export function parseMoney(text: string): { amount: number; currency: string } | undefined {
  const num = "(\\d[\\d,]*(?:\\.\\d{1,2})?)\\s*(k)?";
  const sym = text.match(new RegExp(`(${SYMBOLS.map(([s]) => esc(s)).join("|")})\\s?${num}`, "i"));
  if (sym) {
    const cur = SYMBOLS.find(([s]) => s.toLowerCase() === sym[1].toLowerCase())![1];
    return { amount: parseFloat(sym[2].replace(/,/g, "")) * (sym[3] ? 1000 : 1), currency: cur };
  }
  const word = text.match(new RegExp(`${num}\\s*(canadian dollars?|australian dollars?|[a-z]+)\\b`, "i"));
  const cur = word && WORDS.find(([re]) => re.test(word[3].toLowerCase()))?.[1];
  if (word && cur) return { amount: parseFloat(word[1].replace(/,/g, "")) * (word[2] ? 1000 : 1), currency: cur };
  const pre = text.match(new RegExp(`\\b(rs\\.?|inr|ngn|kes|ghs|zar|cad|aud)\\s?${num}`, "i"));
  if (pre) {
    const c = WORDS.find(([re]) => re.test(pre[1].toLowerCase().replace(".", "")))?.[1];
    if (c) return { amount: parseFloat(pre[2].replace(/,/g, "")) * (pre[3] ? 1000 : 1), currency: c };
  }
  return undefined;
}

export function parseDaysOverdue(text: string): number | undefined {
  const t = text.toLowerCase();
  const d = t.match(/(\d+)\s*days?\s*(?:late|overdue|past due|ago)/);
  if (d) return +d[1];
  const w = t.match(/(\d+)\s*weeks?\s*(?:late|overdue|past due|ago)/);
  if (w) return +w[1] * 7;
  const mo = t.match(/(\d+)\s*months?\s*(?:late|overdue|past due|ago)/);
  if (mo) return +mo[1] * 30;
  return undefined;
}
