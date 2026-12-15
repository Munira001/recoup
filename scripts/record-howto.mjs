import { chromium } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const VO = process.env.VO ?? "/tmp/vo2";
const W = 1280, H = 800, BASE = process.env.BASE ?? "http://localhost:3000";
const out = "/tmp/howto"; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const b = await chromium.connectOverCDP("http://localhost:29229");
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const cdp = await ctx.newCDPSession(page);
const frames = [];
cdp.on("Page.screencastFrame", async (f) => {
  frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
  await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});
const keepAlive = setInterval(() => page.evaluate(() => document.body?.offsetHeight).catch(() => {}), 33);

async function caption(step, text) {
  await page.evaluate(([step, text]) => {
    let el = document.getElementById("__cap");
    if (!el) {
      el = document.createElement("div");
      el.id = "__cap";
      el.style.cssText = "position:fixed;left:50%;top:22px;transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:10px;padding:10px 18px 10px 10px;border-radius:999px;background:#111;color:#fff;font:500 16px/1.2 Inter,system-ui,sans-serif;box-shadow:0 10px 30px -10px rgba(0,0,0,.4);transition:opacity .3s";
      document.body.appendChild(el);
    }
    el.innerHTML = (step ? `<span style="display:grid;place-items:center;height:26px;min-width:26px;padding:0 6px;border-radius:999px;background:#3DDC97;color:#0F5132;font-weight:700;font-size:13px">${step}</span>` : "") + `<span>${text}</span>`;
  }, [step, text]);
}
const wait = (s) => page.waitForTimeout(s * 1000);
async function ask(text) {
  const box = page.locator('[placeholder^="e.g."]').first();
  await box.click();
  await page.keyboard.type(text, { delay: 28 });
  await wait(0.4);
  const res = page.waitForResponse((r) => r.url().includes("/api/engine"), { timeout: 45000 }).catch(() => {});
  await page.keyboard.press("Enter");
  await res;
  await wait(0.5);
}
async function click(label) {
  await page.getByRole("button", { name: label }).first().click();
}
async function newClaim() {
  await page.getByRole("button", { name: "New claim" }).first().click();
  await wait(0.6);
}

const D = JSON.parse(fs.readFileSync(`${VO}/durations.json`, "utf8"));
const marks = [];
async function say(i, step, text) {
  await caption(step, text);
  const t = Date.now();
  marks.push({ i, t });
  return t;
}
async function hold(i, start, pad = 0.7) {
  const rem = (D[i] + pad) * 1000 - (Date.now() - start);
  if (rem > 0) await page.waitForTimeout(rem);
}

await cdp.send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
const t0 = Date.now();
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await wait(0.5);
let s0 = await say(0, "", "Recoup gets back money you're owed");
await hold(0, s0);
await page.goto(BASE + "/chat", { waitUntil: "networkidle" });
s0 = await say(1, 1, "Say what happened in one sentence");
await ask("My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late");
await hold(1, s0, 0.2);
s0 = await say(2, 2, "It checks the flight and the law, and shows what you're owed");
await hold(2, s0);
await click("Draft my claim letter");
s0 = await say(3, 3, "It writes the claim letter, citing the exact law");
await wait(1.5);
await page.mouse.wheel(0, 500);
await hold(3, s0);
await page.mouse.wheel(0, 700);
s0 = await say(4, 4, "Send it in one tap. Recoup follows up and escalates");
await hold(4, s0);
await newClaim();
s0 = await say(5, 5, "Online orders and marketplaces");
await ask("My Jumia order of ₦45,000 never arrived");
await wait(1.2);
await click("Draft my claim letter");
await page.waitForResponse((r) => r.url().includes("/api/engine"), { timeout: 45000 }).catch(() => {});
await hold(5, s0, 0.2);
s0 = await say(6, 6, "Add photos and receipts as proof");
await ask("JM-40021987");
await wait(0.8);
const up = page.waitForResponse((r) => r.url().includes("/api/engine"), { timeout: 45000 }).catch(() => {});
await page.locator('input[type="file"]').setInputFiles("/tmp/jumia-receipt.png");
await up;
await hold(6, s0, 0.8);
await newClaim();
s0 = await say(7, 7, "Freelance work: Upwork, Fiverr and invoices");
await ask("My Upwork client hasn't released $600 for a finished milestone");
await hold(7, s0, 1);
await newClaim();
s0 = await say(8, 8, "Subscriptions and dating apps");
await ask("Tinder charged me $29.99 after I cancelled");
await hold(8, s0, 1);
await newClaim();
s0 = await say(9, 9, "English, Français, Español, Português");
await ask("Mi pedido de Mercado Libre nunca llegó, pagué 80 dólares");
await wait(3.5);
await hold(9, s0, 1.2);
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.locator("#pricing").scrollIntoViewIfNeeded();
await page.mouse.wheel(0, 120);
s0 = await say(10, "", "Free to check. 20% only if you get paid. getrecoup.vercel.app");
await hold(10, s0, 1.2);
const end = Date.now();
clearInterval(keepAlive);
await cdp.send("Page.stopScreencast");
await ctx.close(); await b.close();

const sel = frames.filter((f) => f.t >= t0 - 200 && f.t <= end);
let list = "";
sel.forEach((f, k) => {
  const name = `${out}/${String(k).padStart(5, "0")}.jpg`;
  fs.writeFileSync(name, Buffer.from(f.data, "base64"));
  const next = k + 1 < sel.length ? sel[k + 1].t : end;
  list += `file '${name}'\nduration ${Math.max(0.001, (next - f.t) / 1000).toFixed(4)}\n`;
});
list += `file '${out}/${String(sel.length - 1).padStart(5, "0")}.jpg'\n`;
fs.writeFileSync(`${out}/list.txt`, list);
console.log("frames", sel.length, "secs", ((end - t0) / 1000).toFixed(1));
const dest = "public/demo/how-it-works.mp4";
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`,
  "-vf", `fps=30,scale=${W}:${H}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow",
  "-crf", "24", "-an", "/tmp/howto/silent.mp4"]);
const v0 = sel[0].t;
const inputs = marks.flatMap((m) => ["-i", `${VO}/${m.i}.mp3`]);
const filters = marks.map((m, k) => `[${k + 1}:a]adelay=${Math.max(0, Math.round(m.t - v0))}:all=1[a${k}]`).join(";");
const mix = `${filters};${marks.map((_, k) => `[a${k}]`).join("")}amix=inputs=${marks.length}:normalize=0,apad[a]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", "/tmp/howto/silent.mp4", ...inputs, "-filter_complex", mix,
  "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", dest]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "9", "-i", dest, "-frames:v", "1", "-q:v", "80", "public/demo/how-it-works-poster.webp"]);
console.log("done", fs.statSync(dest).size);
