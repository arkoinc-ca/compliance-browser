// SPDX-License-Identifier: AGPL-3.0-or-later
import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";

// Fonts downloaded at build time — no render-blocking CDN request, no Referer leak.
const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Compliance Browser — Arkoinc",
    template: "%s | Compliance Browser",
  },
  description:
    "Browse, compose, and assess compliance profiles for Canadian, EU, and US privacy regulations. Open-source under AGPL-3.0.",
  keywords: [
    "compliance",
    "GDPR",
    "PIPEDA",
    "CASL",
    "privacy",
    "regulation",
    "OSCAL",
    "open-source",
    "Canada",
  ],
  authors: [{ name: "Arkoinc", url: "https://arkoinc.ca" }],
  openGraph: {
    siteName: "Compliance Browser",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <NavBar />
        <main id="main-content" className="flex-1" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
