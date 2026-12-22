import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "700", "800"] });
const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://jicrcr-com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "jicrcr-com",
    template: "%s | jicrcr-com",
  },
  description: "jicrcr-com - منصة إصدار شهادات الشكر الرقمية وتحويل الملفات إلى روابط وباركود",
  openGraph: {
    title: "jicrcr-com",
    description: "jicrcr-com - منصة إصدار شهادات الشكر الرقمية وتحويل الملفات إلى روابط وباركود",
    url: baseUrl,
    siteName: "jicrcr-com",
    locale: "ar_SA",
    type: "website",
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${cairo.className} min-h-screen bg-slate-50 text-slate-900 antialiased`}>
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
