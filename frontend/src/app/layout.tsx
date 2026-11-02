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

const themeInitScript = `(function(){try{var t=localStorage.getItem("signalcart-theme");if(t!=="dark"&&t!=="light")t="dark";var r=document.documentElement;r.classList.toggle("dark",t==="dark");r.classList.toggle("light",t==="light");r.style.colorScheme=t;r.dataset.theme=t;}catch(e){var r=document.documentElement;r.classList.add("dark");r.classList.remove("light");r.style.colorScheme="dark";r.dataset.theme="dark";}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased dark`}
      style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${inter.className} flex min-h-full flex-col bg-[var(--background)] text-[var(--foreground)]`}
        suppressHydrationWarning
      >
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
