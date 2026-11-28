"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Check, Lock, MessageCircle, Plus, QrCode } from "lucide-react";
import type { CallBooking, CustomInquiry, InquiryStatus, ServiceCategory } from "@/lib/backend/types";

const OWNER_PIN = "7989056532";

export default function AdminPage() {
  const [pinInput, setPinInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [pinError, setPinError] = useState("");

  const [tab, setTab] = useState<"uploads" | "bookings" | "add-design">("uploads");
  const [inquiries, setInquiries] = useState<CustomInquiry[]>([]);
  const [bookings, setBookings] = useState<CallBooking[]>([]);

  const [quoteMap, setQuoteMap] = useState<Record<string, { price: string; days: string; reply: string }>>({});

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ServiceCategory>("Computer Work");
  const [newPriceMin, setNewPriceMin] = useState("900");
  const [newPriceMax, setNewPriceMax] = useState("1400");
  const [newDays, setNewDays] = useState("3");
  const [newNote, setNewNote] = useState("");
  const [designSavedMsg, setDesignSavedMsg] = useState("");

  const loadData = async () => {
    const [inqRes, bkRes] = await Promise.all([fetch("/api/inquiries"), fetch("/api/bookings")]);
    const inqData = await inqRes.json();
    const bkData = await bkRes.json();
    setInquiries(inqData.inquiries ?? []);
    setBookings(bkData.bookings ?? []);
  };

  useEffect(() => {
    if (unlocked) {
      loadData();
    }
  }, [unlocked]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === OWNER_PIN || pinInput.trim() === "praveen") {
      setUnlocked(true);
      setPinError("");
    } else {
      setPinError("Wrong PIN. Enter shop mobile number (7989056532).");
    }
  };

  const updateInquiryStatus = async (inq: CustomInquiry, status: InquiryStatus) => {
    const q = quoteMap[inq.id] ?? {
      price: inq.quotedPrice ?? "",
      days: String(inq.estimatedDays ?? 3),
      reply: inq.ownerReply ?? "",
    };

    await fetch("/api/inquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: inq.id,
        status,
        quotedPrice: q.price,
        estimatedDays: Number(q.days) || 3,
        ownerReply: q.reply,
      }),
    });
    await loadData();
  };

  const buildWhatsAppReplyLink = (inq: CustomInquiry) => {
    const q = quoteMap[inq.id];
    const priceText = q?.price || inq.quotedPrice || "price shared at shop";
    const daysText = q?.days || inq.estimatedDays || 3;
    const customNote = q?.reply || inq.ownerReply || "Yes, we can stitch this design at Sonia Botiq!";
    const phone = inq.customerPhone.startsWith("91") ? inq.customerPhone : `91${inq.customerPhone}`;
    const text = encodeURIComponent(
      `Namaste ${inq.customerName}! This is Praveen from SONIA BOTIQ (Vizianagaram).\n\nRegarding your uploaded design (${inq.trackingCode} - ${inq.garmentType}):\n${customNote}\nEstimated Price: ${priceText}\nDelivery Time: ~${daysText} days.\n\nCall 7989056532 to confirm!`
    );
    return `https://wa.me/${phone}?text=${text}`;
  };

  const updateBookingStatus = async (id: string, status: "COMPLETED" | "CANCELLED") => {
    await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  };

  const handleAddDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    setDesignSavedMsg("");
    const res = await fetch("/api/designs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        category: newCategory,
        priceMin: Number(newPriceMin),
        priceMax: Number(newPriceMax),
        turnaroundDays: Number(newDays),
        simpleNote: newNote,
        isTrending: true,
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewNote("");
      setDesignSavedMsg("New design added to catalog!");
    }
  };

  if (!unlocked) {
    return (
      <div className="py-16 px-4 max-w-md mx-auto">
        <div className="rounded-3xl brass-border-strong bg-white p-6 sm:p-8 space-y-5 shadow-lg">
          <div className="flex items-center gap-2 text-[#68122d]">
            <Lock className="w-5 h-5" />
            <h1 className="text-2xl font-semibold">Praveen&apos;s Shop Portal</h1>
          </div>
          <p className="text-xs sm:text-sm text-[#5e5045]">
            Enter your shop phone number (<strong>7989056532</strong>) to manage customer uploads,
            call bookings, and designs.
          </p>
          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter PIN (7989056532)"
              className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712]"
            />
            {pinError && <p className="text-xs text-red-600">{pinError}</p>}
            <button
              type="submit"
              className="w-full rounded-xl bg-[#8b1e3f] text-white font-semibold py-3 text-sm cursor-pointer"
            >
              Open Shop Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="py-10 px-4 sm:px-6 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#8b1e3f] font-semibold">
            Owner Dashboard
          </p>
          <h1 className="text-3xl font-semibold text-[#1f1712]">Namaste, Praveen</h1>
        </div>
        <Link
          href="/qr-poster"
          className="inline-flex items-center gap-2 rounded-xl brass-border-strong bg-white px-4 py-2.5 text-sm text-[#68122d] font-semibold hover:bg-[#f6efe2] shadow-xs"
        >
          <QrCode className="w-4 h-4" />
          <span>Print Shop QR Poster</span>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab("uploads")}
          className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
            tab === "uploads"
              ? "bg-[#8b1e3f] text-white font-semibold"
              : "bg-white text-[#3d3128] brass-border"
          }`}
        >
          Customer Photo Uploads ({inquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
            tab === "bookings"
              ? "bg-[#8b1e3f] text-white font-semibold"
              : "bg-white text-[#3d3128] brass-border"
          }`}
        >
          Booked Calls ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("add-design")}
          className={`px-4 py-2 rounded-xl text-sm font-medium cursor-pointer ${
            tab === "add-design"
              ? "bg-[#8b1e3f] text-white font-semibold"
              : "bg-white text-[#3d3128] brass-border"
          }`}
        >
          + Add New Design
        </button>
      </div>

      {tab === "uploads" && (
        <div className="space-y-4">
          {inquiries.map((inq) => {
            const q = quoteMap[inq.id] ?? {
              price: inq.quotedPrice ?? "",
              days: String(inq.estimatedDays ?? 3),
              reply: inq.ownerReply ?? "Yes, we can stitch this exact design!",
            };
            return (
              <div
                key={inq.id}
                className="rounded-2xl brass-border-strong bg-white p-5 grid grid-cols-1 md:grid-cols-12 gap-5 shadow-sm"
              >
                <div className="md:col-span-3">
                  {inq.imageUrl ? (
                    <img
                      src={inq.imageUrl}
                      alt={inq.trackingCode}
                      className="w-full h-44 object-cover rounded-xl border border-[#b8860b]/30"
                    />
                  ) : (
                    <div className="w-full h-44 rounded-xl bg-[#fdf9f2] border border-[#e3d5bc] flex items-center justify-center text-xs text-[#8f806e]">
                      No photo attached
                    </div>
                  )}
                </div>

                <div className="md:col-span-9 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-[#8b1e3f]">{inq.trackingCode}</span>
                      <h3 className="text-lg font-semibold text-[#1f1712]">
                        {inq.customerName} ({inq.customerPhone})
                      </h3>
                      <p className="text-xs text-[#5e5045]">
                        {inq.garmentType} • Needed by: {inq.needByDate}
                      </p>
                    </div>
                    <span className="rounded-full px-3 py-1 text-xs font-semibold bg-[#f6efe2] text-[#68122d] border border-[#b8860b]/35">
                      {inq.status}
                    </span>
                  </div>

                  {inq.customerNotes && (
                    <p className="text-xs text-[#3d3128] bg-[#fdf9f2] p-2.5 rounded-lg border border-[#efe4d2]">
                      Customer Note: &ldquo;{inq.customerNotes}&rdquo;
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Price e.g. ₹1,800"
                      value={q.price}
                      onChange={(e) =>
                        setQuoteMap((m) => ({ ...m, [inq.id]: { ...q, price: e.target.value } }))
                      }
                      className="rounded-lg bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs text-[#1f1712]"
                    />
                    <input
                      type="number"
                      placeholder="Days e.g. 4"
                      value={q.days}
                      onChange={(e) =>
                        setQuoteMap((m) => ({ ...m, [inq.id]: { ...q, days: e.target.value } }))
                      }
                      className="rounded-lg bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs text-[#1f1712]"
                    />
                    <input
                      type="text"
                      placeholder="Short reply message"
                      value={q.reply}
                      onChange={(e) =>
                        setQuoteMap((m) => ({ ...m, [inq.id]: { ...q, reply: e.target.value } }))
                      }
                      className="rounded-lg bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs text-[#1f1712]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateInquiryStatus(inq, "CAN_MAKE")}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0f4c45] hover:bg-[#0b3833] text-white px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save: Yes, We Can Make</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => updateInquiryStatus(inq, "NEED_TO_TALK")}
                      className="rounded-lg bg-amber-600 hover:bg-amber-700 text-white px-3 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Save: Need to Talk
                    </button>
                    <a
                      href={buildWhatsAppReplyLink(inq)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#8b1e3f] hover:bg-[#68122d] text-white px-3.5 py-2 text-xs font-semibold"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>1-Tap Send Reply on WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === "bookings" && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <p className="text-sm text-[#5e5045]">No call bookings yet.</p>
          ) : (
            bookings.map((bk) => (
              <div
                key={bk.id}
                className="rounded-2xl brass-border-strong bg-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm"
              >
                <div>
                  <span className="text-xs text-[#8b1e3f] font-bold">{bk.bookingCode}</span>
                  <h3 className="text-lg font-semibold text-[#1f1712]">
                    {bk.customerName} — {bk.customerPhone}
                  </h3>
                  <p className="text-xs text-[#5e5045]">
                    {bk.callType} • {bk.preferredDate} ({bk.preferredSlot}) • {bk.serviceInterest}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#f6efe2] text-[#68122d] font-medium">
                    {bk.status}
                  </span>
                  {bk.status === "BOOKED" && (
                    <button
                      type="button"
                      onClick={() => updateBookingStatus(bk.id, "COMPLETED")}
                      className="rounded-lg bg-[#0f4c45] text-white px-3 py-1.5 text-xs font-semibold cursor-pointer"
                    >
                      Mark Done
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === "add-design" && (
        <form
          onSubmit={handleAddDesign}
          className="rounded-2xl brass-border-strong bg-white p-6 max-w-xl space-y-4 shadow-sm"
        >
          <h2 className="text-xl font-semibold text-[#1f1712]">Add Design to Catalog</h2>
          <input
            required
            type="text"
            placeholder="Design Name e.g. Butterfly Sleeve Computer Work"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712]"
          />
          <select
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as ServiceCategory)}
            className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712]"
          >
            <option value="Computer Work">Computer Work</option>
            <option value="Maggam Work">Maggam Work</option>
            <option value="Blouse Stitching">Blouse Stitching</option>
            <option value="Langa Voni">Langa Voni</option>
            <option value="Frocks & Gowns">Frocks &amp; Gowns</option>
            <option value="Material Tops">Material Tops</option>
            <option value="Men's Shirts & Kurtas">Men&apos;s Shirts &amp; Kurtas</option>
          </select>
          <div className="grid grid-cols-3 gap-3">
            <input
              type="number"
              placeholder="Min ₹"
              value={newPriceMin}
              onChange={(e) => setNewPriceMin(e.target.value)}
              className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-sm text-[#1f1712]"
            />
            <input
              type="number"
              placeholder="Max ₹"
              value={newPriceMax}
              onChange={(e) => setNewPriceMax(e.target.value)}
              className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-sm text-[#1f1712]"
            />
            <input
              type="number"
              placeholder="Days"
              value={newDays}
              onChange={(e) => setNewDays(e.target.value)}
              className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-sm text-[#1f1712]"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Simple description for customers..."
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm text-[#1f1712]"
          />
          {designSavedMsg && <p className="text-xs text-[#0f4c45] font-semibold">{designSavedMsg}</p>}
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#8b1e3f] text-white font-semibold px-5 py-2.5 text-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Save Design</span>
          </button>
        </form>
      )}
    </div>
  );
}
