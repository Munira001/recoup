// Records the homepage phone video from real conversations on the live site.
import { chromium } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const BASE = process.env.BASE ?? "https://getrecoup.vercel.app";
const VW = 390, VH = 827, OUT_W = 632, OUT_H = 1340, SCENE = 11.8, IDLE = 2.2;
const PROMPTS = [
  "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late",
  "A client hasn't paid my £1,800 invoice. It's 45 days overdue",
  "Adobe charged me $59.99 after I cancelled",
];
const out = "/tmp/rec";
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const b = await chromium.connectOverCDP("http://localhost:29229");
let list = "", n = 0;

for (const prompt of PROMPTS) {
  const ctx = await b.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, colorScheme: "light" });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/chat`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "::-webkit-scrollbar{display:none}*{scrollbar-width:none}.h-dvh{padding-top:44px}nextjs-portal{display:none}" });
  await sleep(800);
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
    await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  const keepAlive = setInterval(() => page.evaluate(() => document.body.offsetHeight).catch(() => {}), 16);
  await cdp.send("Page.startScreencast", { format: "png", everyNthFrame: 1 });
  await sleep(300);
  const t0 = Date.now();
  await sleep(IDLE * 1000);
  const box = page.locator("input:not([type=file]):visible").last();
  await box.click();
  await box.pressSequentially(prompt, { delay: 28 });
  await sleep(350);
  const reply = page.waitForResponse((r) => r.url().includes("/api/engine"), { timeout: 90000 });
  await box.press("Enter");
  const tSend = Date.now();
  await reply;
  await sleep(700);
  await page.evaluate((p) => {
    const el = [...document.querySelectorAll("main *")].reverse().find((e) => e.textContent?.trim() === p);
    el?.scrollIntoView({ block: "start" });
    document.querySelector("main")?.scrollBy(0, -12);
  }, prompt);
  await sleep(150);
  const tResp = Date.now();
  const left = SCENE - (tSend - t0) / 1000;
  const dist = await page.evaluate(() => { const m = document.querySelector("main"); return m ? m.scrollHeight - m.clientHeight - m.scrollTop : 0; });
  const hold = 1.4, moveFor = Math.max(1, left - hold - 1.2);
  await sleep(hold * 1000);
  const steps = Math.round(moveFor * 30);
  for (let k = 0; k < steps; k++) {
    await page.evaluate((dy) => document.querySelector("main")?.scrollBy(0, dy), Math.min(dist, 1600) / steps);
    await sleep(1000 / 30);
  }
  await sleep(1500);
  clearInterval(keepAlive);
  await cdp.send("Page.stopScreencast");
  await ctx.close();

  const gap = tResp - tSend;
  const at = (f) => (f.t <= tSend ? f.t - t0 : f.t - t0 - gap) / 1000;
  let sel = frames.filter((f) => f.t >= t0 && (f.t <= tSend || f.t >= tResp)).map((f) => ({ ...f, s: at(f) })).filter((f) => f.s < SCENE);
  const before = frames.filter((f) => f.t < t0).at(-1);
  if (before) sel = [{ ...before, s: 0 }, ...sel];
  sel.forEach((f, k) => {
    const name = `${out}/${String(n++).padStart(5, "0")}.png`;
    fs.writeFileSync(name, Buffer.from(f.data, "base64"));
    const next = k + 1 < sel.length ? sel[k + 1].s : SCENE;
    list += `file '${name}'\nduration ${Math.max(0.001, next - f.s).toFixed(4)}\n`;
  });
  console.log(prompt.slice(0, 24), "frames", sel.length, "wait cut", (gap / 1000).toFixed(1), "s");
}
list += `file '${out}/${String(n - 1).padStart(5, "0")}.png'\n`;
fs.writeFileSync(`${out}/list.txt`, list);
await b.close().catch(() => {});

const dest = "public/demo/phone.mp4";
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`,
  "-vf", `fps=30,scale=${OUT_W}:${OUT_H}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow",
  "-crf", "20", "-movflags", "+faststart", "-t", String(SCENE * PROMPTS.length), dest]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "6", "-i", dest, "-frames:v", "1", "-q:v", "82", "public/demo/phone-poster.webp"]);
console.log("done", fs.statSync(dest).size);
