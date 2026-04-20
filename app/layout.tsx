import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Cormorant_Garamond, Geist_Mono, Manrope } from "next/font/google";

import { ServiceWorkerBootstrap } from "@/components/pwa/service-worker-bootstrap";
import { defaultLocale, isLocale } from "@/lib/i18n/config";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Day Counter",
  description: "Count how many days have passed since your chosen date.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Day Counter",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icon-192.svg",
    icon: [
      { url: "/icon-192.svg", sizes: "192x192", type: "image/svg+xml" },
      { url: "/icon-512.svg", sizes: "512x512", type: "image/svg+xml" },
    ],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: "#203b84",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestHeaders = await headers();
  const localeHeader = requestHeaders.get("x-locale");
  const htmlLang = localeHeader && isLocale(localeHeader) ? localeHeader : defaultLocale;

  return (
    <html lang={htmlLang}>
      <body
        className={`${manrope.variable} ${cormorant.variable} ${geistMono.variable} antialiased`}
      >
        <ServiceWorkerBootstrap />
        {children}
      </body>
    </html>
  );
}
