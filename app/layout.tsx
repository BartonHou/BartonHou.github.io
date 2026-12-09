import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";
import "./legacy.css";
import LegacyInit from "@/components/LegacyInit";
import TopBar from "@/components/TopBar";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Jingyuan Hou — Machine learning and software",
  description:
    "Résumé of Jingyuan Hou: soil-moisture forecasting from satellite data, time-series tokenization, a translation platform and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}>
      <body>
        <TopBar />
        {children}
        <LegacyInit />
      </body>
    </html>
  );
}
