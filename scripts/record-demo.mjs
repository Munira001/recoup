import { chromium } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const W = 316, H = 670, DSF = 2, LOOP = 11.8 * 3;
const out = "/tmp/rec"; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const b = await chromium.connectOverCDP("http://localhost:29229");
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DSF });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const frames = [];
cdp.on("Page.screencastFrame", async (f) => {
  frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
  await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});
await cdp.send("Page.startScreencast", { format: "png", maxWidth: W * DSF, maxHeight: H * DSF, everyNthFrame: 1 });
await page.goto("http://localhost:3000/record", { waitUntil: "networkidle" });
await page.waitForFunction(() => window.__t0);
const t0 = await page.evaluate(() => window.__t0);
const keepAlive = setInterval(() => page.evaluate(() => document.body.offsetHeight).catch(() => {}), 16);
await page.waitForTimeout(LOOP * 1000 + 1500);
clearInterval(keepAlive);
await cdp.send("Page.stopScreencast");
await ctx.close(); await b.close();

const end = t0 + LOOP * 1000;
let sel = frames.filter((f) => f.t >= t0 && f.t < end);
const before = frames.filter((f) => f.t < t0).at(-1);
if (before) sel = [{ ...before, t: t0 }, ...sel];
let list = "";
sel.forEach((f, k) => {
  const name = `${out}/${String(k).padStart(5, "0")}.png`;
  fs.writeFileSync(name, Buffer.from(f.data, "base64"));
  const next = k + 1 < sel.length ? sel[k + 1].t : end;
  list += `file '${name}'\nduration ${((next - f.t) / 1000).toFixed(4)}\n`;
});
list += `file '${out}/${String(sel.length - 1).padStart(5, "0")}.png'\n`;
fs.writeFileSync(`${out}/list.txt`, list);
console.log("frames", frames.length, "kept", sel.length, "span", ((sel.at(-1).t - t0) / 1000).toFixed(1));
const dest = "public/demo/phone.mp4";
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`,
  "-vf", `fps=30,scale=${W * DSF}:${H * DSF}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow",
  "-crf", "18", "-movflags", "+faststart", "-t", String(LOOP), dest]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "8", "-i", dest, "-frames:v", "1", "-q:v", "82", "public/demo/phone-poster.webp"]);
console.log("done", fs.statSync(dest).size);
