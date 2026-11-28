import React from "react";
import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { SoniaLogo } from "@/components/brand/SoniaLogo";

export function Footer() {
  return (
    <footer className="border-t-2 border-[#d4a437]/40 bg-[#4d1022] text-[#f6efe2] pb-24 md:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div>
          <SoniaLogo darkText={false} />
          <p className="mt-4 text-sm leading-relaxed text-[#ebd9c8]">
            Complete ladies &amp; gents tailoring in Vizianagaram. Blouse stitching, hand maggam
            work, computer embroidery, langa vonis, frocks, material tops, and men&apos;s shirts.
          </p>
        </div>

        <div>
          <h4 className="text-sm uppercase tracking-[0.18em] text-[#f7df94] font-semibold">
            Quick Links
          </h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link href="/designs" className="hover:text-[#f7df94] transition">
                Browse Designs &amp; Prices
              </Link>
            </li>
            <li>
              <Link href="/custom-check" className="hover:text-[#f7df94] transition">
                Upload Your Design Photo
              </Link>
            </li>
            <li>
              <Link href="/book-call" className="hover:text-[#f7df94] transition">
                Book a Call or Shop Visit
              </Link>
            </li>
            <li>
              <Link href="/qr-poster" className="hover:text-[#f7df94] transition">
                Shop QR Code Poster
              </Link>
            </li>
            <li>
              <Link href="/admin" className="text-[#e5d4c2]/80 hover:text-[#f7df94] transition">
                Admin Login
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm uppercase tracking-[0.18em] text-[#f7df94] font-semibold">
            Visit or Call Us
          </h4>
          <div className="mt-4 space-y-3 text-sm">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#f7df94] shrink-0 mt-0.5" />
              <span>
                <strong>SONIA BOTIQ</strong> (Owner: Praveen)
                <br />
                Vizianagaram, Andhra Pradesh
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#f7df94] shrink-0" />
              <a href="tel:7989056532" className="hover:text-[#f7df94] font-semibold">
                +91 7989056532
              </a>
            </p>
            <a
              href="https://wa.me/917989056532?text=Hi%2C%20I%20visited%20the%20Sonia%20Botiq%20website%20and%20want%20to%20ask%20about%20stitching."
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#d4a437] px-3.5 py-2 text-xs font-semibold text-[#1f1712] hover:bg-[#f3dc8a] transition"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 py-4 text-center text-xs text-[#e5d4c2]">
        &copy; {new Date().getFullYear()} SONIA BOTIQ &bull; Vizianagaram, Andhra Pradesh
      </div>
    </footer>
  );
}

export function MobileStickyBar() {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#b8860b]/35 bg-[#fdf9f2]/95 backdrop-blur-md px-3 py-2.5 flex items-center gap-2 shadow-lg">
      <a
        href="tel:7989056532"
        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-white border border-[#8b1e3f]/40 text-[#68122d] py-2.5 text-xs font-semibold"
      >
        <Phone className="w-3.5 h-3.5" />
        <span>Call Now</span>
      </a>
      <a
        href="https://wa.me/917989056532?text=Hi%2C%20I%20want%20to%20check%20stitching%20at%20Sonia%20Botiq."
        target="_blank"
        rel="noreferrer"
        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#8b1e3f] text-white py-2.5 text-xs font-semibold"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
