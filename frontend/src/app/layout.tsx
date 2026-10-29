import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";

import { AppProviders } from "@/components/providers/AppProviders";
import "./globals.css";

const inter = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AI Website Analyzer — Search, Performance & Accessibility Audits",
  description:
    "AI-powered website analyzer that scores search visibility, performance, accessibility, and UI/UX, then tells you what to fix first.",
  icons: {
    icon: "/images/ai-analyzer-mark.svg",
    apple: "/images/ai-analyzer-mark.svg",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased light`}
      style={{ colorScheme: "light" }}
    >
      <body className={`${inter.className} flex min-h-full flex-col bg-white`} suppressHydrationWarning>
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
