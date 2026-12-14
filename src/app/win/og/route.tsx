import { ImageResponse } from "next/og";
import { parseWin } from "@/lib/win";

export async function GET(req: Request) {
  const w = parseWin(Object.fromEntries(new URL(req.url).searchParams));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0F5132", color: "white", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 40, fontWeight: 700 }}>
          Recoup<span style={{ color: "#3DDC97" }}>.</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 44, opacity: 0.8 }}>{w.recovered ? "Recoup got me" : "Recoup found me"}</div>
          <div style={{ fontSize: 180, fontWeight: 800, color: "#3DDC97", letterSpacing: -6, lineHeight: 1.05 }}>{w.usd}</div>
          <div style={{ fontSize: 44, opacity: 0.8 }}>{w.detail}</div>
        </div>
        <div style={{ fontSize: 30, opacity: 0.7 }}>Check what you&apos;re owed, free in 30 seconds</div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
