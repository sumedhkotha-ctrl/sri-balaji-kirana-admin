import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Sri Balaji Kirana | Your Trusted Neighbourhood Grocery Store",
    template: "%s | Sri Balaji Kirana",
  },
  description:
    "Shop fresh rice, pulses, atta, cold-pressed cooking oils, spices, dairy, dry fruits, and everyday household essentials from Sri Balaji Kirana with easy WhatsApp ordering.",
  keywords: [
    "Sri Balaji Kirana",
    "Indian grocery store",
    "neighbourhood kirana",
    "online grocery WhatsApp order",
    "rice pulses spices atta",
  ],
  openGraph: {
    title: "Sri Balaji Kirana | Your Trusted Neighbourhood Grocery Store",
    description:
      "Quality staples, spices, cooking oils, and daily essentials delivered with neighbourhood trust.",
    type: "website",
    locale: "en_IN",
    siteName: "Sri Balaji Kirana",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#faf6ec] text-[#1f2421]">
        {children}
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
