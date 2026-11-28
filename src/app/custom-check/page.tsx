"use client";

import React, { useState } from "react";
import { Camera, CheckCircle2, Clock, MessageCircle, Search, Upload } from "lucide-react";
import type { CustomInquiry, ServiceCategory } from "@/lib/backend/types";

const GARMENT_OPTIONS: ServiceCategory[] = [
  "Blouse Stitching",
  "Maggam Work",
  "Computer Work",
  "Langa Voni",
  "Frocks & Gowns",
  "Material Tops",
  "Men's Shirts & Kurtas",
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1080;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Could not process image."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Invalid image file."));
      img.src = reader.result as string;
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

export default function CustomCheckPage() {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [garmentType, setGarmentType] = useState<ServiceCategory>("Maggam Work");
  const [needByDate, setNeedByDate] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [previewDataUrl, setPreviewDataUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [createdInquiry, setCreatedInquiry] = useState<CustomInquiry | null>(null);

  const [trackCode, setTrackCode] = useState("SB-1001");
  const [tracked, setTracked] = useState<CustomInquiry | null>(null);
  const [trackError, setTrackError] = useState("");

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const compressed = await compressImageFile(file);
      setPreviewDataUrl(compressed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not read photo.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          garmentType,
          needByDate,
          customerNotes,
          imageDataUrl: previewDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong. Please try again.");
      } else {
        setCreatedInquiry(data.inquiry);
      }
    } catch {
      setError("Network error. Please check your connection.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError("");
    setTracked(null);
    if (!trackCode.trim()) return;
    try {
      const res = await fetch(`/api/inquiries?code=${encodeURIComponent(trackCode.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setTrackError(data.error || "No design found with that code.");
      } else {
        setTracked(data.inquiry);
      }
    } catch {
      setTrackError("Could not check status right now.");
    }
  };

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 max-w-6xl mx-auto space-y-12">
      <div className="max-w-2xl">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-semibold">
          Can We Stitch Your Design?
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#1f1712]">
          Upload Your Design Photo
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5e5045]">
          Have a photo from WhatsApp, Instagram, or Pinterest? Upload it here. Praveen will check if
          we can make the same design and give you the price and time needed.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-lg">
          {createdInquiry ? (
            <div className="space-y-4 text-center py-6">
              <CheckCircle2 className="w-12 h-12 text-[#0f4c45] mx-auto" />
              <h2 className="text-2xl font-semibold text-[#1f1712]">
                Photo Received! Thank You, {createdInquiry.customerName}.
              </h2>
              <p className="text-sm text-[#5e5045]">
                Your tracking code is{" "}
                <strong className="text-[#8b1e3f] text-base">{createdInquiry.trackingCode}</strong>.
                Save this code to check Praveen&apos;s reply anytime.
              </p>

              <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={`https://wa.me/917989056532?text=${encodeURIComponent(
                    `Hi Praveen, I just uploaded my ${createdInquiry.garmentType} design on Sonia Botiq. My code is ${createdInquiry.trackingCode}. Please check!`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b1e3f] text-white font-semibold px-5 py-3 text-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Tell Praveen on WhatsApp Now</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setCreatedInquiry(null);
                    setPreviewDataUrl("");
                    setCustomerNotes("");
                  }}
                  className="rounded-xl brass-border-strong px-5 py-3 text-sm text-[#1f1712] font-medium cursor-pointer"
                >
                  Upload Another Photo
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-semibold text-[#1f1712] mb-2">
                  1. Select Design Photo (Optional but Recommended)
                </label>
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#b8860b]/50 bg-[#fdf9f2] p-6 text-center cursor-pointer hover:border-[#8b1e3f] transition">
                  {previewDataUrl ? (
                    <div className="space-y-3">
                      <img
                        src={previewDataUrl}
                        alt="Uploaded design preview"
                        className="max-h-56 rounded-lg mx-auto object-contain border border-[#b8860b]/40"
                      />
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#8b1e3f] font-semibold">
                        <Camera className="w-3.5 h-3.5" />
                        Tap to change photo
                      </span>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-[#8b1e3f] mb-2" />
                      <span className="text-sm font-semibold text-[#1f1712]">
                        Tap to choose photo from phone or computer
                      </span>
                      <span className="mt-1 text-xs text-[#5e5045]">
                        Auto-compressed for fast upload on mobile data
                      </span>
                    </>
                  )}
                  <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    Your Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Swapna"
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    What Cloth Is This For?
                  </label>
                  <select
                    value={garmentType}
                    onChange={(e) => setGarmentType(e.target.value as ServiceCategory)}
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  >
                    {GARMENT_OPTIONS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    When Do You Need It?
                  </label>
                  <input
                    type="date"
                    value={needByDate}
                    onChange={(e) => setNeedByDate(e.target.value)}
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                  Any Extra Details (Optional)
                </label>
                <textarea
                  rows={3}
                  value={customerNotes}
                  onChange={(e) => setCustomerNotes(e.target.value)}
                  placeholder="Example: I want elbow sleeves, or same design in computer work instead of hand maggam..."
                  className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-50 border border-red-300 px-3.5 py-2 text-xs text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#8b1e3f] hover:bg-[#68122d] disabled:opacity-60 text-white font-semibold py-3.5 text-sm sm:text-base transition cursor-pointer shadow-md"
              >
                {submitting ? "Sending Photo..." : "Send to Praveen & Get Price"}
              </button>
            </form>
          )}
        </div>

        {/* Status Checker Card */}
        <div className="lg:col-span-5 rounded-3xl brass-border-strong bg-white p-6 space-y-5 shadow-md">
          <div>
            <h2 className="text-xl font-semibold text-[#1f1712]">Check Your Uploaded Design</h2>
            <p className="mt-1 text-xs sm:text-sm text-[#5e5045]">
              Already uploaded a photo? Enter your code (try{" "}
              <code className="text-[#8b1e3f] font-semibold">SB-1001</code>) to see Praveen&apos;s
              reply.
            </p>
          </div>

          <form onSubmit={handleTrack} className="flex gap-2">
            <input
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Enter code e.g. SB-1001"
              className="flex-1 rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] uppercase focus:outline-none focus:border-[#8b1e3f]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f4c45] text-white font-semibold px-4 py-2.5 text-sm cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Check</span>
            </button>
          </form>

          {trackError && <p className="text-xs text-red-600">{trackError}</p>}

          {tracked && (
            <div className="rounded-2xl border border-[#b8860b]/40 bg-[#fdf9f2] p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#8b1e3f]">{tracked.trackingCode}</span>
                <span className="rounded-full px-2.5 py-0.5 text-xs font-semibold bg-[#0f4c45]/10 text-[#0f4c45]">
                  {tracked.status === "CAN_MAKE"
                    ? "Yes, We Can Stitch This"
                    : tracked.status === "NEED_TO_TALK"
                    ? "Let's Discuss on Call"
                    : tracked.status === "NOT_POSSIBLE"
                    ? "Not Possible As Shown"
                    : "Waiting for Praveen"}
                </span>
              </div>
              <p className="text-xs text-[#5e5045]">
                {tracked.garmentType} • For {tracked.customerName}
              </p>
              {tracked.quotedPrice && (
                <p className="text-sm font-bold text-[#1f1712]">
                  Estimated Price: {tracked.quotedPrice}
                </p>
              )}
              {tracked.estimatedDays && (
                <p className="inline-flex items-center gap-1 text-xs text-[#5e5045]">
                  <Clock className="w-3.5 h-3.5 text-[#b8860b]" />
                  Ready in ~{tracked.estimatedDays} days
                </p>
              )}
              {tracked.ownerReply && (
                <p className="rounded-lg bg-white p-3 text-xs text-[#3d3128] border border-[#e3d5bc]">
                  &ldquo;{tracked.ownerReply}&rdquo;
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
