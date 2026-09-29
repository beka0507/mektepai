import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return { name: "MektepAI", short_name: "MektepAI", description: "Мектептің интеллектуалды цифрлық ортасы", start_url: "/", display: "standalone", background_color: "#fbfcf9", theme_color: "#246b78", lang: "kk", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }] };
}