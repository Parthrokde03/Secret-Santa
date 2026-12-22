import type { Metadata, Viewport } from "next";
import { Anek_Devanagari, Kalam } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

// Both families cover Latin and Devanagari, so names render in either script.
const sans = Anek_Devanagari({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const hand = Kalam({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-hand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Secret Santa",
  description: "Draw names for your company gift exchange and share one private link per person.",
};

export const viewport: Viewport = { themeColor: "#f7cfd0" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${hand.variable}`}>
      <body>{children}</body>
    </html>
  );
}
