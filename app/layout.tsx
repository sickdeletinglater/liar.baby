import { display, ui } from "./fonts";
import { SITE_DESCRIPTION, SITE_HOST, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./landing.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_HOST,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: "technology",
  keywords: [
    "browser tools",
    "web tools",
    "image converter",
    "background remover",
    "base64 encoder",
    "json formatter",
    "password generator",
    "qr code generator",
    "audio editor",
    "word counter",
    "jwt decoder",
    "pdf tools",
    "video editor",
    "colour tools",
    "font tools",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${ui.variable} ${display.variable}`}
      data-theme="dark"
    >
      <body className="landing flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
