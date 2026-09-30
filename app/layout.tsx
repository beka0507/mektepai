import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/manrope";
import "@fontsource/noto-sans/400.css";
import "@fontsource/noto-sans/500.css";
import "@fontsource/noto-sans/600.css";
import "@fontsource/noto-sans/700.css";
import "./globals.css";
import "./student-ui-import.css";
import "./teacher-ui-import.css";
import "./notification-ui-import.css";
import "./knowledge-base-ui.css";

export const metadata: Metadata = {
  title: { default: "MektepAI.kz — Мектептің интеллектуалды цифрлық ортасы", template: "%s | MektepAI" },
  description: "Оқу, ақпарат, AI және мектеп өмірі — бір жерде.",
  openGraph: { title: "MektepAI.kz — Мектептің интеллектуалды цифрлық ортасы", description: "Мектеп өміріне арналған интеллектуалды цифрлық орта.", locale: "kk_KZ", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="kk"><body>{children}</body></html>;
}
