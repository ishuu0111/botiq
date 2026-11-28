import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/ui/Navbar";
import { Footer, MobileStickyBar } from "@/components/ui/Footer";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://soniabotiq.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "SONIA BOTIQ | Maggam Work, Blouse Stitching & Computer Embroidery in Vizianagaram",
    template: "%s | SONIA BOTIQ Vizianagaram",
  },
  description:
    "SONIA BOTIQ in Vizianagaram (Owner: Praveen, 7989056532) — Custom blouse stitching, bridal maggam work, computer embroidery designs with prices, langa vonis, frocks, material tops, and men's shirts.",
  keywords: [
    "Sonia Botiq",
    "Sonia Botiq Vizianagaram",
    "Sonia Boutique Vizianagaram",
    "Blouse stitching in Vizianagaram",
    "Maggam work in Vizianagaram",
    "Computer work designs Vizianagaram",
    "Langa voni stitching Vizianagaram",
    "Ladies tailor Vizianagaram",
    "Praveen tailor Vizianagaram",
  ],
  alternates: {
    canonical: "/",
  },
  manifest: "/manifest.json",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "SONIA BOTIQ",
    title: "SONIA BOTIQ | Maggam, Computer Work & Custom Tailoring in Vizianagaram",
    description:
      "Browse computer work & maggam designs with clear prices, upload your own photo to check stitching, or book a call with Praveen (7989056532).",
  },
  twitter: {
    card: "summary_large_image",
    title: "SONIA BOTIQ — Vizianagaram Tailoring & Maggam Studio",
    description:
      "Blouse stitching, maggam work, computer embroidery, langa vonis, frocks & men's shirts. Call Praveen: 7989056532.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const localBusinessSchema = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "SONIA BOTIQ",
    description:
      "Ladies and gents bespoke tailoring shop in Vizianagaram specializing in blouse stitching, bridal maggam work, computer embroidery, langa vonis, frocks, material tops, and men's shirts.",
    url: siteUrl,
    telephone: "+91-7989056532",
    founder: {
      "@type": "Person",
      name: "Praveen",
    },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Vizianagaram",
      addressRegion: "Andhra Pradesh",
      addressCountry: "IN",
    },
    areaServed: "Vizianagaram",
    priceRange: "₹450 - ₹6500",
    openingHours: "Mo-Su 10:00-20:30",
  };

  return (
    <html lang="en">
      <body className="boutique-ivory-bg min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <MobileStickyBar />
      </body>
    </html>
  );
}
