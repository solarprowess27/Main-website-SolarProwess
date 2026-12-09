import type { Metadata } from "next";
import { DM_Sans, Outfit } from "next/font/google";
import { Suspense, type ReactNode } from "react";
import { AttributionCapture } from "@/components/AttributionCapture";
import { IconSprite } from "@/components/IconSprite";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Solar Prowess | Rooftop Solar Solutions",
  description:
    "Reduce electricity bills and switch to clean renewable energy with MNRE-compliant rooftop solar solutions engineered for maximum savings, solar subsidies, and 25-year reliability.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`scroll-smooth ${dmSans.variable} ${outfit.variable}`}
    >
      <body className="bg-surface font-body-md text-body-md text-on-surface antialiased selection:bg-emerald-500/20 selection:text-emerald-950">
        <IconSprite />
        <Suspense fallback={null}>
          <AttributionCapture />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
