export type TemplateKey =
  | "sky-wave"
  | "soft-waves"
  | "classic-gold"
  | "modern-blue"
  | "official-green";

export interface CertificateRenderInput {
  certificateNumber: string;
  recipientName: string;
  nationalId?: string | null;
  specialty?: string | null;
  issuerName: string;
  message: string;
  issueDate: string;
  templateId: TemplateKey;
  qrDataUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderIdSpecialty(input: CertificateRenderInput): string {
  const parts: string[] = [];
  if (input.nationalId?.trim()) parts.push(`رقم الهوية (${escapeHtml(input.nationalId.trim())})`);
  if (input.specialty?.trim()) parts.push(`(${escapeHtml(input.specialty.trim())})`);
  if (parts.length === 0) return "";
  return `<p style="font-size:20px;color:#475569;margin-top:8px;font-weight:600;">${parts.join(" - ")}</p>`;
}

const CLASSIC_THEMES: Record<
  "classic-gold" | "modern-blue" | "official-green",
  { bg: string; borderOuter: string; borderInner: string; accent: string; badgeBg: string; titleColor: string }
> = {
  "classic-gold": {
    bg: "linear-gradient(135deg, #fffdf7 0%, #fef6e4 100%)",
    borderOuter: "#b78628",
    borderInner: "#e6c97a",
    accent: "#9a6b16",
    badgeBg: "#fdf3d7",
    titleColor: "#6e4b0a",
  },
  "modern-blue": {
    bg: "linear-gradient(135deg, #f8fbff 0%, #eaf3ff 100%)",
    borderOuter: "#1d4ed8",
    borderInner: "#93c5fd",
    accent: "#1e40af",
    badgeBg: "#dbeafe",
    titleColor: "#0f172a",
  },
  "official-green": {
    bg: "linear-gradient(135deg, #f6fdf9 0%, #e6f7ee 100%)",
    borderOuter: "#047857",
    borderInner: "#6ee7b7",
    accent: "#065f46",
    badgeBg: "#d1fae5",
    titleColor: "#064e3b",
  },
};

export function renderCertificateHtml(input: CertificateRenderInput): string {
  const idSpecHtml = renderIdSpecialty(input);

  if (input.templateId === "sky-wave") {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><title>cer-sa3f</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
<style>
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 297mm; height: 210mm; font-family: 'Cairo', sans-serif; background: #fff; color: #1e293b; display: flex; flex-direction: column; justify-content: space-between; }
.header { background: linear-gradient(125deg, #74d0f0 0%, #2a9fd6 52%, #1d7fb3 100%); padding: 18mm 16mm 16mm; text-align: center; color: #fff; border-bottom-left-radius: 50% 18mm; border-bottom-right-radius: 50% 18mm; }
.brand { display: inline-block; background: rgba(255,255,255,0.2); padding: 4px 20px; border-radius: 999px; font-weight: 800; font-size: 16px; }
.header h1 { font-size: 46px; font-weight: 900; margin-top: 6px; }
.body { text-align: center; padding: 8mm 20mm; }
.recipient { font-size: 38px; font-weight: 900; color: #2998c9; margin-top: 8px; }
.msg { font-size: 20px; font-weight: 700; color: #1e293b; margin-top: 14px; line-height: 1.8; }
.footer { display: flex; justify-content: space-between; align-items: flex-end; padding: 8mm 18mm 12mm; border-top: 1px solid #e2e8f0; }
.qr img { width: 26mm; height: 26mm; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px; }
</style></head>
<body>
  <div class="header"><div class="brand">cer-sa3f</div><h1>شهادة شكر وتقدير</h1></div>
  <div class="body">
    <p style="font-size:18px;color:#64748b;">تتقدم ${escapeHtml(input.issuerName)} بخالص الشكر والتقدير لـ</p>
    <div class="recipient">${escapeHtml(input.recipientName)}</div>
    ${idSpecHtml}
    <p class="msg">${escapeHtml(input.message)}</p>
  </div>
  <div class="footer">
    <div><div style="font-size:18px;font-weight:800;">${escapeHtml(input.issuerName)}</div><div style="font-size:14px;color:#64748b;">${escapeHtml(input.issueDate)}</div></div>
    <div class="qr" style="text-align:center;"><img src="${input.qrDataUrl}" alt="cer-sa3f QR" /><div style="font-size:11px;color:#64748b;margin-top:3px;" dir="ltr">${escapeHtml(input.certificateNumber)}</div></div>
  </div>
</body></html>`;
  }

  if (input.templateId === "soft-waves") {
    return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><title>cer-sa3f</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap" rel="stylesheet" />
<style>
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 297mm; height: 210mm; font-family: 'Cairo', sans-serif; background: radial-gradient(ellipse at 0% 85%, rgba(147,197,253,0.35) 0%, transparent 55%), radial-gradient(ellipse at 100% 75%, rgba(125,211,252,0.32) 0%, transparent 55%), #fff; padding: 14mm 20mm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
.top { display: flex; justify-content: space-between; align-items: center; }
.brand { background: #e0f2fe; color: #075985; padding: 5px 18px; border-radius: 999px; font-weight: 800; font-size: 16px; }
h1 { font-size: 46px; font-weight: 900; color: #475569; margin-top: 4mm; }
.recipient { font-size: 38px; font-weight: 900; color: #2998c9; margin-top: 8px; }
.msg { font-size: 20px; font-weight: 700; color: #1e293b; margin: 14px auto 0; max-width: 220mm; line-height: 1.8; }
.footer { display: flex; justify-content: space-between; align-items: flex-end; border-top: 1px solid #e0f2fe; padding-top: 8mm; }
.qr img { width: 26mm; height: 26mm; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px; background: #fff; }
</style></head>
<body>
  <div class="top"><span class="brand">cer-sa3f</span><span style="font-size:14px;color:#64748b;">${escapeHtml(input.issueDate)}</span></div>
  <div>
    <h1>شكر وتقدير</h1>
    <p style="font-size:18px;font-weight:700;color:#1e293b;margin-top:8px;">تتقدم ${escapeHtml(input.issuerName)} بخالص الشكر والتقدير لـ</p>
    <div class="recipient">${escapeHtml(input.recipientName)}</div>
    ${idSpecHtml}
    <p class="msg">${escapeHtml(input.message)}</p>
  </div>
  <div class="footer">
    <div style="text-align:right;"><div style="font-size:14px;color:#64748b;">جهة الإصدار</div><div style="font-size:20px;font-weight:800;color:#2998c9;">${escapeHtml(input.issuerName)}</div></div>
    <div class="qr"><img src="${input.qrDataUrl}" alt="cer-sa3f QR" /><div style="font-size:11px;color:#64748b;margin-top:3px;" dir="ltr">${escapeHtml(input.certificateNumber)}</div></div>
  </div>
</body></html>`;
  }

  const theme = CLASSIC_THEMES[input.templateId] || CLASSIC_THEMES["classic-gold"];
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl"><head><meta charset="UTF-8" /><title>cer-sa3f</title>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet" />
<style>
@page { size: A4 landscape; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { width: 297mm; height: 210mm; font-family: 'Cairo', sans-serif; background: ${theme.bg}; display: flex; align-items: center; justify-content: center; color: #1e293b; }
.frame-outer { width: 277mm; height: 190mm; border: 6px solid ${theme.borderOuter}; padding: 8mm; background: rgba(255,255,255,0.88); }
.frame-inner { width: 100%; height: 100%; border: 2px solid ${theme.borderInner}; padding: 12mm 16mm; display: flex; flex-direction: column; justify-content: space-between; text-align: center; }
.brand { display: inline-block; margin: 0 auto; padding: 6px 24px; border-radius: 999px; background: ${theme.badgeBg}; color: ${theme.accent}; font-weight: 800; font-size: 20px; }
.title { font-size: 40px; font-weight: 800; color: ${theme.titleColor}; margin-top: 8px; }
.recipient { font-size: 36px; font-weight: 800; color: ${theme.accent}; border-bottom: 2px solid ${theme.borderInner}; display: inline-block; padding: 4px 32px; margin: 8px auto; }
.message { font-size: 19px; line-height: 1.8; color: #334155; max-width: 210mm; margin: 10px auto 0; }
.footer { display: flex; align-items: flex-end; justify-content: space-between; margin-top: 12px; padding-top: 10px; border-top: 1px dashed ${theme.borderInner}; }
.qr img { width: 28mm; height: 28mm; border: 1px solid #cbd5e1; border-radius: 6px; padding: 2px; background: #fff; }
</style></head>
<body>
  <div class="frame-outer"><div class="frame-inner">
    <div><div class="brand">cer-sa3f</div><h1 class="title">شهادة شكر وتقدير</h1><p style="font-size:18px;color:#475569;margin-top:4px;">تُمنح هذه الشهادة بكل فخر واعتزاز إلى</p></div>
    <div><div class="recipient">${escapeHtml(input.recipientName)}</div>${idSpecHtml}<p class="message">${escapeHtml(input.message)}</p></div>
    <div class="footer">
      <div style="text-align:right;font-size:14px;color:#475569;"><div><strong>التاريخ:</strong> ${escapeHtml(input.issueDate)}</div><div dir="ltr" style="text-align:right;"><strong>الرقم:</strong> ${escapeHtml(input.certificateNumber)}</div></div>
      <div><div style="font-size:14px;color:#64748b;">مُقدمة من</div><div style="font-size:22px;font-weight:700;color:${theme.titleColor};">${escapeHtml(input.issuerName)}</div></div>
      <div class="qr"><img src="${input.qrDataUrl}" alt="cer-sa3f QR" /><div style="font-size:10px;color:#64748b;">تحقق عبر cer-sa3f</div></div>
    </div>
  </div></div>
</body></html>`;
}
