import type { Metadata, Viewport } from "next";
import "./globals.css";
import { inter, baiJamjuree, noaVoren } from "./fonts";
import SmoothScroll from "@/components/smooth-scroll";
import { NavigationProvider } from "@/components/navigation-provider";
import {
  ConsentedAnalytics,
  CookieConsentProvider,
} from "@/components/cookie-consent";
import { buildNavigationItems } from "@/data/navigation";
import { getSBUs } from "@/lib/db/queries/solutions";

export const metadata: Metadata = {
  title: "CHEMDIST GROUP | Science · Engineering · Technology",
  description:
    "Integrated process technologies, engineered systems and advanced separation solutions for evolving industrial needs.",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/icon-light-32x32.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/icon-dark-32x32.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/apple-icon.png",
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "white" },
    { media: "(prefers-color-scheme: dark)", color: "black" },
  ],
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const navigationItems = buildNavigationItems(await getSBUs());

  return (
    <html
      lang="en"
      className={`${inter.variable} ${baiJamjuree.variable} ${noaVoren.variable}`}
    >
      <body className="antialiased">
        <NavigationProvider items={navigationItems}>
          <CookieConsentProvider>
            <SmoothScroll>{children}</SmoothScroll>
            <ConsentedAnalytics />
          </CookieConsentProvider>
        </NavigationProvider>
      </body>
    </html>
  );
}