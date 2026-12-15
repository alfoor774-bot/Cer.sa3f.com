import Link from "next/link";
import { prisma } from "@/lib/prisma";
import CertificateForm from "@/components/CertificateForm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const recentCertificates = await prisma.certificate
    .findMany({
      where: { isPublic: true },
      orderBy: { createdAt: "desc" },
      take: 6,
    })
    .catch(() => []);

  return (
    <main className="mx-auto max-w-6xl space-y-14 px-4 py-10">
      <section className="rounded-3xl bg-gradient-to-br from-emerald-700 to-teal-900 px-6 py-12 text-center text-white shadow-lg sm:px-12">
        <span className="inline-block rounded-full bg-white/15 px-4 py-1 text-xs font-bold tracking-wider">
          cer-sa3f
        </span>
        <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-5xl">
          إصدار شهادات الشكر الرقمية وتحويل الملفات إلى روابط وباركود
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-emerald-100 sm:text-base">
          أنشئ شهادة PDF احترافية في ثوانٍ، أو ارفع أي صورة أو ملف للحصول على رابط مباشر ورمز QR
          يفتح داخل صفحة عرض موحدة باسم cer-sa3f.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/upload"
            className="rounded-xl bg-white px-6 py-3 text-sm font-bold text-emerald-900 shadow hover:bg-emerald-50"
          >
            رفع صورة / ملف وتوليد QR
          </Link>
          <Link
            href="/verify"
            className="rounded-xl border border-white/40 px-6 py-3 text-sm font-bold text-white hover:bg-white/10"
          >
            التحقق من شهادة
          </Link>
        </div>
      </section>

      <section className="space-y-4">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold text-slate-900">إصدار شهادة شكر سريعة</h2>
          <p className="mt-1 text-sm text-slate-500">اختر القالب وأدخل البيانات لتوليد ملف PDF مع رمز تحقق تلقائي.</p>
        </div>
        <CertificateForm />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-extrabold text-slate-900">أحدث الشهادات الصادرة</h2>
        {recentCertificates.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            لا توجد شهادات صادرة بعد. ابدأ بإصدار أول شهادة من النموذج أعلاه.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentCertificates.map((cert) => (
              <Link
                key={cert.id}
                href={`/view/${cert.shortCode}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-400 hover:shadow-md"
              >
                <span className="text-xs font-bold text-emerald-700" dir="ltr">
                  {cert.certificateNumber}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900">{cert.recipientName}</h3>
                <p className="mt-1 text-xs text-slate-500">مُقدمة من: {cert.issuerName}</p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
