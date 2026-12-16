import { readFile } from "node:fs/promises";
import path from "node:path";
import { LuxorSandbox, isSuccess, stderrText, stdoutText } from "@luxorai/sandbox";
import type { ClaimCard } from "@/lib/engine/types";
import { logoFor } from "@/components/BrandLogo";

export function luxorEnabled(): boolean {
  return Boolean(process.env.LUXOR_API_KEY);
}

export interface LuxorRun {
  pdf: Uint8Array;
  sessionId: string;
  seconds: number;
  log: string[];
}

const HOME = "/home/tenki";
const MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M6 20V4h7.5a4.5 4.5 0 0 1 0 9H6" stroke="#0b0b0c" stroke-width="2" stroke-linejoin="round"/><path d="m11.5 13 6.5 7" stroke="#0b0b0c" stroke-width="2" stroke-linecap="round"/><circle cx="18" cy="20" r="1.6" fill="#3ddc97"/></svg>`;

async function companyLogo(card: ClaimCard): Promise<string | null> {
  const brand = card.evidence?.find((e) => /^(flight|merchant)$/i.test(e.label))?.value;
  const src = logoFor(card.recipient, brand, card.title);
  if (!src) return null;
  return readFile(path.join(process.cwd(), "public", src), "utf8").catch(() => null);
}

export async function buildClaimPackPdf(card: ClaimCard): Promise<LuxorRun> {
  const started = Date.now();
  const log: string[] = [];
  const script = await readFile(path.join(process.cwd(), "src/lib/luxor/claim_pack.py"), "utf8");
  const sandbox = new LuxorSandbox();
  const session = await sandbox.createAndWait({
    name: `recoup-pack-${card.claimId.toLowerCase()}`,
    cpuCores: 1,
    memoryMb: 1024,
    allowInbound: false,
    maxDurationMs: 120_000,
  });
  log.push(`sandbox ${session.id} running`);
  try {
    await session.writeFile(`${HOME}/claim_pack.py`, script);
    await session.writeFile(`${HOME}/card.json`, JSON.stringify(card));
    await session.writeFile(`${HOME}/meta.json`, JSON.stringify({ session: session.id }));
    await session.writeFile(`${HOME}/mark.svg`, MARK_SVG);
    const logo = await companyLogo(card);
    if (logo) await session.writeFile(`${HOME}/logo.svg`, logo);
    const cmd = [
      "set -e",
      "python3 -c 'import reportlab, svglib' 2>/dev/null || pip install -q --break-system-packages reportlab svglib || true",
      `python3 ${HOME}/claim_pack.py ${HOME}/card.json ${HOME}/meta.json ${HOME}/claim-pack.pdf`,
      `wc -c < ${HOME}/claim-pack.pdf`,
    ].join("\n");
    const r = await session.exec("bash", { args: ["-lc", cmd], timeoutMs: 90_000 });
    if (!isSuccess(r.status)) throw new Error(`Luxor task failed: ${stderrText(r).slice(-400)}`);
    log.push(`python3 claim_pack.py → ${stdoutText(r).trim().split("\n").pop()} bytes`);
    const pdf = await session.readFile(`${HOME}/claim-pack.pdf`);
    return { pdf, sessionId: session.id, seconds: Math.round((Date.now() - started) / 100) / 10, log };
  } finally {
    await session.close().catch(() => {});
  }
}
