export type WinKind = "flight" | "invoice" | "subscription";

const KIND_TEXT: Record<WinKind, string> = {
  flight: "for a delayed flight",
  invoice: "from an unpaid invoice",
  subscription: "from an unwanted subscription charge",
};

export function parseWin(sp: Record<string, string | string[] | undefined>) {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const amount = Math.max(0, Math.min(1_000_000, Math.round(Number(one(sp.a)) || 0)));
  const k = one(sp.k);
  const kind: WinKind = k === "invoice" || k === "subscription" ? k : "flight";
  const recovered = one(sp.s) === "paid";
  const usd = `$${amount.toLocaleString("en-US")}`;
  const headline = recovered ? `Recoup got me ${usd}` : `Recoup found me ${usd}`;
  return { amount, kind, recovered, usd, headline, detail: KIND_TEXT[kind] };
}
