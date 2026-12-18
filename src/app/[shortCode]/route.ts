import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: { shortCode: string } }
) {
  // تجاهل ملفات المتصفح مثل favicon.ico
  if (params.shortCode.includes(".")) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const [media, certificate] = await Promise.all([
    prisma.mediaFile.findUnique({ where: { shortCode: params.shortCode } }),
    prisma.certificate.findUnique({ where: { shortCode: params.shortCode } }),
  ]);

  const targetUrl = media?.storageUrl || certificate?.pdfUrl;
  if (!targetUrl) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = req.headers.get("user-agent") || "unknown";

  await prisma.viewLog
    .create({ data: { shortCode: params.shortCode, ip, userAgent } })
    .catch(() => null);

  const upstream = await fetch(targetUrl);
  if (!upstream.ok || !upstream.body) {
    return new NextResponse("File unavailable", { status: 502 });
  }

  const contentType =
    media?.mimeType ||
    upstream.headers.get("content-type") ||
    "application/pdf";
  const ext =
    contentType === "application/pdf"
      ? "pdf"
      : contentType.split("/")[1] || "bin";
  const safeName = `${params.shortCode}.${ext}`;

  return new NextResponse(upstream.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename="${safeName}"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
