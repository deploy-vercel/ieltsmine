import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Navbar } from "@/components/layout/navbar";
import { PWARegister } from "@/components/pwa-register";
import "./globals.css";

const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const bengali = Noto_Sans_Bengali({ subsets: ["bengali"], variable: "--font-bengali", display: "swap" });


export const metadata: Metadata = {
  title: {
    default: "IELTSMINE – Dig deep. Find your band score.",
    template: "%s · IELTSMINE",
  },
  description:
    "IELTSMINE is an IELTS preparation platform for Bangla speakers: learn vocabulary, idioms and connectors with Bangla meanings, take randomized tests, and get AI feedback on your writing, speaking and translation.",
  applicationName: "IELTSMINE",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "IELTSMINE",
  },
  formatDetection: {
    telephone: false,
  },
  category: "education",
};

export const viewport: Viewport = { themeColor: "#0b1b2b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${fraunces.variable} ${jakarta.variable} ${bengali.variable}`}>
      <body className="flex min-h-dvh flex-col" suppressHydrationWarning>
        <PWARegister />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink-900 focus:px-4 focus:py-2 focus:text-white"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
