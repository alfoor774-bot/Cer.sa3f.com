import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateCertificateNumber, generateShortCode } from "@/lib/security";
import { generateCertificatePdf } from "@/lib/pdf-generator";
import { generateQrBuffer, generateQrDataUrl } from "@/lib/qr";
import { uploadToStorage } from "@/lib/storage";
import { TemplateKey } from "@/lib/certificate-templates";

export const runtime = "nodejs";
export const maxDuration = 60;

const createCertificateSchema = z.object({
  recipientName: z.string().trim().min(2, "اسم المُكرَّم مطلوب").max(120),
  nationalId: z.string().trim().max(30).optional().nullable(),
  specialty: z.string().trim().max(80).optional().nullable(),
  issuerName: z.string().trim().min(2, "اسم المُكرِّم مطلوب").max(120),
  message: z.string().trim().min(10, "نص الشهادة قصير جداً").max(800),
  templateId: z
    .enum(["sky-wave", "soft-waves", "classic-gold", "modern-blue", "official-green"])
    .default("sky-wave"),
  issueDate: z.string().optional(),
  isPublic: z.boolean().optional().default(true),
});

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`cert:${ip}`);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "تم تجاوز الحد المسموح من الطلبات، حاول بعد دقيقة." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = createCertificateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "بيانات غير صالحة", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { recipientName, nationalId, specialty, issuerName, message, templateId, issueDate, isPublic } =
      parsed.data;
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
    const parsedDate = issueDate ? new Date(issueDate) : new Date();
    const shortCode = generateShortCode();
    const certificateNumber = generateCertificateNumber();

    const viewUrl = `${baseUrl}/view/${shortCode}`;
    const verifyUrl = `${baseUrl}/verify?number=${encodeURIComponent(certificateNumber)}&code=${shortCode}`;

    const verifyQrDataUrl = await generateQrDataUrl(verifyUrl);
    const viewQrBuffer = await generateQrBuffer(viewUrl);

    const pdfBuffer = await generateCertificatePdf({
      certificateNumber,
      recipientName,
      nationalId,
      specialty,
      issuerName,
      message,
      issueDate: parsedDate.toLocaleDateString("ar-SA", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      templateId: templateId as TemplateKey,
      qrDataUrl: verifyQrDataUrl,
    });

    const [pdfUrl, qrCodeUrl] = await Promise.all([
      uploadToStorage(pdfBuffer, `certificates/${shortCode}.pdf`, "application/pdf"),
      uploadToStorage(viewQrBuffer, `qrcodes/${shortCode}.png`, "image/png"),
    ]);

    const certificate = await prisma.certificate.create({
      data: {
        certificateNumber,
        recipientName,
        nationalId: nationalId || null,
        specialty: specialty || null,
        issuerName,
        message,
        templateId,
        issueDate: parsedDate,
        pdfUrl,
        qrCodeUrl,
        shortCode,
        isPublic,
      },
    });

    return NextResponse.json({ success: true, certificate, publicUrl: viewUrl, verifyUrl }, { status: 201 });
  } catch (error) {
    console.error("Certificate creation error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء إصدار الشهادة." }, { status: 500 });
  }
}

export async function GET() {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { isPublic: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    });
    return NextResponse.json({ certificates });
  } catch (error) {
    console.error("Fetch certificates error:", error);
    return NextResponse.json({ error: "تعذر جلب الشهادات" }, { status: 500 });
  }
}
