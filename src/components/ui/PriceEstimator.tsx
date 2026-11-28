"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator, MessageCircle } from "lucide-react";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

const GARMENTS = [
  { label: "Blouse Stitching", base: 550 },
  { label: "Langa Voni Set", base: 1600 },
  { label: "Long Frock / Gown", base: 1200 },
  { label: "Material Top / Kurti", base: 500 },
  { label: "Men's Shirt / Kurta", base: 450 },
];

const WORK_LEVELS = [
  { label: "Plain Neat Stitching (No Work)", addMin: 0, addMax: 0 },
  { label: "Simple Computer Work (Back/Front)", addMin: 550, addMax: 850 },
  { label: "Heavy Computer Work (Full Sleeves + Neck)", addMin: 1200, addMax: 1900 },
  { label: "Hand Maggam Work (Simple)", addMin: 1600, addMax: 2400 },
  { label: "Bridal Heavy Maggam + Stones", addMin: 3200, addMax: 5800 },
];

const EXTRAS = [
  { id: "lining", label: "Pure Cotton / Crepe Lining", add: 150 },
  { id: "piping", label: "Gold Piping & Potli Buttons", add: 120 },
  { id: "tassels", label: "Matching Silk Tassels (Hangings)", add: 180 },
  { id: "cancan", label: "Can-Can Flare (for Langa / Frock)", add: 450 },
];

export function PriceEstimator() {
  const [garmentIdx, setGarmentIdx] = useState(0);
  const [workIdx, setWorkIdx] = useState(1);
  const [selectedExtras, setSelectedExtras] = useState<string[]>(["lining"]);

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const estimate = useMemo(() => {
    const garment = GARMENTS[garmentIdx];
    const work = WORK_LEVELS[workIdx];
    const extrasSum = EXTRAS.filter((e) => selectedExtras.includes(e.id)).reduce(
      (sum, e) => sum + e.add,
      0
    );
    return {
      min: garment.base + work.addMin + extrasSum,
      max: garment.base + work.addMax + extrasSum + 150,
    };
  }, [garmentIdx, workIdx, selectedExtras]);

  const whatsappText = encodeURIComponent(
    `Hi, I checked the price estimator on Sonia Botiq.\nGarment: ${GARMENTS[garmentIdx].label}\nWork: ${WORK_LEVELS[workIdx].label}\nEstimated: ₹${estimate.min} - ₹${estimate.max}`
  );

  return (
    <section className="bg-[#f6efe2] border-y border-[#b8860b]/25 py-16 sm:py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8b1e3f]/10 px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-bold">
              <Calculator className="w-3.5 h-3.5" />
              Easy Cost Checker
            </span>
            <h2 className="mt-4 text-3xl sm:text-5xl font-bold text-[#1f1712]">
              Check Your <span className="text-[#8b1e3f]">Approximate Price</span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#5e5045]">
              Select what you want stitched below to see an instant rough price before visiting our
              Vizianagaram shop.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal animation="reveal-scale">
          <div className="rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#1f1712] mb-2.5">
                  1. What do you want to stitch?
                </label>
                <div className="flex flex-wrap gap-2">
                  {GARMENTS.map((g, idx) => (
                    <button
                      key={g.label}
                      type="button"
                      onClick={() => setGarmentIdx(idx)}
                      className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition cursor-pointer ${
                        garmentIdx === idx
                          ? "bg-[#0f4c45] text-white border-[#0f4c45] shadow-md"
                          : "bg-[#fdf9f2] text-[#3d3128] border-[#dfd6c5] hover:border-[#b8860b]"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1f1712] mb-2.5">
                  2. Choose Maggam or Computer Work
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {WORK_LEVELS.map((w, idx) => (
                    <button
                      key={w.label}
                      type="button"
                      onClick={() => setWorkIdx(idx)}
                      className={`text-left px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-medium border transition cursor-pointer ${
                        workIdx === idx
                          ? "bg-[#8b1e3f] text-white border-[#8b1e3f] shadow-md"
                          : "bg-[#fdf9f2] text-[#3d3128] border-[#dfd6c5] hover:border-[#b8860b]"
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-[#1f1712] mb-2.5">
                  3. Extra Finishing (Optional)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXTRAS.map((ex) => {
                    const active = selectedExtras.includes(ex.id);
                    return (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => toggleExtra(ex.id)}
                        className={`flex items-center justify-between px-3.5 py-2 rounded-lg text-xs sm:text-sm border transition cursor-pointer ${
                          active
                            ? "bg-[#f7ebd1] border-[#b8860b] text-[#1f1712] font-semibold"
                            : "bg-[#fdf9f2] border-[#dfd6c5] text-[#5e5045]"
                        }`}
                      >
                        <span>{ex.label}</span>
                        <span>+₹{ex.add}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl bridal-banner-bg text-white p-6 flex flex-col justify-between shadow-lg">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-[#f7df94]">
                  Estimated Stitching Cost
                </p>
                <p className="mt-3 text-3xl sm:text-4xl font-semibold text-white font-serif-editorial">
                  ₹{estimate.min.toLocaleString("en-IN")} – ₹{estimate.max.toLocaleString("en-IN")}
                </p>
                <p className="mt-3 text-xs text-[#f6efe2]/90 leading-relaxed">
                  Final rate depends on cloth type and exact design density. Send your photo or call
                  for an exact quote.
                </p>
              </div>

              <div className="mt-6 space-y-2.5">
                <a
                  href={`https://wa.me/917989056532?text=${whatsappText}`}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#f3dc8a] hover:bg-white text-[#1f1712] font-semibold py-3 text-sm transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send This Estimate on WhatsApp</span>
                </a>
                <Link
                  href="/book-call"
                  className="w-full inline-flex items-center justify-center rounded-xl border border-white/40 text-white hover:bg-white/10 py-2.5 text-sm font-medium transition"
                >
                  Book a Call
                </Link>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
