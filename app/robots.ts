import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://mektepai.kz";
  return { rules: { userAgent: "*", allow: "/", disallow: "/app/" }, sitemap: `${base}/sitemap.xml` };
}