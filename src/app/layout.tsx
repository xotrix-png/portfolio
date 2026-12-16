import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Inter_Tight,
  JetBrains_Mono,
  Cormorant_Garamond,
} from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/components/LangProvider";
import { LenisProvider } from "@/components/LenisProvider";
import { SiteCursor } from "@/components/cursor/SiteCursor";

const fraunces = Fraunces({
  subsets: ["latin", "latin-ext"],
  style: ["italic"],
  weight: "variable",
  axes: ["SOFT", "opsz"],
  variable: "--font-fraunces",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin", "cyrillic"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter-tight",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "cyrillic"],
  style: ["italic"],
  weight: ["300", "500"],
  variable: "--font-cormorant",
  display: "swap",
});

const title = "Nucleus Design — Nikita, Designer & Developer";
const description =
  "Independent designer & developer. Branding, landing pages, multipage websites and e-commerce — from the first sketch to live code.";

export const metadata: Metadata = {
  metadataBase: new URL("https://portfolio-six-pi-47.vercel.app"),
  title,
  description,
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Nucleus Design",
    title,
    description,
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Nucleus Design — Nikita, designer & developer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ECE8E0",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${interTight.variable} ${jetbrainsMono.variable} ${cormorant.variable}`}
    >
      <head>
        {/* The browser must not re-apply the pre-reload scroll offset while
            ScrollTrigger pin spacers are still being added (it jumps the page
            into the middle of the pinned Process). Runs before any bundle, so
            ScrollTrigger also records "manual" as the mode to keep. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if('scrollRestoration' in history)history.scrollRestoration='manual'}catch(e){}",
          }}
        />
      </head>
      <body>
        <LangProvider>
          <LenisProvider>{children}</LenisProvider>
          <SiteCursor />
        </LangProvider>
      </body>
    </html>
  );
}
