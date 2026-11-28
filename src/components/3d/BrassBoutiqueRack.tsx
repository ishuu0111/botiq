"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, IndianRupee } from "lucide-react";
import type { ServiceCategory } from "@/lib/backend/types";

interface RackGarment {
  category: ServiceCategory;
  shortLabel: string;
  startingPrice: string;
  days: string;
  description: string;
  silkColor: string;
  zariColor: string;
}

const RACK_ITEMS: RackGarment[] = [
  {
    category: "Blouse Stitching",
    shortLabel: "Blouses",
    startingPrice: "₹550+",
    days: "2 Days",
    description: "Perfect fitting, princess cut, boat neck, deep U, potli buttons, and neat cotton lining.",
    silkColor: "#0f4c45",
    zariColor: "#f3dc8a",
  },
  {
    category: "Maggam Work",
    shortLabel: "Maggam",
    startingPrice: "₹1,800+",
    days: "5–7 Days",
    description: "Hand-stitched zardozi, pearls, sugar beads, and bridal peacock/temple work by master artisans.",
    silkColor: "#8b1e3f",
    zariColor: "#f7df94",
  },
  {
    category: "Computer Work",
    shortLabel: "Computer Work",
    startingPrice: "₹650+",
    days: "2–3 Days",
    description: "Machine-precision embroidery on blouses, sleeves, material tops, and men's kurtas.",
    silkColor: "#1a3c61",
    zariColor: "#f3dc8a",
  },
  {
    category: "Langa Voni",
    shortLabel: "Langa Voni",
    startingPrice: "₹1,600+",
    days: "4–5 Days",
    description: "Full flared half-saree skirts with optional can-can, matching designer blouse, and tassels.",
    silkColor: "#9c2856",
    zariColor: "#f5d77f",
  },
  {
    category: "Frocks & Gowns",
    shortLabel: "Frocks",
    startingPrice: "₹1,200+",
    days: "3–4 Days",
    description: "Long party frocks, umbrella gowns, and old pattu saree-to-gown conversions.",
    silkColor: "#54236e",
    zariColor: "#f3dc8a",
  },
  {
    category: "Material Tops",
    shortLabel: "Material Tops",
    startingPrice: "₹500+",
    days: "2 Days",
    description: "Comfortable daily-wear kurtis, salwar suits, and churidars with optional neck embroidery.",
    silkColor: "#1a5c4e",
    zariColor: "#f5d77f",
  },
  {
    category: "Men's Shirts & Kurtas",
    shortLabel: "Men's Wear",
    startingPrice: "₹450+",
    days: "2–3 Days",
    description: "Crisp formal shirts, linen shirts, and wedding kurtas with neat collar embroidery.",
    silkColor: "#23364d",
    zariColor: "#f3dc8a",
  },
];

/**
 * 3D Spatial Rotating Garment Carousel (Design 5 + Design 2 Fusion)
 * Smooth 3D perspective stage where hangers & silk silhouettes orbit in 3D space.
 */
export function BrassBoutiqueRack() {
  const [selectedIdx, setSelectedIdx] = useState(1);
  const selected = RACK_ITEMS[selectedIdx];

  const prev = () => setSelectedIdx((i) => (i === 0 ? RACK_ITEMS.length - 1 : i - 1));
  const next = () => setSelectedIdx((i) => (i === RACK_ITEMS.length - 1 ? 0 : i + 1));

  return (
    <section className="py-14 sm:py-20 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#8b1e3f] font-semibold">
            Every Stitching Service
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#1f1712]">
            Explore Our 3D Boutique Rack
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#5e5045] max-w-xl">
            Click any hanging outfit to spin it forward in 3D and check prices &amp; delivery days.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous garment"
            className="p-2.5 rounded-full brass-border-strong bg-white text-[#68122d] hover:bg-[#f6efe2] transition shadow-sm cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next garment"
            className="p-2.5 rounded-full brass-border-strong bg-white text-[#68122d] hover:bg-[#f6efe2] transition shadow-sm cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div className="relative perspective-1200 pt-4 pb-8 overflow-hidden">
        {/* Brass Hanging Rail */}
        <div className="h-2.5 w-full rounded-full bg-gradient-to-r from-[#9c7316] via-[#f2d679] to-[#9c7316] shadow-md mb-2" />

        <div className="relative h-[235px] sm:h-[260px] flex items-center justify-center">
          {RACK_ITEMS.map((item, idx) => {
            // Circular offset relative to selectedIdx
            let offset = idx - selectedIdx;
            if (offset > RACK_ITEMS.length / 2) offset -= RACK_ITEMS.length;
            if (offset < -RACK_ITEMS.length / 2) offset += RACK_ITEMS.length;

            const abs = Math.abs(offset);
            const isVisible = abs <= 2;
            const translateX = offset * 145;
            const translateZ = -abs * 110;
            const rotateY = offset * -22;
            const scale = offset === 0 ? 1.08 : Math.max(0.72, 1 - abs * 0.14);
            const opacity = !isVisible ? 0 : offset === 0 ? 1 : abs === 1 ? 0.88 : 0.55;

            return (
              <button
                key={item.category}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                style={{
                  transform: `translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex: 20 - abs,
                  pointerEvents: isVisible ? "auto" : "none",
                  transition:
                    "transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease",
                }}
                className="absolute w-36 sm:w-44 flex flex-col items-center cursor-pointer"
              >
                {/* Brass Hook */}
                <div className="w-1 h-4 bg-[#b8860b]" />
                <div className="w-24 h-3.5 border-t-[3px] border-x-[3px] border-[#b8860b] rounded-t-full" />

                {/* 3D Silk Garment Card */}
                <div
                  className={`w-full rounded-b-2xl rounded-t-md p-4 sm:p-5 text-center shadow-xl ${
                    offset === 0
                      ? "ring-2 ring-[#d4a437] shadow-[0_20px_40px_rgba(104,18,45,0.28)]"
                      : ""
                  }`}
                  style={{ backgroundColor: item.silkColor }}
                >
                  <div
                    className="mx-auto mb-3 w-12 h-1.5 rounded-full"
                    style={{ backgroundColor: item.zariColor }}
                  />
                  <p className="text-sm font-semibold text-white leading-snug">{item.shortLabel}</p>
                  <p className="mt-1.5 text-xs text-[#f7df94] font-semibold">
                    {item.startingPrice}
                  </p>
                  <p className="mt-1 text-[10px] text-white/80">{item.days}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Garment Details Box */}
      <div className="rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-lg grid grid-cols-1 md:grid-cols-12 gap-6 items-center transition-all duration-300">
        <div className="md:col-span-7">
          <span className="inline-flex items-center rounded-full bg-[#8b1e3f]/10 px-3 py-1 text-xs text-[#68122d] font-semibold">
            {selected.category}
          </span>
          <h3 className="mt-3 text-2xl sm:text-3xl font-semibold text-[#1f1712]">
            {selected.category}
          </h3>
          <p className="mt-2 text-sm sm:text-base text-[#5e5045] leading-relaxed">
            {selected.description}
          </p>

          <div className="mt-5 flex flex-wrap gap-5 text-sm">
            <div className="inline-flex items-center gap-1.5 text-[#68122d]">
              <IndianRupee className="w-4 h-4" />
              <span>
                Starts at <strong>{selected.startingPrice}</strong>
              </span>
            </div>
            <div className="inline-flex items-center gap-1.5 text-[#5e5045]">
              <Clock className="w-4 h-4 text-[#b8860b]" />
              <span>
                Ready in <strong>{selected.days}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 flex flex-col sm:flex-row md:flex-col gap-3">
          <Link
            href={`/designs?category=${encodeURIComponent(selected.category)}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b1e3f] hover:bg-[#68122d] text-white font-semibold px-5 py-3.5 text-sm transition shadow-md"
          >
            <span>See {selected.shortLabel} Designs &amp; Prices</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/custom-check"
            className="inline-flex items-center justify-center gap-2 rounded-xl brass-border-strong bg-[#fdf9f2] hover:bg-[#f6efe2] text-[#1f1712] font-semibold px-5 py-3.5 text-sm transition"
          >
            <span>Upload Your Own Photo</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
