import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ViewerActions from "@/components/ViewerActions";

interface PageProps {
  params: { shortCode: string };
}

async function resolveItem(shortCode: string) {
  const [media, certificate] = await Promise.all([
    prisma.mediaFile.findUnique({ where: { shortCode } }),
    prisma.certificate.findUnique({ where: { shortCode } }),
  ]);

  if (media) {
    return {
      kind: "media" as const,
      shortCode: media.shortCode,
      fileName: media.fileName,
      mimeType: media.mimeType,
      fileUrl: media.storageUrl,
      publicUrl: media.publicUrl,
      qrCodeUrl: media.qrCodeUrl,
      certificate: null,
    };
  }

  if (certificate) {
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
    return {
      kind: "certificate" as const,
      shortCode: certificate.shortCode,
      fileName: `${certificate.certificateNumber}.pdf`,
      mimeType: "application/pdf",
      fileUrl: certificate.pdfUrl,
      publicUrl: `${baseUrl}/view/${certificate.shortCode}`,
      qrCodeUrl: certificate.qrCodeUrl,
      certificate,
    };
  }

  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const item = await resolveItem(params.shortCode);
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
  const ogImage =
    item && item.mimeType.startsWith("image/") ? item.fileUrl : `${baseUrl}/og-default.png`;

  return {
    title: { absolute: "cer-sa3f" },
    description: "cer-sa3f - منصة إصدار شهادات الشكر الرقمية وتحويل الملفات إلى روابط وباركود",
    openGraph: {
      title: "cer-sa3f",
      description: "cer-sa3f - عرض المستند أو الشهادة الرقمية",
      url: `${baseUrl}/view/${params.shortCode}`,
      siteName: "cer-sa3f",
      images: [{ url: ogImage, alt: "cer-sa3f" }],
      type: "website",
    },
    twitter: { card: "summary_large_image", title: "cer-sa3f", images: [ogImage] },
  };
}

export default async function UnifiedViewerPage({ params }: PageProps) {
  const item = await resolveItem(params.shortCode);
  if (!item) notFound();

  const reqHeaders = headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";
  const userAgent = reqHeaders.get("user-agent") || "unknown";

  await prisma.viewLog
    .create({ data: { shortCode: item.shortCode, ip, userAgent } })
    .catch(() => null);

  const viewsCount = await prisma.viewLog.count({ where: { shortCode: item.shortCode } });
  const isImage = item.mimeType.startsWith("image/");
  const isPdf = item.mimeType === "application/pdf";

  const jsonLd = item.certificate
    ? {
        "@context": "https://schema.org",
        "@type": "EducationalOccupationalCredential",
        name: "cer-sa3f",
        identifier: item.certificate.certificateNumber,
        recognizedBy: { "@type": "Organization", name: item.certificate.issuerName },
        datePublished: item.certificate.issueDate.toISOString(),
        url: item.publicUrl,
      }
    : null;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}

      <header className="mb-6 flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">cer-sa3f</h1>
          <p className="mt-1 text-sm text-slate-500">
            {item.certificate ? `شهادة شكر رقم: ${item.certificate.certificateNumber}` : item.fileName}
          </p>
        </div>
        <div className="rounded-full bg-slate-100 px-3.5 py-1.5 text-xs font-medium text-slate-600">
          عدد المشاهدات: {viewsCount}
        </div>
      </header>

      <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900/5 p-3 shadow-inner sm:p-6">
        {isImage ? (
          <div className="flex items-center justify-center rounded-xl bg-white p-2 shadow-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.fileUrl}
              alt="cer-sa3f"
              className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
            />
          </div>
        ) : isPdf ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <iframe src={`${item.fileUrl}#view=FitH`} title="cer-sa3f" className="h-[78vh] w-full" />
          </div>
        ) : (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-bold text-slate-900">{item.fileName}</p>
            <p className="mt-1 text-xs text-slate-500">اضغط على «تحميل الملف» أدناه لحفظه على جهازك.</p>
          </div>
        )}
      </section>

      <ViewerActions
        publicUrl={item.publicUrl}
        downloadUrl={item.fileUrl}
        qrCodeUrl={item.qrCodeUrl}
        shortCode={item.shortCode}
        fileName={item.fileName}
      />
    </main>
  );
}
