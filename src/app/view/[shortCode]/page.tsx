import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DirectFileRedirectPage({
  params,
}: {
  params: { shortCode: string };
}) {
  const [media, certificate] = await Promise.all([
    prisma.mediaFile.findUnique({ where: { shortCode: params.shortCode } }),
    prisma.certificate.findUnique({ where: { shortCode: params.shortCode } }),
  ]);

  const targetUrl = media?.storageUrl || certificate?.pdfUrl;
  if (!targetUrl) notFound();

  const reqHeaders = headers();
  const ip =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    reqHeaders.get("x-real-ip") ||
    "unknown";
  const userAgent = reqHeaders.get("user-agent") || "unknown";

  await prisma.viewLog
    .create({ data: { shortCode: params.shortCode, ip, userAgent } })
    .catch(() => null);

  redirect(targetUrl);
}
