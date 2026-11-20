import { Suspense, type CSSProperties, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import { UniverseMount } from "@/components/canvas/UniverseMount";
import { AppBoot } from "@/components/dom/AppBoot";
import { Chrome } from "@/components/dom/Chrome";
import { Cursor } from "@/components/dom/Cursor";
import { EasterEgg, SoundController } from "@/components/dom/Extras";
import { TabPresence } from "@/components/dom/Touches";
import { HudCard } from "@/components/dom/HudCard";
import { LoaderOverlay } from "@/components/dom/LoaderOverlay";
import { PulseFeed } from "@/components/dom/PulseFeed";
import { PortalController } from "@/components/dom/PortalController";
import { identity, meta } from "@/data/content";
import { modeBootScript } from "@/lib/mode";
import { motionCssVars } from "@/lib/motion";
import { siteUrl } from "@/lib/site";
import { palette, paletteCssVars } from "@/lib/tokens";
import "./globals.css";

const clash = localFont({
  src: "../public/fonts/ClashDisplay-Variable.woff2",
  variable: "--font-clash",
  weight: "200 700",
  display: "block",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "block",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: meta.title,
  description: meta.description,
  openGraph: {
    type: "website",
    siteName: identity.name,
    title: meta.title,
    description: meta.description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: meta.title, description: meta.description },
};

export const viewport: Viewport = {
  themeColor: palette.base,
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const tokens = { ...paletteCssVars, ...motionCssVars } as CSSProperties;
  return (
    <html
      lang="en"
      data-mode="plain"
      className={`${clash.variable} ${jetbrains.variable}`}
      style={tokens}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeBootScript }} />
      </head>
      <body>
        <UniverseMount />
        <Chrome />
        <main>{children}</main>
        <LoaderOverlay />
        <HudCard />
        <Cursor />
        <SoundController />
        <EasterEgg />
        <Suspense fallback={null}>
          <PulseFeed />
        </Suspense>
        <TabPresence />
        {/* These read the URL; Suspense keeps the rest of the shell static. */}
        <Suspense fallback={null}>
          <PortalController />
          <AppBoot />
        </Suspense>
      </body>
    </html>
  );
}
