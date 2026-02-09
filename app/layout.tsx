import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/layout/providers";
import { CartDrawer } from "@/components/layout/cart-drawer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "CartivoX Pro — Premium E-Commerce",
    template: "%s | CartivoX Pro",
  },
  description:
    "Blazing Fast. Beautifully Animated. Built to Scale. Premium e-commerce platform built with Next.js, TypeScript, and Tailwind CSS.",
  keywords: [
    "e-commerce",
    "online store",
    "shopping",
    "next.js",
    "react",
    "premium",
  ],
  authors: [{ name: "CartivoX" }],
  creator: "CartivoX",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: "CartivoX Pro — Premium E-Commerce",
    description: "Blazing Fast. Beautifully Animated. Built to Scale.",
    siteName: "CartivoX Pro",
  },
  twitter: {
    card: "summary_large_image",
    title: "CartivoX Pro — Premium E-Commerce",
    description: "Blazing Fast. Beautifully Animated. Built to Scale.",
  },
  robots: {
    index: true,
    follow: true,
  },
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <CartDrawer />
        </Providers>
      </body>
    </html>
  );
}
