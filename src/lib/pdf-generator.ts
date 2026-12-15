import puppeteer from "puppeteer-core";
import chromium from "@sparticuz/chromium";
import { CertificateRenderInput, renderCertificateHtml } from "./certificate-templates";

export async function generateCertificatePdf(
  input: CertificateRenderInput
): Promise<Buffer> {
  const html = renderCertificateHtml(input);
  const isProd = process.env.NODE_ENV === "production";

  const executablePath = isProd
    ? await chromium.executablePath()
    : process.env.CHROME_EXECUTABLE_PATH ||
      (process.platform === "darwin"
        ? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
        : process.platform === "win32"
        ? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe"
        : "/usr/bin/chromium-browser");

  const browser = await puppeteer.launch({
    args: isProd ? chromium.args : ["--no-sandbox", "--disable-setuid-sandbox"],
    defaultViewport: { width: 1123, height: 794 },
    executablePath,
    headless: true,
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "networkidle0" });
    const pdfUint8 = await page.pdf({
      format: "A4",
      landscape: true,
      printBackground: true,
      preferCSSPageSize: true,
    });
    return Buffer.from(pdfUint8);
  } finally {
    await browser.close();
  }
}
