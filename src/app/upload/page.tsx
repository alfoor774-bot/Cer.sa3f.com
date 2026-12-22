"use client";

import { useState } from "react";
import Link from "next/link";
import QRCode from "react-qr-code";

interface UploadResult {
  shortCode: string;
  publicUrl: string;
  qrCodeUrl: string;
  fileName: string;
  mimeType: string;
}

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [customCode, setCustomCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<UploadResult | null>(null);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      if (customCode.trim()) {
        formData.append("customCode", customCode.trim());
      }

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "فشل رفع الملف");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ أثناء الرفع");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900">
        رفع الصور والملفات وتحويلها إلى رابط وباركود — cer-sa3f
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        ارفع صورة أو ملفاً وحدد كوداً مخصصاً للرابط (اختياري) لتوليد رابط مباشر وباركود جاهز للتحميل.
      </p>

      <form
        onSubmit={handleUpload}
        className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif,application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
          className="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-600"
        />

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-700">
            كود الرابط المخصص (اختياري)
          </label>
          <input
            type="text"
            dir="ltr"
            value={customCode}
            onChange={(e) => setCustomCode(e.target.value)}
            placeholder="مثال: CODE-1234567890"
            className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-400">
            اتركه فارغاً لتوليد كود عشوائي تلقائياً.
          </p>
        </div>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={!file || loading}
          className="w-full rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
        >
          {loading ? "جارٍ الرفع وتوليد الباركود..." : "رفع وتحويل إلى رابط + QR"}
        </button>
      </form>

      {result && (
        <section className="mt-6 flex flex-col items-center gap-5 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:flex-row sm:justify-between">
          <div className="space-y-3 text-center sm:text-right">
            <h2 className="text-lg font-bold text-emerald-800">تم تجهيز الرابط والباركود</h2>
            <p className="break-all rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-800" dir="ltr">
              {result.publicUrl}
            </p>
            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <Link
                href={`/index/${result.shortCode}`}

                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
              >
                فتح الملف مباشرة
              </Link>
              <a
                href={result.qrCodeUrl}
                download={`jicrcr-com-qr-${result.shortCode}.png`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950"
              >
                تحميل صورة QR (PNG)
              </a>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-3">
            <QRCode value={result.publicUrl} size={148} />
          </div>
        </section>
      )}
    </main>
  );
}
