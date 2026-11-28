"use client";

import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star, Quote } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const TESTIMONIALS = [
  {
    name: "Lakshmi Devi",
    location: "Vizianagaram",
    text: "My wedding blouse maggam work was so beautiful. Everyone asked where I got it stitched. Thank you Sonia Botiq!",
    rating: 5,
    service: "Bridal Maggam Work",
  },
  {
    name: "Priya Reddy",
    location: "Srikakulam",
    text: "I sent a Pinterest photo and they made the exact same design on my blouse. The computer work was neat and clean.",
    rating: 5,
    service: "Computer Embroidery",
  },
  {
    name: "Swathi M.",
    location: "Vizianagaram",
    text: "My daughter's langa voni for her birthday was perfect. The colour matching and stitching quality was amazing.",
    rating: 5,
    service: "Langa Voni Set",
  },
  {
    name: "Ravi Kumar",
    location: "Vizianagaram",
    text: "Got my wedding kurta stitched here. Very neat collar embroidery and fitting was spot on. Good work!",
    rating: 5,
    service: "Men's Kurta",
  },
  {
    name: "Sunitha Rao",
    location: "Vizag",
    text: "They converted my old pattu saree into a gorgeous frock for my niece. Such creative and clean work.",
    rating: 5,
    service: "Frock Stitching",
  },
];

export function TestimonialsCarousel() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(() => {
      setActiveIdx((i) => (i + 1) % TESTIMONIALS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const goTo = (idx: number) => {
    setActiveIdx(idx);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 8000);
  };

  const prev = () => goTo(activeIdx === 0 ? TESTIMONIALS.length - 1 : activeIdx - 1);
  const next = () => goTo((activeIdx + 1) % TESTIMONIALS.length);
  const current = TESTIMONIALS[activeIdx];

  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <ScrollReveal>
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#8b1e3f]/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-bold">
            Happy Customers
          </span>
          <h2 className="mt-4 text-3xl sm:text-5xl font-bold text-[#1f1712]">
            What Our <span className="text-[#8b1e3f]">Customers</span> Say
          </h2>
        </div>
      </ScrollReveal>

      <ScrollReveal animation="reveal-scale">
        <div className="relative rounded-3xl brass-border-strong bg-white p-8 sm:p-12 shadow-xl overflow-hidden">
          {/* Decorative */}
          <div className="absolute top-6 right-8 opacity-10">
            <Quote className="w-20 h-20 text-[#8b1e3f]" />
          </div>

          <div className="relative z-10 max-w-3xl mx-auto text-center">
            {/* Stars */}
            <div className="flex justify-center gap-1 mb-6">
              {[...Array(current.rating)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-[#d4a437] fill-[#d4a437]" />
              ))}
            </div>

            {/* Quote text */}
            <p className="text-lg sm:text-2xl text-[#1f1712] leading-relaxed font-medium min-h-[80px]">
              &ldquo;{current.text}&rdquo;
            </p>

            {/* Author */}
            <div className="mt-6 space-y-1">
              <p className="text-base font-bold text-[#1f1712]">{current.name}</p>
              <p className="text-xs text-[#5e5045]">
                {current.location} &bull; {current.service}
              </p>
            </div>

            {/* Nav buttons */}
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={prev}
                aria-label="Previous review"
                className="p-2.5 rounded-full brass-border bg-[#fdf9f2] hover:bg-[#f6efe2] text-[#68122d] transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex gap-2">
                {TESTIMONIALS.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => goTo(idx)}
                    className={`w-2.5 h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeIdx === idx
                        ? "bg-[#8b1e3f] scale-125"
                        : "bg-[#d4c3a3] hover:bg-[#8b1e3f]/50"
                    }`}
                    aria-label={`Go to review ${idx + 1}`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={next}
                aria-label="Next review"
                className="p-2.5 rounded-full brass-border bg-[#fdf9f2] hover:bg-[#f6efe2] text-[#68122d] transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
