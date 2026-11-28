"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Camera, ChevronDown, Search, Sparkles, Star } from "lucide-react";
import type { SiteConfig } from "@/lib/backend/types";

const HERO_IMAGES = [
  {
    url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1200&h=800&fit=crop&q=80",
    alt: "Bridal maggam work blouse with zardozi embroidery",
    label: "Bridal Maggam Work",
  },
  {
    url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1200&h=800&fit=crop&q=80",
    alt: "Designer silk saree blouse with embroidery",
    label: "Designer Silk Blouse",
  },
  {
    url: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=1200&h=800&fit=crop&q=80",
    alt: "Traditional Indian wedding outfit with intricate embroidery",
    label: "Wedding Collection",
  },
  {
    url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1200&h=800&fit=crop&q=80",
    alt: "Hand embroidered traditional textile design",
    label: "Hand Embroidery Art",
  },
];

export function HeroSection() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);

  useEffect(() => {
    setLoaded(true);
    fetch("/api/site-config", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.siteConfig) setSiteConfig(d.siteConfig);
      })
      .catch(() => {});

    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="relative min-h-[92vh] flex items-center overflow-hidden">
      {/* Animated background images with Ken Burns effect */}
      <div className="absolute inset-0">
        {HERO_IMAGES.map((img, idx) => (
          <div
            key={img.label}
            className="absolute inset-0"
            style={{
              opacity: activeIdx === idx ? 1 : 0,
              transition: "opacity 1.5s ease-in-out",
            }}
          >
            <img
              src={img.url}
              alt={img.alt}
              className="w-full h-full object-cover"
              style={{
                transform: activeIdx === idx ? "scale(1.05)" : "scale(1)",
                transition: "transform 8s ease-out",
              }}
              loading={idx === 0 ? "eager" : "lazy"}
            />
          </div>
        ))}

        {/* Warm gradient overlays for readability */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#fdf9f2]/95 via-[#fdf9f2]/75 to-[#fdf9f2]/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#fdf9f2] via-transparent to-transparent" />

        {/* Animated gold shimmer line */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#d4a437] to-transparent animate-shimmer" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 w-full">
        {siteConfig?.announcementBanner && (
          <div className="mb-6 inline-flex items-center gap-2 rounded-2xl bg-[#8b1e3f] text-white px-4 py-2 text-xs sm:text-sm font-semibold shadow-lg">
            <Sparkles className="w-4 h-4 text-[#f7df94] shrink-0" />
            <span>{siteConfig.announcementBanner}</span>
          </div>
        )}
        <div className="max-w-2xl">
          {/* Animated badge */}
          <div
            className={`inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-sm brass-border-strong px-4 py-2 shadow-lg transition-all duration-700 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
            }`}
          >
            <div className="flex -space-x-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3 h-3 text-[#d4a437] fill-[#d4a437]" />
              ))}
            </div>
            <span className="text-xs font-semibold text-[#68122d]">
              {siteConfig?.heroBadge || "Trusted by 500+ Families in Vizianagaram"}
            </span>
          </div>

          {/* Main Heading */}
          <h1
            className={`mt-6 text-4xl sm:text-5xl lg:text-[3.6rem] font-bold leading-[1.08] text-[#1f1712] transition-all duration-1000 delay-200 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            {siteConfig?.heroTitlePrefix || "Stunning"}{" "}
            <span className="text-[#8b1e3f] relative inline-block">
              {siteConfig?.heroTitleHighlight || "Maggam"}
              <svg className="absolute -bottom-1 left-0 w-full h-2" viewBox="0 0 200 8">
                <path
                  d="M0 6 Q50 0 100 4 Q150 8 200 2"
                  stroke="#d4a437"
                  strokeWidth="2.5"
                  fill="none"
                  className="animate-draw-line"
                />
              </svg>
            </span>{" "}
            {siteConfig?.heroTitleSuffix || "& Computer Work That Turns Heads."}
          </h1>

          <p
            className={`mt-5 text-lg sm:text-xl text-[#4a3c31] leading-relaxed transition-all duration-1000 delay-400 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            {siteConfig?.heroSubtitle || (
              <>
                Blouse stitching, bridal embroidery, langa vonis, frocks, kurtis &amp; men&apos;s
                shirts — all crafted with love in <strong className="text-[#0f4c45]">Vizianagaram</strong>.
              </>
            )}
          </p>

          {/* CTA Buttons */}
          <div
            className={`mt-8 flex flex-col sm:flex-row gap-3 transition-all duration-1000 delay-500 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            <Link
              href="/designs"
              className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#8b1e3f] hover:bg-[#68122d] text-white font-bold px-7 py-4 text-base transition-all duration-300 shadow-xl hover:shadow-2xl hover:shadow-[#8b1e3f]/30 hover:-translate-y-0.5"
            >
              <Search className="w-5 h-5" />
              <span>Browse 100+ Designs &amp; Prices</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/custom-check"
              className="group inline-flex items-center justify-center gap-2.5 rounded-2xl bg-white hover:bg-[#f6efe2] brass-border-strong text-[#1f1712] font-bold px-7 py-4 text-base transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5"
            >
              <Camera className="w-5 h-5 text-[#8b1e3f]" />
              <span>Upload Your Photo &amp; Get Quote</span>
            </Link>
          </div>

          {/* Quick Stats */}
          <div
            className={`mt-10 flex flex-wrap gap-6 sm:gap-10 transition-all duration-1000 delay-700 ${
              loaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
          >
            {[
              { num: "500+", label: "Happy Customers" },
              { num: "100+", label: "Design Options" },
              { num: "2-7", label: "Days Delivery" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl sm:text-3xl font-bold text-[#8b1e3f]">{stat.num}</p>
                <p className="text-xs sm:text-sm text-[#5e5045] font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Image Slide Indicators */}
        <div
          className={`mt-10 flex items-center gap-3 transition-all duration-1000 delay-[800ms] ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        >
          {HERO_IMAGES.map((img, idx) => (
            <button
              key={img.label}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-300 cursor-pointer ${
                activeIdx === idx
                  ? "bg-[#8b1e3f] text-white border-[#8b1e3f] shadow-lg"
                  : "bg-white/80 text-[#5e5045] border-[#d4c3a3] hover:border-[#8b1e3f]"
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span className="hidden sm:inline">{img.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 animate-bounce">
        <ChevronDown className="w-6 h-6 text-[#8b1e3f]" />
      </div>
    </section>
  );
}
