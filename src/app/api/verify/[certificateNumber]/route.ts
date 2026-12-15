import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  { params }: { params: { certificateNumber: string } }
) {
  try {
    const certificateNumber = decodeURIComponent(params.certificateNumber).trim().toUpperCase();
    const shortCodeParam = req.nextUrl.searchParams.get("code")?.trim();

    const certificate = await prisma.certificate.findUnique({ where: { certificateNumber } });
    if (!certificate) {
      return NextResponse.json({ valid: false, error: "لم يتم العثور على شهادة بهذا الرقم." }, { status: 404 });
    }
    if (shortCodeParam && certificate.shortCode !== shortCodeParam) {
      return NextResponse.json({ valid: false, error: "رمز التحقق لا يطابق رقم الشهادة." }, { status: 400 });
    }

    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
    return NextResponse.json({
      valid: true,
      certificate: {
        certificateNumber: certificate.certificateNumber,
        recipientName: certificate.recipientName,
        nationalId: certificate.nationalId,
        specialty: certificate.specialty,
        issuerName: certificate.issuerName,
        message: certificate.message,
        issueDate: certificate.issueDate,
        shortCode: certificate.shortCode,
        pdfUrl: certificate.pdfUrl,
        qrCodeUrl: certificate.qrCodeUrl,
        publicUrl: `${baseUrl}/view/${certificate.shortCode}`,
      },
    });
  } catch (error) {
    console.error("Verify API error:", error);
    return NextResponse.json({ valid: false, error: "حدث خطأ أثناء التحقق" }, { status: 500 });
  }
}
