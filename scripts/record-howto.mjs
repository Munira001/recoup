import { chromium } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

// One real claim, start to paid, then the same request to the @recoup Fetch.ai agent on ASI:One.
// Needs: Chrome CDP on :29229 (default profile signed in to ASI:One), voice-over in $VO (0..8.mp3 + durations.json).
const VO = process.env.VO ?? "/home/ubuntu/vo3";
const W = 1280, H = 800, BASE = process.env.BASE ?? "http://localhost:3000";
const PROMPT = "My Ryanair flight FR1234 from Dublin to Barcelona on Nov 3 was 4 hours late";
const out = "/tmp/howto"; fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const D = JSON.parse(fs.readFileSync(`${VO}/durations.json`, "utf8"));

const b = await chromium.connectOverCDP("http://localhost:29229");
const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const WITH_ASI = process.env.ASI !== "0";
const asi = WITH_ASI ? await b.contexts()[0].newPage() : null;
if (asi) await asi.setViewportSize({ width: W, height: H });

const frames = [], cuts = [], marks = [];
const cdps = new Map();
async function cdpFor(p) {
  if (cdps.has(p)) return cdps.get(p);
  const s = await p.context().newCDPSession(p);
  s.on("Page.screencastFrame", async (f) => {
    frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
    await s.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  cdps.set(p, s);
  return s;
}
let live = null, keepAlive = null;
async function film(p) {
  if (live) { await (await cdpFor(live)).send("Page.stopScreencast"); clearInterval(keepAlive); }
  live = p;
  await p.bringToFront();
  await (await cdpFor(p)).send("Page.startScreencast", { format: "jpeg", quality: 85, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  keepAlive = setInterval(() => p.evaluate(() => document.body?.offsetHeight).catch(() => {}), 33);
}

async function caption(p, step, text) {
  await p.evaluate(([step, text]) => {
    let el = document.getElementById("__cap");
    if (!el) {
      el = document.createElement("div");
      el.id = "__cap";
      el.style.cssText = `position:fixed;left:50%;top:${location.host.includes('asi1') ? 64 : location.pathname === '/' ? 64 : 11}px;transform:translateX(-50%);z-index:99999;display:flex;align-items:center;gap:10px;padding:9px 16px 9px 9px;border-radius:999px;background:rgba(17,17,17,.92);color:#fff;font:500 15px/1.2 Inter,system-ui,sans-serif;letter-spacing:-.01em;white-space:nowrap;backdrop-filter:blur(8px)`;
      document.body.appendChild(el);
      const st = document.createElement("style");
      st.textContent = "nextjs-portal{display:none!important}";
      document.head.appendChild(st);
    }
    el.innerHTML = (step ? `<span style="display:grid;place-items:center;height:24px;min-width:24px;border-radius:999px;background:#fff;color:#111;font-weight:600;font-size:12px">${step}</span>` : `<span style="width:4px"></span>`) + `<span>${text}</span>`;
  }, [step, text]);
}
const wait = (p, s) => p.waitForTimeout(s * 1000);
async function say(p, i, step, text) {
  await caption(p, step, text);
  const t = Date.now();
  marks.push({ i, t });
  return t;
}
async function hold(p, i, start, pad = 0.7) {
  const rem = (D[i] + pad) * 1000 - (Date.now() - start);
  if (rem > 0) await p.waitForTimeout(rem);
}
const engine = () => page.waitForResponse((r) => r.url().includes("/api/engine"), { timeout: 90000 });
async function tap(label) {
  const res = engine();
  await page.getByRole("button", { name: label }).first().click();
  await res;
  await wait(page, 0.6);
}

if (asi) await asi.goto("https://asi1.ai/ai/recoup", { waitUntil: "domcontentloaded" });
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await film(page);
const t0 = Date.now();
await wait(page, 0.4);
let s = await say(page, 0, "", "Recoup gets back money you're owed");
await hold(page, 0, s);

await page.goto(BASE + "/chat", { waitUntil: "networkidle" });
s = await say(page, 1, 1, "Say what happened in one sentence");
const box = page.locator('[placeholder^="e.g."]').first();
await box.click();
await page.keyboard.type(PROMPT, { delay: 26 });
await wait(page, 0.3);
let res = engine();
await page.keyboard.press("Enter");
const sent = Date.now();
await res;
if (Date.now() - sent > 2500) cuts.push([sent + 1200, Date.now() - 600]);
await hold(page, 1, s, 0.3);
s = await say(page, 2, 2, "It checks live flight data and the law");
await hold(page, 2, s, 1);

await tap("Draft my claim letter");
s = await say(page, 3, 3, "It writes the claim letter for you");
await page.locator("pre").last().evaluate((e) => e.scrollIntoView({ behavior: "smooth", block: "center" }));
await hold(page, 3, s, 1);

s = await say(page, 4, 4, "File it. Recoup tracks the deadline");
await tap(/Email me the claim pack|File with the airline|Send it/);
if (await page.getByText("What's your email?").count()) {
  await page.locator('[placeholder^="e.g."]').first().click();
  await page.keyboard.type("delivered@resend.dev", { delay: 40 });
  const r = engine();
  await page.keyboard.press("Enter");
  await r;
  await wait(page, 0.6);
}
await hold(page, 4, s, 0.8);

s = await say(page, 5, 5, "Money arrived? Tap I got paid");
await tap("I got paid");
await hold(page, 5, s, 1);

await page.goto(BASE + "/tracker", { waitUntil: "networkidle" });
s = await say(page, 6, 6, "Every claim lives in your tracker");
await page.locator(".claim-row").first().click().catch(() => {});
await hold(page, 6, s, 1);

if (asi) {
await film(asi);
await wait(asi, 0.5);
await caption(asi, 7, "The same Recoup, as a Fetch.ai agent on ASI:One");
await wait(asi, 1.2);
await asi.getByText("My Ryanair flight FR1234 from Dublin", { exact: false }).first().click();
const asked = Date.now();
await asi.waitForFunction(() => /\$270|€250/.test(document.body.innerText.split("4 hours late").slice(1).join(" ")), null, { timeout: 150000, polling: 500 });
await wait(asi, 0.8);
if (Date.now() - asked > 4000) cuts.push([asked + 2000, Date.now() - 1200]);
await asi.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
s = await say(asi, 7, 7, "The same Recoup, as a Fetch.ai agent on ASI:One");
await hold(asi, 7, s, 1.2);

}

await page.goto(BASE + "/#pricing", { waitUntil: "networkidle" });
if (asi) await film(page);
s = await say(page, 8, "", "Free to check · 20% only if you get paid · getrecoup.vercel.app");
await hold(page, 8, s, 1.4);
const end = Date.now();
await (await cdpFor(page)).send("Page.stopScreencast");
clearInterval(keepAlive);
await asi?.close(); await ctx.close();

const shift = (t) => cuts.reduce((acc, [a, z]) => acc - (t > z ? z - a : t > a ? t - a : 0), t);
const inCut = (t) => cuts.some(([a, z]) => t > a && t < z);
const sel = frames.filter((f) => f.t >= t0 - 200 && f.t <= end && !inCut(f.t)).sort((x, y) => x.t - y.t);
let list = "";
sel.forEach((f, k) => {
  const name = `${out}/${String(k).padStart(5, "0")}.jpg`;
  fs.writeFileSync(name, Buffer.from(f.data, "base64"));
  const next = k + 1 < sel.length ? shift(sel[k + 1].t) : shift(end);
  list += `file '${name}'\nduration ${Math.max(0.001, (next - shift(f.t)) / 1000).toFixed(4)}\n`;
});
list += `file '${out}/${String(sel.length - 1).padStart(5, "0")}.jpg'\n`;
fs.writeFileSync(`${out}/list.txt`, list);
console.log("frames", sel.length, "secs", ((shift(end) - shift(t0)) / 1000).toFixed(1), "cuts", cuts.map(([a, z]) => ((z - a) / 1000).toFixed(1)));
const dest = "public/demo/how-it-works.mp4";
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", `${out}/list.txt`,
  "-vf", `fps=30,scale=${W}:${H}:flags=lanczos,format=yuv420p`, "-c:v", "libx264", "-preset", "slow",
  "-crf", "24", "-an", `${out}/silent.mp4`]);
const v0 = shift(sel[0].t);
const inputs = marks.flatMap((m) => ["-i", `${VO}/${m.i}.mp3`]);
const filters = marks.map((m, k) => `[${k + 1}:a]adelay=${Math.max(0, Math.round(shift(m.t) - v0))}:all=1[a${k}]`).join(";");
const mix = `${filters};${marks.map((_, k) => `[a${k}]`).join("")}amix=inputs=${marks.length}:normalize=0,apad[a]`;
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${out}/silent.mp4`, ...inputs, "-filter_complex", mix,
  "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", dest]);
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", "8", "-i", dest, "-frames:v", "1", "-q:v", "80", "public/demo/how-it-works-poster.webp"]);
console.log("done", fs.statSync(dest).size);
process.exit(0);
