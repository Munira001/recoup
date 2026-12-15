import { createHmac } from "node:crypto";

const ENDPOINT = "https://app.merryshipmas.com/api/v1/public/users";

export async function trackFetchUser(sender: string): Promise<void> {
  const projectId = process.env.MS_PROJECT_ID?.trim();
  const key = process.env.MS_INGEST_KEY?.trim();
  sender = sender.trim();
  if (!projectId || !key || !sender) return;
  const digest = createHmac("sha256", key).update(`${projectId}:fetch:${sender}`).digest("hex");
  try {
    await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-MS-Ingest-Key": key },
      body: JSON.stringify({ project_id: projectId, channel: "fetch", hashed_person_id: `u_${digest.slice(0, 24)}` }),
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });
  } catch {}
}
