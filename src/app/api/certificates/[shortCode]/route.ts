import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  try {
    const certificate = await prisma.certificate.findUnique({
      where: { shortCode: params.shortCode },
    });
    if (!certificate) {
      return NextResponse.json({ error: "الشهادة غير موجودة" }, { status: 404 });
    }
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
    return NextResponse.json({ certificate, publicUrl: `${baseUrl}/view/${certificate.shortCode}` });
  } catch (error) {
    console.error("Get certificate error:", error);
    return NextResponse.json({ error: "تعذر جلب بيانات الشهادة" }, { status: 500 });
  }
}
