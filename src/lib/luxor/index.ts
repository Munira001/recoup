import { readFile } from "node:fs/promises";
import path from "node:path";
import { LuxorSandbox, isSuccess, stderrText, stdoutText } from "@luxorai/sandbox";
import type { ClaimCard } from "@/lib/engine/types";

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
    const cmd = [
      "set -e",
      "python3 -c 'import reportlab' 2>/dev/null || pip install -q --break-system-packages reportlab",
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
