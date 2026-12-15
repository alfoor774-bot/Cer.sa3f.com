import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateQrDataUrl } from "@/lib/qr";

const qrSchema = z.object({ url: z.string().url("الرابط غير صالح") });

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    if (!checkRateLimit(`qr:${ip}`).allowed) {
      return NextResponse.json({ error: "طلبات كثيرة جداً" }, { status: 429 });
    }
    const body = await req.json();
    const parsed = qrSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "يرجى إدخال رابط صحيح" }, { status: 400 });
    }
    const qrDataUrl = await generateQrDataUrl(parsed.data.url);
    return NextResponse.json({ success: true, url: parsed.data.url, qrDataUrl });
  } catch (error) {
    console.error("QR API error:", error);
    return NextResponse.json({ error: "تعذر توليد رمز QR" }, { status: 500 });
  }
}
