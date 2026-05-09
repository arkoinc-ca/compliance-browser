import type { Metadata } from "next";
import "./globals.css";
import { NavBar } from "@/components/NavBar";
import { Footer } from "@/components/Footer";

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
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
      </head>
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
