import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://cer-sa3f.com").replace(/\/$/, "");
  return [
    { url: `${baseUrl}/`, lastModified: new Date(), priority: 1 },
    { url: `${baseUrl}/issue`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/upload`, lastModified: new Date(), priority: 0.9 },
    { url: `${baseUrl}/verify`, lastModified: new Date(), priority: 0.8 },
  ];
}
