"use client";

import { useState } from "react";
import Link from "next/link";

interface IssuedResult {
  publicUrl: string;
  verifyUrl: string;
  certificate: {
    certificateNumber: string;
    pdfUrl: string;
    qrCodeUrl: string;
    shortCode: string;
  };
}

export default function CertificateForm() {
  const [recipientName, setRecipientName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [issuerName, setIssuerName] = useState("");
  const [message, setMessage] = useState(
    "تقديراً لجهودكم المتميزة وعطائكم المثمر، متمنين لكم دوام التوفيق والنجاح."
  );
  const [templateId, setTemplateId] = useState<
    "sky-wave" | "soft-waves" | "classic-gold" | "modern-blue" | "official-green"
  >("sky-wave");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<IssuedResult | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName,
          nationalId: nationalId || undefined,
          specialty: specialty || undefined,
          issuerName,
          message,
          templateId,
          issueDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "تعذر إصدار الشهادة");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ غير متوقع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">اسم المُكرَّم</label>
            <input
              type="text"
              required
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="مثال: أ. خالد عبدالله"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">اسم المُكرِّم / الجهة</label>
            <input
              type="text"
              required
              value={issuerName}
              onChange={(e) => setIssuerName(e.target.value)}
              placeholder="مثال: إدارة التدريب والتطوير"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">رقم الهوية (اختياري)</label>
            <input
              type="text"
              dir="ltr"
              value={nationalId}
              onChange={(e) => setNationalId(e.target.value)}
              placeholder="10XXXXXXXX"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">التخصص (اختياري)</label>
            <input
              type="text"
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              placeholder="مثال: فني / أخصائي"
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">نص الشهادة</label>
          <textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">تاريخ الإصدار</label>
            <input
              type="date"
              value={issueDate}
              onChange={(e) => setIssueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">قالب التصميم</label>
            <select
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value as typeof templateId)}
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="sky-wave">موج أزرق سماوي</option>
              <option value="soft-waves">أمواج زرقاء هادئة</option>
              <option value="classic-gold">كلاسيكي ذهبي</option>
              <option value="modern-blue">حديث أزرق</option>
              <option value="official-green">رسمي أخضر</option>
            </select>
          </div>
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading ? "جارٍ توليد الشهادة والباركود..." : "إصدار الشهادة الآن"}
        </button>
      </form>

      {result && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5">
          <h3 className="text-base font-bold text-emerald-900">تم إصدار الشهادة بنجاح</h3>
          <p className="mt-1 text-sm text-emerald-800">
            رقم الشهادة: <strong dir="ltr">{result.certificate.certificateNumber}</strong>
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link
              href={`/view/${result.certificate.shortCode}`}
              className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
            >
              عرض في صفحة cer-sa3f
            </Link>
            <a
              href={result.certificate.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-emerald-700 bg-white px-4 py-2 text-sm font-semibold text-emerald-800"
            >
              تحميل PDF
            </a>
            <a
              href={result.certificate.qrCodeUrl}
              download={`cer-sa3f-qr-${result.certificate.shortCode}.png`}
              className="rounded-xl border border-amber-400 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900"
            >
              تحميل صورة QR
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
