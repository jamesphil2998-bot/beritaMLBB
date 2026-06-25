import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import MatchTicker from "@/components/MatchTicker";
import Footer from "@/components/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "BeritaMLBB | Mobile Legends News, Patch Updates & Live Matches",
  description: "Get real-time Mobile Legends: Bang Bang (MLBB) esports match results, upcoming tournament schedules, official patch note buffs/nerfs, and rank guides.",
  keywords: "MLBB, Mobile Legends, MPL Malaysia, MPL Indonesia, M5, M6, esports, live scores, patch updates, guides",
  authors: [{ name: "BeritaMLBB Team" }]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-obsidian text-foreground">
        <Navbar />
        <MatchTicker />
        <main className="flex-grow flex flex-col">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
