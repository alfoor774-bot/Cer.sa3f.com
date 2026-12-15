import QRCode from "qrcode";

const QR_OPTIONS: QRCode.QRCodeToDataURLOptions = {
  errorCorrectionLevel: "M",
  margin: 2,
  width: 512,
  color: {
    dark: "#0f172a",
    light: "#ffffff",
  },
};

export async function generateQrDataUrl(targetUrl: string): Promise<string> {
  return QRCode.toDataURL(targetUrl, QR_OPTIONS);
}

export async function generateQrBuffer(targetUrl: string): Promise<Buffer> {
  return QRCode.toBuffer(targetUrl, {
    errorCorrectionLevel: "M",
    margin: 2,
    width: 512,
    type: "png",
  });
}
