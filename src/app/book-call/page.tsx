"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, MapPin, Phone } from "lucide-react";
import type { CallBooking, CallType } from "@/lib/backend/types";

const SLOTS = [
  "10:30 AM – 12:00 PM",
  "12:00 PM – 2:00 PM",
  "4:00 PM – 6:00 PM",
  "6:00 PM – 8:00 PM",
];

const CALL_TYPES: CallType[] = [
  "Phone Call",
  "WhatsApp Video Call",
  "Shop Visit (Vizianagaram)",
];

export default function BookCallPage() {
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [serviceInterest, setServiceInterest] = useState("Bridal Maggam / Blouse Stitching");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredSlot, setPreferredSlot] = useState(SLOTS[0]);
  const [callType, setCallType] = useState<CallType>("Phone Call");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState<CallBooking | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          serviceInterest,
          preferredDate,
          preferredSlot,
          callType,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not book your call. Please try again.");
      } else {
        setConfirmed(data.booking);
      }
    } catch {
      setError("Network error. You can also call 7989056532 directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-10 sm:py-14 px-4 sm:px-6 max-w-5xl mx-auto">
      <div className="max-w-2xl mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-semibold">
          Talk to Praveen • Vizianagaram
        </p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-semibold text-[#1f1712]">
          Book a Call or Shop Visit
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#5e5045]">
          Pick a time that suits you. Praveen will call you to discuss blouse measurements,
          maggam work, or computer embroidery rates.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-lg">
          {confirmed ? (
            <div className="text-center py-6 space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#0f4c45] mx-auto" />
              <h2 className="text-2xl font-semibold text-[#1f1712]">
                Your {confirmed.callType} Is Booked!
              </h2>
              <p className="text-sm text-[#5e5045]">
                Booking Code: <strong className="text-[#8b1e3f]">{confirmed.bookingCode}</strong>
                <br />
                Date: <strong>{confirmed.preferredDate}</strong> • {confirmed.preferredSlot}
              </p>
              <button
                type="button"
                onClick={() => setConfirmed(null)}
                className="mt-2 rounded-xl brass-border-strong px-5 py-2.5 text-sm text-[#1f1712] font-medium cursor-pointer"
              >
                Book Another Time
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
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
                    placeholder="Your name"
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="10-digit phone number"
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                  How Would You Like to Connect?
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {CALL_TYPES.map((ct) => (
                    <button
                      key={ct}
                      type="button"
                      onClick={() => setCallType(ct)}
                      className={`px-3 py-2.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        callType === ct
                          ? "bg-[#8b1e3f] text-white border-[#8b1e3f] font-semibold"
                          : "bg-[#fdf9f2] text-[#3d3128] border-[#dfd6c5]"
                      }`}
                    >
                      {ct}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    Preferred Date *
                  </label>
                  <input
                    required
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                    Preferred Time
                  </label>
                  <select
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                  >
                    {SLOTS.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                  What Do You Want to Discuss?
                </label>
                <input
                  type="text"
                  value={serviceInterest}
                  onChange={(e) => setServiceInterest(e.target.value)}
                  className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#3d3128] mb-1.5">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special request..."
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#8b1e3f] hover:bg-[#68122d] text-white font-semibold py-3.5 text-sm transition cursor-pointer shadow-md"
              >
                <Calendar className="w-4 h-4" />
                <span>{submitting ? "Booking..." : "Confirm Call / Visit"}</span>
              </button>
            </form>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl brass-border-strong bg-white p-6 space-y-5 shadow-md">
          <h2 className="text-xl font-semibold text-[#1f1712]">Prefer to Call Right Now?</h2>
          <p className="text-sm text-[#5e5045] leading-relaxed">
            Shop is open Monday to Sunday in Vizianagaram. Call owner{" "}
            <strong className="text-[#68122d]">Praveen</strong> directly for urgent bridal blouses or
            bulk orders.
          </p>

          <a
            href="tel:7989056532"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f4c45] hover:bg-[#0b3833] text-white font-semibold py-3 text-sm transition"
          >
            <Phone className="w-4 h-4" />
            <span>Call 7989056532</span>
          </a>

          <div className="border-t border-[#efe4d2] pt-4 text-xs text-[#5e5045] space-y-2">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#8b1e3f] shrink-0" />
              <span>
                <strong className="text-[#1f1712]">SONIA BOTIQ</strong>
                <br />
                Vizianagaram, Andhra Pradesh
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
