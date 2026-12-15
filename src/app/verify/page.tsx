"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

interface VerifyResponse {
  valid: boolean;
  error?: string;
  certificate?: {
    certificateNumber: string;
    recipientName: string;
    issuerName: string;
    message: string;
    issueDate: string;
    shortCode: string;
    publicUrl: string;
  };
}

function VerifyClient() {
  const searchParams = useSearchParams();
  const [certNumber, setCertNumber] = useState(searchParams.get("number") || "");
  const [shortCode] = useState(searchParams.get("code") || "");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResponse | null>(null);

  const runVerification = async (numberToCheck: string, codeToCheck?: string) => {
    if (!numberToCheck.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const query = codeToCheck ? `?code=${encodeURIComponent(codeToCheck)}` : "";
      const res = await fetch(`/api/verify/${encodeURIComponent(numberToCheck.trim())}${query}`);
      const data = await res.json();
      setResult(data);
    } catch {
      setResult({ valid: false, error: "تعذر الاتصال بخدمة التحقق" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initialNumber = searchParams.get("number");
    const initialCode = searchParams.get("code") || undefined;
    if (initialNumber) {
      runVerification(initialNumber, initialCode);
    }
  }, [searchParams]);

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-2xl font-extrabold text-slate-900">التحقق من شهادة — cer-sa3f</h1>
      <p className="mt-2 text-sm text-slate-500">
        أدخل رقم الشهادة بصيغة <span dir="ltr" className="font-mono">CER-SA3F-YYYY-XXXXX</span> للتحقق من صحتها.
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runVerification(certNumber, shortCode || undefined);
        }}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          dir="ltr"
          required
          value={certNumber}
          onChange={(e) => setCertNumber(e.target.value)}
          placeholder="CER-SA3F-2026-AB12C"
          className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-emerald-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-60"
        >
          {loading ? "جارٍ التحقق..." : "تحقق"}
        </button>
      </form>

      {result && (
        <section
          className={`mt-6 rounded-2xl border p-6 ${
            result.valid
              ? "border-emerald-300 bg-emerald-50 text-emerald-950"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          {result.valid && result.certificate ? (
            <div className="space-y-2">
              <p className="text-base font-extrabold text-emerald-800">✓ شهادة موثقة وصحيحة</p>
              <p className="text-sm"><strong>المُكرَّم:</strong> {result.certificate.recipientName}</p>
              <p className="text-sm"><strong>الجهة المانحة:</strong> {result.certificate.issuerName}</p>
              <p className="text-sm">
                <strong>تاريخ الإصدار:</strong>{" "}
                {new Date(result.certificate.issueDate).toLocaleDateString("ar-SA")}
              </p>
              <div className="pt-3">
                <Link
                  href={`/view/${result.certificate.shortCode}`}
                  className="inline-block rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
                >
                  عرض الشهادة الأصلية
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm font-semibold">{result.error || "الشهادة غير صالحة"}</p>
          )}
        </section>
      )}
    </main>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-slate-500">جارٍ التحميل...</div>}>
      <VerifyClient />
    </Suspense>
  );
}
