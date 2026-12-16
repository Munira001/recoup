// One-time: bake Google Chrome into a Luxor Sandbox snapshot used by the evidence-capture task.
import { LuxorSandbox, isSuccess, stdoutText, stderrText } from "@luxorai/sandbox";

const install = `set -e
export DEBIAN_FRONTEND=noninteractive
sudo apt-get update -qq
curl -fsSL -o /tmp/chrome.deb https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
sudo -E apt-get install -y -qq --no-install-recommends /tmp/chrome.deb fonts-noto-color-emoji fonts-liberation
rm /tmp/chrome.deb
google-chrome --version`;

const sandbox = new LuxorSandbox();
const builder = await sandbox.createAndWait({ name: "recoup-chrome-builder", diskSizeGb: 10 });
console.log("builder", builder.id);
const r = await builder.exec("bash", { args: ["-lc", install], timeoutMs: 600_000 });
if (!isSuccess(r.status)) throw new Error(stdoutText(r) + stderrText(r));
console.log(stdoutText(r).trim().split("\n").pop());
const snap = await sandbox.createSnapshotAndWait(builder.id, { name: "recoup-chrome", timeoutMs: 600_000 });
console.log("snapshot", JSON.stringify(snap, (k, v) => (typeof v === "bigint" ? String(v) : v)).slice(0, 400));
await builder.close();
