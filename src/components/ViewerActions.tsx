"use client";

import { useState } from "react";
import QRCode from "react-qr-code";

interface ViewerActionsProps {
  publicUrl: string;
  downloadUrl: string;
  qrCodeUrl: string;
  shortCode: string;
  fileName: string;
}

export default function ViewerActions({
  publicUrl,
  downloadUrl,
  qrCodeUrl,
  shortCode,
  fileName,
}: ViewerActionsProps) {
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(publicUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`cer-sa3f: ${publicUrl}`)}`;
  const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent("cer-sa3f")}&url=${encodeURIComponent(publicUrl)}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        <a
          href={downloadUrl}
          download={fileName}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          تحميل الملف
        </a>

        <button
          type="button"
          onClick={handleCopy}
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
        >
          {copied ? "تم نسخ الرابط ✓" : "نسخ الرابط"}
        </button>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-green-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-600"
        >
          مشاركة واتساب
        </a>

        <a
          href={twitterUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
        >
          مشاركة X
        </a>

        <button
          type="button"
          onClick={() => setShowQr((prev) => !prev)}
          className="rounded-xl border border-amber-500 bg-amber-50 px-5 py-2.5 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
        >
          {showQr ? "إخفاء الباركود" : "عرض QR Code"}
        </button>
      </div>

      {showQr && (
        <div className="mx-auto flex max-w-xs flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 shadow-md">
          <div className="rounded-xl bg-white p-3">
            <QRCode value={publicUrl} size={180} />
          </div>
          <p className="mt-3 break-all text-center text-xs font-medium text-slate-500" dir="ltr">
            {publicUrl}
          </p>
          <a
            href={qrCodeUrl}
            download={`cer-sa3f-qr-${shortCode}.png`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full rounded-xl bg-amber-500 px-4 py-2 text-center text-xs font-bold text-slate-950 hover:bg-amber-400"
          >
            تحميل صورة الباركود (PNG)
          </a>
        </div>
      )}
    </div>
  );
}
