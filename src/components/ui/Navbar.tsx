"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";
import { SoniaLogo } from "@/components/brand/SoniaLogo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/designs", label: "Designs & Prices" },
  { href: "/custom-check", label: "Upload Your Design" },
  { href: "/book-call", label: "Book a Call" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b border-[#b8860b]/25 backdrop-blur-md transition-all duration-300 ${
        scrolled
          ? "bg-[#fdf9f2]/98 shadow-md"
          : "bg-[#fdf9f2]/95 shadow-xs"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0">
          <SoniaLogo darkText />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative text-sm text-[#3d3128] hover:text-[#8b1e3f] transition font-medium group"
            >
              {link.label}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#8b1e3f] transition-all duration-300 group-hover:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <a
            href="tel:7989056532"
            className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#8b1e3f] hover:bg-[#68122d] text-white font-semibold px-4 py-2 text-xs sm:text-sm transition shadow-sm hover:shadow-md hover:-translate-y-0.5"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>7989056532</span>
          </a>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle Menu"
            className="md:hidden p-2 rounded-lg border border-[#b8860b]/35 text-[#68122d]"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      <div
        className={`md:hidden border-t border-[#b8860b]/20 bg-[#fdf9f2] overflow-hidden transition-all duration-300 ${
          open ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm text-[#1f1712] font-medium hover:bg-[#f3e9d6] transition"
            >
              {link.label}
            </Link>
          ))}
          <a
            href="tel:7989056532"
            className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#8b1e3f] text-white font-semibold py-2.5 text-sm"
          >
            <Phone className="w-4 h-4" />
            <span>Call: 7989056532</span>
          </a>
        </div>
      </div>
    </header>
  );
}
