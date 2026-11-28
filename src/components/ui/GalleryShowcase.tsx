"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Eye } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const GALLERY_ITEMS = [
  {
    url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=750&fit=crop",
    title: "Heavy Bridal Maggam Blouse",
    tag: "Maggam Work",
    span: "row-span-2",
  },
  {
    url: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=600&h=400&fit=crop",
    title: "Boat Neck Computer Embroidery",
    tag: "Computer Work",
    span: "",
  },
  {
    url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=400&fit=crop",
    title: "Zardozi & Pearl Stonework",
    tag: "Hand Embroidery",
    span: "",
  },
  {
    url: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=600&h=750&fit=crop",
    title: "Traditional Half-Saree Set",
    tag: "Langa Voni",
    span: "row-span-2",
  },
  {
    url: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&h=400&fit=crop",
    title: "Designer Silk Thread Work",
    tag: "Embroidery Design",
    span: "",
  },
  {
    url: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?w=600&h=400&fit=crop",
    title: "Festive Frock & Gown Stitching",
    tag: "Frocks & Gowns",
    span: "",
  },
  {
    url: "https://images.unsplash.com/photo-1612722432474-b971cdcea546?w=600&h=400&fit=crop",
    title: "Wedding Kurta Collection",
    tag: "Men's Wear",
    span: "",
  },
  {
    url: "https://images.unsplash.com/photo-1558171813-4c088753af8f?w=600&h=400&fit=crop",
    title: "Intricate Temple Border Pattern",
    tag: "Computer Work",
    span: "",
  },
];

export function GalleryShowcase() {
  return (
    <section className="bg-[#f6efe2]/70 border-y border-[#b8860b]/20 py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#8b1e3f]/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-bold">
              <Eye className="w-3.5 h-3.5" /> Our Work Gallery
            </span>
            <h2 className="mt-4 text-3xl sm:text-5xl font-bold text-[#1f1712]">
              Handcrafted with <span className="text-[#8b1e3f]">Passion</span>
            </h2>
            <p className="mt-3 text-base sm:text-lg text-[#5e5045]">
              From delicate computer work necklines to heavy bridal maggam blouses — every stitch
              tells a story of tradition and care.
            </p>
          </div>
        </ScrollReveal>

        {/* Masonry Grid Gallery */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 auto-rows-[200px] sm:auto-rows-[220px]">
          {GALLERY_ITEMS.map((item, idx) => (
            <ScrollReveal key={item.title} animation="reveal-scale" delay={idx * 80}>
              <div
                className={`gallery-item group relative rounded-2xl overflow-hidden cursor-pointer ${item.span} h-full`}
              >
                <img
                  src={item.url}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <span className="inline-block rounded-full bg-[#d4a437] px-2.5 py-0.5 text-[10px] font-bold text-[#1f1712] mb-1.5">
                    {item.tag}
                  </span>
                  <p className="text-sm font-semibold text-white leading-snug">{item.title}</p>
                </div>

                {/* 3D Border Glow on Hover */}
                <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-[#d4a437] transition-colors duration-500 pointer-events-none" />
              </div>
            </ScrollReveal>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/designs"
            className="group inline-flex items-center gap-2.5 rounded-2xl brass-border-strong bg-white hover:bg-[#8b1e3f] hover:text-white text-[#1f1712] font-bold px-7 py-4 text-base transition-all duration-300 shadow-md hover:shadow-xl hover:-translate-y-0.5"
          >
            <span>View All Designs with Prices</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
