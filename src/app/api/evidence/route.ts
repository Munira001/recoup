import { NextResponse } from "next/server";
import { uploadEvidence } from "@/lib/db";

export const runtime = "nodejs";

const TYPES = /^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/;
const MAX_BYTES = 4 * 1024 * 1024;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const claimId = String(form?.get("claimId") ?? "");
  if (!form || !/^[A-Z]{2}-[A-Z0-9]{4,12}$/i.test(claimId)) {
    return NextResponse.json({ error: "Start a claim before adding photos." }, { status: 400 });
  }
  const files = form.getAll("files").filter((f): f is File => f instanceof File).slice(0, 5);
  if (!files.length) return NextResponse.json({ error: "No file selected." }, { status: 400 });
  const out: { path: string; name: string }[] = [];
  for (const f of files) {
    if (!TYPES.test(f.type) || f.size > MAX_BYTES) {
      return NextResponse.json({ error: `${f.name}: use a photo or PDF under 4 MB.` }, { status: 400 });
    }
    const saved = await uploadEvidence(claimId, f);
    if (!saved) return NextResponse.json({ error: "Upload failed. Please try again." }, { status: 500 });
    out.push(saved);
  }
  return NextResponse.json({ files: out });
}
