import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "https://mektepai.kz";
  const pages = ["", "features", "ai", "for-students", "for-teachers", "for-parents", "for-administration", "security", "how-it-works", "faq"];
  return pages.map((page) => ({ url: `${base}/${page}`, changeFrequency: "monthly", priority: page ? 0.7 : 1 }));
}