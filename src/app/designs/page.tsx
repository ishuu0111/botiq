"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Clock, IndianRupee, MessageCircle, Search, Sparkles } from "lucide-react";
import type { DesignItem } from "@/lib/backend/types";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const CATEGORIES = [
  "All",
  "Computer Work",
  "Maggam Work",
  "Blouse Stitching",
  "Langa Voni",
  "Frocks & Gowns",
  "Material Tops",
  "Men's Shirts & Kurtas",
];

const BUDGET_FILTERS = [
  { label: "All Prices", value: "" },
  { label: "Under ₹1,000", value: "1000" },
  { label: "Under ₹2,000", value: "2000" },
  { label: "Under ₹4,000", value: "4000" },
];

/* Category-specific background images from Unsplash */
const CATEGORY_IMAGES: Record<string, string> = {
  "Computer Work": "https://images.unsplash.com/photo-1558171813-4c088753af8f?w=400&h=250&fit=crop",
  "Maggam Work": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=250&fit=crop",
  "Blouse Stitching": "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=250&fit=crop",
  "Langa Voni": "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=400&h=250&fit=crop",
  "Frocks & Gowns": "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=400&h=250&fit=crop",
  "Material Tops": "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=400&h=250&fit=crop",
  "Men's Shirts & Kurtas": "https://images.unsplash.com/photo-1612722432474-b971cdcea546?w=400&h=250&fit=crop",
};

function MotifIllustration({ style, accent }: { style: DesignItem["motifStyle"]; accent: string }) {
  return (
    <svg viewBox="0 0 120 72" className="w-28 h-16 mx-auto opacity-95" fill="none">
      {style === "peacock" && (
        <>
          <path
            d="M25 56C20 38 30 18 52 16C68 15 74 28 62 38C54 44 45 38 48 30"
            stroke={accent}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle cx="53" cy="29" r="4" fill={accent} />
          <path d="M62 38C76 42 88 50 96 56" stroke={accent} strokeWidth="1.8" strokeDasharray="3 3" />
        </>
      )}
      {style === "temple" && (
        <>
          <path d="M22 56L40 24L60 12L80 24L98 56" stroke={accent} strokeWidth="2.4" strokeLinejoin="round" />
          <circle cx="60" cy="34" r="7" stroke={accent} strokeWidth="2" />
          <circle cx="60" cy="12" r="3" fill={accent} />
        </>
      )}
      {style === "floral" && (
        <>
          <circle cx="60" cy="36" r="6" fill={accent} />
          <circle cx="60" cy="20" r="8" stroke={accent} strokeWidth="1.8" />
          <circle cx="60" cy="52" r="8" stroke={accent} strokeWidth="1.8" />
          <circle cx="44" cy="36" r="8" stroke={accent} strokeWidth="1.8" />
          <circle cx="76" cy="36" r="8" stroke={accent} strokeWidth="1.8" />
        </>
      )}
      {style === "geometric" && (
        <>
          <polygon points="60,12 86,36 60,60 34,36" stroke={accent} strokeWidth="2.2" />
          <polygon points="60,22 76,36 60,50 44,36" stroke={accent} strokeWidth="1.5" />
          <circle cx="60" cy="36" r="3.5" fill={accent} />
        </>
      )}
      {style === "classic" && (
        <>
          <path d="M24 24Q60 56 96 24" stroke={accent} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="46" cy="40" r="3" fill={accent} />
          <circle cx="60" cy="43" r="3.5" fill={accent} />
          <circle cx="74" cy="40" r="3" fill={accent} />
        </>
      )}
    </svg>
  );
}

function DesignsCatalogInner() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") ?? "All";

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [designs, setDesigns] = useState<DesignItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (category !== "All") params.set("category", category);
    if (search.trim()) params.set("q", search.trim());
    if (maxPrice) params.set("maxPrice", maxPrice);

    fetch(`/api/designs?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (active) {
          setDesigns(data.designs ?? []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, search, maxPrice]);

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 max-w-6xl mx-auto">
      <ScrollReveal>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#8b1e3f]/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-bold mb-3">
              SONIA BOTIQ &bull; Vizianagaram
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold text-[#1f1712]">
              Designs &amp; Clear Prices
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#5e5045]">
              Explore computer work, maggam work, and stitching designs with prices. Tap any design to
              ask on WhatsApp.
            </p>
          </div>

          <Link
            href="/custom-check"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b1e3f] hover:bg-[#68122d] text-white font-semibold px-5 py-3 text-sm transition shadow-md hover:-translate-y-0.5"
          >
            <Sparkles className="w-4 h-4 text-[#f7df94]" />
            <span>Have Another Photo? Upload Here</span>
          </Link>
        </div>
      </ScrollReveal>

      {/* Search + Budget Filters */}
      <ScrollReveal animation="reveal-up" delay={100}>
        <div className="rounded-2xl brass-border-strong bg-white p-4 sm:p-5 mb-8 space-y-4 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 relative">
              <Search className="w-4 h-4 text-[#8b1e3f] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search peacock, bridal, boat neck, frock, shirt, or design code..."
                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] pl-10 pr-4 py-2.5 text-sm text-[#1f1712] placeholder:text-[#8f806e] focus:outline-none focus:border-[#8b1e3f] transition"
              />
            </div>
            <div className="md:col-span-4">
              <select
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f] transition"
              >
                {BUDGET_FILTERS.map((b) => (
                  <option key={b.label} value={b.value}>
                    {b.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Category Pills */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 cursor-pointer ${
                  category === cat
                    ? "bg-[#8b1e3f] text-white font-semibold shadow-md scale-105"
                    : "bg-[#f6efe2] text-[#4a3c31] border border-[#e3d5bc] hover:border-[#b8860b] hover:scale-105"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Results Grid with 3D Hover Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-[#f3eadb] animate-pulse brass-border" />
          ))}
        </div>
      ) : designs.length === 0 ? (
        <ScrollReveal>
          <div className="rounded-2xl brass-border-strong bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-medium text-[#1f1712]">No matching designs found.</p>
            <p className="mt-2 text-sm text-[#5e5045]">
              You can upload your own photo and we will tell you if we can stitch it!
            </p>
            <Link
              href="/custom-check"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#8b1e3f] text-white font-semibold px-5 py-2.5 text-sm"
            >
              Upload Your Design Photo
            </Link>
          </div>
        </ScrollReveal>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 perspective-1200">
          {designs.map((d, idx) => {
            const waMsg = encodeURIComponent(
              `Hi, I like design ${d.code} (${d.title}) on Sonia Botiq (₹${d.priceMin} - ₹${d.priceMax}). Can we book this?`
            );
            const bgImage = CATEGORY_IMAGES[d.category] || "";
            return (
              <ScrollReveal key={d.id} animation="reveal-up" delay={idx * 80}>
                <div className="card-3d-hover rounded-2xl brass-border-strong bg-white overflow-hidden flex flex-col justify-between shadow-sm h-full">
                  <div>
                    <div
                      className="relative p-6 border-b border-[#b8860b]/25 flex flex-col justify-between min-h-[160px]"
                      style={{ backgroundColor: d.silkColor }}
                    >
                      {/* Uploaded photo or Category background image */}
                      {d.imageUrl ? (
                        <div className="absolute inset-0">
                          <img src={d.imageUrl} alt={d.title} className="w-full h-full object-cover" loading="lazy" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-black/25" />
                        </div>
                      ) : bgImage ? (
                        <div className="absolute inset-0 opacity-15">
                          <img src={bgImage} alt="" className="w-full h-full object-cover" loading="lazy" />
                        </div>
                      ) : null}
                      <div className="relative z-10 flex items-center justify-between text-[11px]">
                        <span className="rounded-full bg-black/45 backdrop-blur-sm px-2.5 py-0.5 text-[#f7df94] font-medium">
                          {d.code}
                        </span>
                        <span className="rounded-full bg-black/45 backdrop-blur-sm px-2.5 py-0.5 text-white">
                          {d.workPlacement}
                        </span>
                      </div>
                      <div className="relative z-10 my-4 min-h-[64px]">
                        {!d.imageUrl && (
                          <MotifIllustration style={d.motifStyle} accent={d.accentColor} />
                        )}
                      </div>
                      <p className="relative z-10 text-center text-[11px] text-white/90">
                        Best on: {d.fabricRecommended}
                      </p>
                    </div>

                    <div className="p-5 space-y-2">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#8b1e3f] font-semibold">
                        {d.category}
                      </span>
                      <h2 className="text-xl font-semibold text-[#1f1712] leading-snug">{d.title}</h2>
                      <p className="text-xs sm:text-sm text-[#5e5045] leading-relaxed">
                        {d.simpleNote}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-2 space-y-3">
                    <div className="flex items-center justify-between border-t border-[#efe4d2] pt-3">
                      <div className="flex items-center gap-1 text-[#68122d] font-bold">
                        <IndianRupee className="w-4 h-4" />
                        <span>
                          {d.priceMin.toLocaleString("en-IN")} – {d.priceMax.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-[#5e5045]">
                        <Clock className="w-3.5 h-3.5 text-[#b8860b]" />
                        <span>{d.turnaroundDays} days</span>
                      </div>
                    </div>

                    <a
                      href={`https://wa.me/917989056532?text=${waMsg}`}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#fdf9f2] border border-[#8b1e3f]/40 hover:bg-[#8b1e3f] hover:text-white text-[#68122d] font-semibold py-2.5 text-xs sm:text-sm transition-all duration-300"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Ask on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DesignsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-[#5e5045]">Loading designs...</div>}>
      <DesignsCatalogInner />
    </Suspense>
  );
}
