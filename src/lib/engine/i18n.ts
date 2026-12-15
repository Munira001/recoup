import { complete, llmEnabled, parseJsonLoose } from "./llm";
import type { EngineResponse } from "./types";

export type Lang = "en" | "fr" | "es" | "pt";

const NAMES: Record<Exclude<Lang, "en">, string> = { fr: "French", es: "Spanish", pt: "Portuguese" };

const words = (list: string) => new RegExp(`(?<![\\p{L}'])(?:${list})(?![\\p{L}])`, "giu");
const WORDS: Record<Lang, RegExp> = {
  en: words("my|the|was|is|and|for|after|hours|late|flight|order|charged|never|arrived|owes|hasn't|cancelled|delayed|refund"),
  fr: words("mon|ma|mes|vol|retard|heures?|annulée?|j'ai|je|est|une|le|la|les|pas|remboursement|facture|commande|été|avec|pour|après|abonnement|mais|il|elle|reçu|arrivée?|jamais"),
  es: words("mi|mis|vuelo|retraso|horas|cancelado|tengo|es|una|el|los|las|reembolso|factura|pedido|llegó|con|para|después|suscripción|cobró|pero|nunca|recibí|cobraron"),
  pt: words("meu|minha|voo|atraso|atrasou|horas|cancelado|tenho|é|uma|os|não|reembolso|fatura|pedido|chegou|com|para|depois|assinatura|cobrou|mas|nunca|recebi|da|do"),
};

export function detectLang(text: string): Lang | undefined {
  const t = text.trim();
  if (!t || t.startsWith("{")) return undefined;
  const scores = (Object.keys(WORDS) as Lang[]).map((l) => [l, t.match(WORDS[l])?.length ?? 0] as const).sort((a, b) => b[1] - a[1]);
  const [best, second] = scores;
  return best[1] >= 2 && best[1] > second[1] ? best[0] : undefined;
}

export async function translateIn(text: string, lang: Lang): Promise<string> {
  if (lang === "en" || !llmEnabled() || text.trim().startsWith("{")) return text;
  const out = await complete(
    `Translate the user's message from ${NAMES[lang]} to English. Keep numbers, amounts, currencies, flight numbers, company names, order numbers and dates exactly. Reply with only the translation.`,
    [{ role: "user", content: text }],
    { maxTokens: 400 },
  );
  return out?.trim() || text;
}

interface Bundle {
  reply: string;
  suggestions: string[];
  title?: string;
  subtitle?: string;
  letter?: string;
  actions?: string[];
  evidence?: string[];
}

export async function translateOut(res: EngineResponse, lang: Lang): Promise<EngineResponse> {
  if (lang === "en" || !llmEnabled()) return res;
  const c = res.card;
  const bundle: Bundle = {
    reply: res.reply,
    suggestions: res.suggestions ?? [],
    ...(c && {
      title: c.title,
      subtitle: c.subtitle,
      letter: c.letter ?? undefined,
      actions: c.actions?.map((a) => a.label),
      evidence: c.evidence?.map((e) => e.label),
    }),
  };
  const out = await complete(
    `Translate every string in this JSON from English to ${NAMES[lang]}. Keep the keys and array lengths. Keep amounts, currency symbols, flight numbers, company names, law names (EU261, UK261, APPR, DGCA, Montreal Convention), URLs, emails, dates, claim IDs and placeholders like [Your name] unchanged. Return only the JSON.`,
    [{ role: "user", content: JSON.stringify(bundle) }],
    { maxTokens: 2500 },
  );
  const t = parseJsonLoose<Bundle>(out);
  if (!t || typeof t.reply !== "string") return res;
  res.reply = t.reply;
  if (Array.isArray(t.suggestions) && t.suggestions.length === bundle.suggestions.length) res.suggestions = t.suggestions;
  if (c) {
    c.title = t.title || c.title;
    c.subtitle = t.subtitle || c.subtitle;
    if (c.letter && t.letter) c.letter = t.letter;
    if (c.actions && t.actions?.length === c.actions.length) c.actions = c.actions.map((a, i) => ({ ...a, label: t.actions![i] || a.label }));
    if (c.evidence && t.evidence?.length === c.evidence.length) c.evidence = c.evidence.map((e, i) => ({ ...e, label: t.evidence![i] || e.label }));
  }
  return res;
}
