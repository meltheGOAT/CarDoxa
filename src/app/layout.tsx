import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../index.css";
import Providers from "@/components/Providers";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "CarDoxa | Uncover the Truth About Your Vehicle",
    template: "%s | CarDoxa",
  },
  description:
    "Get detailed vehicle history reports directly from the source. Decode any VIN instantly with accident history, recall data, auction records, and more.",
  keywords: [
    "VIN decoder",
    "vehicle history report",
    "car history",
    "VIN check",
    "accident history",
    "recall check",
    "CarDoxa",
  ],
  authors: [{ name: "CarDoxa" }],
  creator: "CarDoxa",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://cardoxa.com",
  ),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "CarDoxa",
    title: "CarDoxa | Uncover the Truth About Your Vehicle",
    description:
      "Decode any VIN instantly. Get comprehensive vehicle history reports with accident, recall, and auction data.",
    images: ["/CarDoxa256.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "CarDoxa | Uncover the Truth About Your Vehicle",
    description:
      "Decode any VIN instantly. Get comprehensive vehicle history reports with accident, recall, and auction data.",
    images: ["/CarDoxa256.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/CarDoxa256.png",
    shortcut: "/CarDoxa256.png",
    apple: "/CarDoxa256.png",
  },
};

import { IdleLogoutProvider } from "@/components/providers/IdleLogoutProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <IdleLogoutProvider>
            <div className="min-h-screen flex flex-col">
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
            </div>
            <Toaster />
            <Sonner />
          </IdleLogoutProvider>
        </Providers>
      </body>
    </html>
  );
}
