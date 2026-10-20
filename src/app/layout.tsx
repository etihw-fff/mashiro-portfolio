import type { Metadata } from "next";
import type { ReactNode } from "react";

import { DM_Mono } from "next/font/google";

import { siteConfig } from "@/lib/site-config";

import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.name,
  description: siteConfig.description || undefined,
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
