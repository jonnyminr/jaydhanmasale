import type { Metadata } from "next";
import localFont from "next/font/local";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/motion/fade-in";
import { AppProviders } from "@/components/providers/app-providers";
import { siteConfig } from "@/config/site";
import { getOptionalSession } from "@/lib/session";
import "./globals.css";

const playfair = localFont({
  src: "./fonts/playfair-display.woff2",
  variable: "--font-serif",
  display: "swap",
  weight: "400 900",
});

const dmSans = localFont({
  src: "./fonts/dm-sans.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "400 700",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.tagline}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "Indian masale",
    "pure Indian spices",
    "stone ground spices",
    "Lakadong haldi",
    "Kashmiri lal mirch",
    "garam masala online",
    "Jaydhan Masale",
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${siteConfig.tagline}`,
    description: siteConfig.description,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getOptionalSession();

  return (
    <html
      lang="en"
      className={`${playfair.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans text-foreground selection:bg-turmeric-200 selection:text-cinnamon-700">
        <AppProviders session={session}>
          <MotionProvider>
            {children}
            <Toaster
              position="bottom-right"
              richColors
              toastOptions={{
                className:
                  "rounded-xl border border-sand-300 bg-cream-50 text-cinnamon-700 shadow-warm",
              }}
            />
          </MotionProvider>
        </AppProviders>
      </body>
    </html>
  );
}
