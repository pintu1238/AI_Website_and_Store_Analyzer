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
  title: "SignalCart — Shopify conversion checklist audits",
  description:
    "SignalCart scores Shopify storefronts on a 21-point conversion checklist — urgency, trust, product page, and cart — with fixes ranked first.",
  icons: {
    icon: "/images/logo-concepts/05-node-constellation.svg",
    apple: "/images/logo-concepts/05-node-constellation.svg",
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
