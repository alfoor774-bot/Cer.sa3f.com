import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
        <Link href="/" className="flex items-center gap-2 text-xl font-extrabold text-emerald-700">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-sm font-black text-white">
            CS
          </span>
          <span>jicrcr-com</span>
        </Link>

        <div className="flex items-center gap-4 text-sm font-semibold text-slate-700 sm:gap-6">
          <Link href="/issue" className="transition hover:text-emerald-700">إصدار شهادة</Link>
          <Link href="/upload" className="transition hover:text-emerald-700">رفع ملف وباركود</Link>
          <Link href="/verify" className="transition hover:text-emerald-700">التحقق</Link>
        </div>
      </div>
    </nav>
  );
}
