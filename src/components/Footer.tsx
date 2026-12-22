export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white py-8 text-center text-sm text-slate-500">
      <div className="mx-auto max-w-6xl px-4">
        <p className="font-bold text-slate-800">jicrcr-com</p>
        <p className="mt-1">منصة إصدار شهادات الشكر الرقمية وتحويل الصور والملفات إلى روابط وباركود.</p>
        <p className="mt-2 text-xs text-slate-400">© {new Date().getFullYear()} jicrcr-com. جميع الحقوق محفوظة.</p>
      </div>
    </footer>
  );
}
