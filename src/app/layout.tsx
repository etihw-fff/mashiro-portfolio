import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { DM_Mono } from "next/font/google";

import { siteConfig } from "@/lib/site-config";

import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description,

  ...(siteConfig.url
    ? {
        metadataBase: new URL(siteConfig.url),
        alternates: {
          canonical: siteConfig.url,
        },
      }
    : {}),

  openGraph: {
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    type: "website",
    locale: "ja_JP",
    ...(siteConfig.url ? { url: siteConfig.url } : {}),
  },

  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
  },

  appleWebApp: {
    capable: true,
    title: siteConfig.name,
    statusBarStyle: "black",
  },
};

export const viewport: Viewport = {
  themeColor: "#0f0f0f",
  colorScheme: "dark",
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

const dmMono = DM_Mono({
  weight: ["500"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-dm-mono",
});

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ja" className={dmMono.variable}>
      <body>{children}</body>
    </html>
  );
}
