import CertificateForm from "@/components/CertificateForm";

export default function IssuePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">إصدار شهادة شكر — cer-sa3f</h1>
      <p className="mb-6 text-sm text-slate-500">
        أكمل الحقول التالية للحصول على شهادة PDF جاهزة للطباعة والمشاركة مع رمز QR للتحقق.
      </p>
      <CertificateForm />
    </main>
  );
}
