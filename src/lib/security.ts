import { customAlphabet } from "nanoid";

const shortCodeGenerator = customAlphabet(
  "23456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz",
  8
);
const certCodeGenerator = customAlphabet("23456789ABCDEFGHJKLMNPQRSTUVWXYZ", 5);

export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

export const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
]);

const BLOCKED_EXTENSIONS = new Set([
  "exe", "bat", "cmd", "sh", "ps1", "js", "mjs", "php", "py", "rb", "html", "htm", "svg", "dll", "msi",
]);

export function generateShortCode(): string {
  return shortCodeGenerator();
}

export function generateCertificateNumber(): string {
  const year = new Date().getFullYear();
  return `CER-SA3F-${year}-${certCodeGenerator()}`;
}

export function sanitizeFileName(name: string): string {
  return name.replace(/[^a-zA-Z0-9._\u0600-\u06FF-]/g, "_").slice(0, 120);
}

function matchesMagicBytes(mimeType: string, buffer: Buffer): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === "application/pdf") return buffer.subarray(0, 1024).toString("latin1").includes("%PDF");
  if (mimeType === "image/png") return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  if (mimeType === "image/jpeg") return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  if (mimeType === "image/gif") return buffer.subarray(0, 3).toString("ascii") === "GIF";
  if (mimeType === "image/webp") return buffer.subarray(0, 4).toString("ascii") === "RIFF";
  return true;
}

export function validateUploadedFile(
  fileName: string,
  mimeType: string,
  size: number,
  buffer: Buffer
): { valid: boolean; error?: string } {
  if (size <= 0 || size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: "حجم الملف يجب ألا يتجاوز 20 ميجابايت." };
  }

  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  if (BLOCKED_EXTENSIONS.has(ext)) {
    return { valid: false, error: "يُمنع رفع الملفات التنفيذية أو البرمجية." };
  }

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    return {
      valid: false,
      error: "نوع الملف غير مدعوم. المسموح: JPG, PNG, WEBP, GIF, PDF, DOCX, XLSX, PPTX, TXT.",
    };
  }

  if (!matchesMagicBytes(mimeType, buffer)) {
    return { valid: false, error: "محتوى الملف لا يطابق نوعه المصرّح به." };
  }

  return { valid: true };
}
