import type { ChatTurn } from "./types";

const ASI_BASE = process.env.ASI_ONE_BASE_URL ?? "https://api.asi1.ai/v1";
const ASI_MODEL = process.env.ASI_ONE_MODEL ?? "asi1-mini";

export function llmEnabled(): boolean {
  return Boolean(process.env.ASI_ONE_API_KEY);
}

export async function complete(
  system: string,
  messages: ChatTurn[],
  opts: { json?: boolean; maxTokens?: number } = {},
): Promise<string | null> {
  const key = process.env.ASI_ONE_API_KEY;
  if (!key) return null;
  try {
    const res = await fetch(`${ASI_BASE}/chat/completions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: ASI_MODEL,
        temperature: 0.2,
        max_tokens: opts.maxTokens ?? 900,
        messages: [{ role: "system", content: system }, ...messages],
      }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) {
      console.warn(`ASI:One request failed: ${res.status}`);
      return null;
    }
    const data = await res.json();
    const text: string | undefined = data?.choices?.[0]?.message?.content;
    return text?.trim() ?? null;
  } catch (e) {
    console.warn(`ASI:One request error: ${(e as Error).message}`);
    return null;
  }
}

export function parseJsonLoose<T>(text: string | null): T | null {
  if (!text) return null;
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}
