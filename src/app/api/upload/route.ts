import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { generateShortCode, sanitizeFileName, validateUploadedFile } from "@/lib/security";
import { generateQrBuffer } from "@/lib/qr";
import { uploadToStorage } from "@/lib/storage";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const limit = checkRateLimit(`upload:${ip}`);
    if (!limit.allowed) {
      return NextResponse.json({ error: "تم تجاوز الحد المسموح، حاول بعد دقيقة." }, { status: 429 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const uploadedBy = (formData.get("uploadedBy") as string | null)?.trim() || null;
    const rawCustomCode = (formData.get("customCode") as string | null)?.trim() || "";

    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "يرجى إرفاق صورة أو ملف" }, { status: 400 });
    }

    let shortCode = generateShortCode();
    if (rawCustomCode) {
      // السماح فقط بالأحرف الإنجليزية والأرقام والشرطة
      if (!/^[a-zA-Z0-9_-]{3,40}$/.test(rawCustomCode)) {
        return NextResponse.json(
          { error: "الكود المخصص يجب أن يتكون من 3 إلى 40 حرفاً إنجليزياً أو رقماً أو شرطة (-)." },
          { status: 400 }
        );
      }
      const existing = await prisma.mediaFile.findUnique({ where: { shortCode: rawCustomCode } });
      if (existing) {
        return NextResponse.json(
          { error: "هذا الكود مستخدم مسبقاً، يرجى اختيار كود آخر." },
          { status: 409 }
        );
      }
      shortCode = rawCustomCode;
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const validation = validateUploadedFile(file.name, file.type, file.size, buffer);
    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const safeName = sanitizeFileName(file.name);
    const ext = safeName.split(".").pop() || "bin";
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
    const publicUrl = `${baseUrl}/index/${shortCode}`;


    const qrBuffer = await generateQrBuffer(publicUrl);
    const [storageUrl, qrCodeUrl] = await Promise.all([
      uploadToStorage(buffer, `media/${shortCode}.${ext}`, file.type),
      uploadToStorage(qrBuffer, `qrcodes/${shortCode}.png`, "image/png"),
    ]);

    const mediaFile = await prisma.mediaFile.create({
      data: {
        shortCode,
        fileName: safeName,
        mimeType: file.type,
        size: file.size,
        storageUrl,
        publicUrl,
        qrCodeUrl,
        uploadedBy,
      },
    });

    return NextResponse.json(
      {
        success: true,
        shortCode: mediaFile.shortCode,
        publicUrl: mediaFile.publicUrl,
        qrCodeUrl: mediaFile.qrCodeUrl,
        mimeType: mediaFile.mimeType,
        fileName: mediaFile.fileName,
        size: mediaFile.size,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("File upload error:", error);
    return NextResponse.json({ error: "حدث خطأ أثناء رفع الملف." }, { status: 500 });
  }
}
