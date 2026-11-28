"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Calendar,
  Check,
  Globe,
  ImagePlus,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  QrCode,
  Save,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import type {
  AdminAccount,
  CallBooking,
  CustomInquiry,
  DesignItem,
  InquiryStatus,
  SecurityLog,
  ServiceCategory,
  SiteConfig,
} from "@/lib/backend/types";

type AdminTab = "overview" | "bookings" | "quotes" | "designs" | "website" | "security";

interface AdminPanel3DProps {
  onLogout: () => void;
}

function compressDesignImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 900;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not available"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = () => reject(new Error("Could not read image."));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

export function AdminPanel3D({ onLogout }: AdminPanel3DProps) {
  const [tab, setTab] = useState<AdminTab>("bookings");
  const [inquiries, setInquiries] = useState<CustomInquiry[]>([]);
  const [bookings, setBookings] = useState<CallBooking[]>([]);
  const [designs, setDesigns] = useState<DesignItem[]>([]);
  const [logs, setLogs] = useState<SecurityLog[]>([]);
  const [adminAccount, setAdminAccount] = useState<AdminAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  // Selected quote & booking drawer states
  const [quoteMap, setQuoteMap] = useState<
    Record<string, { price: string; days: string; reply: string }>
  >({});
  const [bookingEditMap, setBookingEditMap] = useState<
    Record<
      string,
      {
        status: CallBooking["status"];
        preferredDate: string;
        preferredSlot: string;
        notes: string;
        adminReply: string;
      }
    >
  >({});

  // New Design uploader state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ServiceCategory>("Computer Work");
  const [newPriceMin, setNewPriceMin] = useState("900");
  const [newPriceMax, setNewPriceMax] = useState("1500");
  const [newDays, setNewDays] = useState("3");
  const [newFabric, setNewFabric] = useState("Pattu Silk / Raw Silk");
  const [newNote, setNewNote] = useState("");
  const [newImageDataUrl, setNewImageDataUrl] = useState("");

  // Live Website Editor state
  const [siteConfig, setSiteConfig] = useState<SiteConfig | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [inqRes, bkRes, desRes, cfgRes, secRes] = await Promise.all([
        fetch("/api/inquiries"),
        fetch("/api/bookings"),
        fetch("/api/designs"),
        fetch("/api/site-config"),
        fetch("/api/admin/security-logs"),
      ]);

      if (inqRes.status === 401 || bkRes.status === 401) {
        onLogout();
        return;
      }

      const [inqData, bkData, desData, cfgData, secData] = await Promise.all([
        inqRes.json(),
        bkRes.json(),
        desRes.json(),
        cfgRes.json(),
        secRes.json(),
      ]);

      const bkList: CallBooking[] = bkData.bookings ?? [];
      setInquiries(inqData.inquiries ?? []);
      setBookings(bkList);
      setDesigns(desData.designs ?? []);
      setSiteConfig(cfgData.siteConfig ?? null);
      setLogs(secData.logs ?? []);
      setAdminAccount(secData.adminAccount ?? null);

      const nextBkEdit: typeof bookingEditMap = {};
      bkList.forEach((b) => {
        nextBkEdit[b.id] = {
          status: b.status,
          preferredDate: b.preferredDate,
          preferredSlot: b.preferredSlot,
          notes: b.notes,
          adminReply: b.adminReply ?? "",
        };
      });
      setBookingEditMap(nextBkEdit);
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/session", { method: "DELETE" });
    onLogout();
  };

  const saveBookingEdit = async (bk: CallBooking) => {
    const edit = bookingEditMap[bk.id];
    if (!edit) return;
    const res = await fetch("/api/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: bk.id,
        status: edit.status,
        preferredDate: edit.preferredDate,
        preferredSlot: edit.preferredSlot,
        notes: edit.notes,
        adminReply: edit.adminReply,
      }),
    });
    if (res.ok) {
      showToast(`Saved booking ${bk.bookingCode}`);
      await loadAll();
    }
  };

  const buildBookingWhatsAppLink = (bk: CallBooking) => {
    const edit = bookingEditMap[bk.id];
    const phone = bk.customerPhone.startsWith("91") ? bk.customerPhone : `91${bk.customerPhone}`;
    const reply =
      edit?.adminReply ||
      `Your ${bk.callType} for ${bk.serviceInterest} on ${edit?.preferredDate || bk.preferredDate} (${edit?.preferredSlot || bk.preferredSlot}) is confirmed!`;
    const text = encodeURIComponent(
      `Namaste ${bk.customerName}! This is SONIA BOTIQ (Vizianagaram).\n\nRegarding Booking ${bk.bookingCode}:\n${reply}\n\nCall 7989056532 for any questions.`
    );
    return `https://wa.me/${phone}?text=${text}`;
  };

  const updateInquiryStatus = async (inq: CustomInquiry, status: InquiryStatus) => {
    const q = quoteMap[inq.id] ?? {
      price: inq.quotedPrice ?? "",
      days: String(inq.estimatedDays ?? 3),
      reply: inq.ownerReply ?? "",
    };

    const res = await fetch("/api/inquiries", {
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
    if (res.ok) {
      showToast(`Updated quote ${inq.trackingCode}`);
      await loadAll();
    }
  };

  const buildInquiryWhatsAppLink = (inq: CustomInquiry) => {
    const q = quoteMap[inq.id];
    const priceText = q?.price || inq.quotedPrice || "price shared at shop";
    const daysText = q?.days || inq.estimatedDays || 3;
    const customNote =
      q?.reply || inq.ownerReply || "Yes, we can stitch this design at Sonia Botiq!";
    const phone = inq.customerPhone.startsWith("91") ? inq.customerPhone : `91${inq.customerPhone}`;
    const text = encodeURIComponent(
      `Namaste ${inq.customerName}! This is SONIA BOTIQ (Vizianagaram).\n\nRegarding your uploaded design (${inq.trackingCode} - ${inq.garmentType}):\n${customNote}\nEstimated Price: ${priceText}\nDelivery Time: ~${daysText} days.\n\nCall 7989056532 to confirm!`
    );
    return `https://wa.me/${phone}?text=${text}`;
  };

  const handleDesignPhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressDesignImage(file);
      setNewImageDataUrl(compressed);
    } catch {
      showToast("Could not process that image.");
    }
  };

  const handleAddDesign = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/designs", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        category: newCategory,
        priceMin: Number(newPriceMin),
        priceMax: Number(newPriceMax),
        turnaroundDays: Number(newDays),
        fabricRecommended: newFabric,
        simpleNote: newNote,
        imageUrl: newImageDataUrl || undefined,
        isTrending: true,
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewNote("");
      setNewImageDataUrl("");
      showToast("New design published to customer catalog!");
      await loadAll();
    }
  };

  const handleDeleteDesign = async (id: string) => {
    const res = await fetch(`/api/designs?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Design removed from catalog.");
      await loadAll();
    }
  };

  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteConfig) return;
    const res = await fetch("/api/site-config", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(siteConfig),
    });
    if (res.ok) {
      showToast("Customer website updated live!");
      await loadAll();
    }
  };

  const pendingBookings = bookings.filter((b) => b.status === "BOOKED").length;
  const pendingQuotes = inquiries.filter((i) => i.status === "PENDING").length;

  const NAV_ITEMS: Array<{ id: AdminTab; label: string; icon: React.ElementType; badge?: number }> = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "bookings", label: "Customer Bookings", icon: Calendar, badge: pendingBookings },
    { id: "quotes", label: "Photo Quotes", icon: ImagePlus, badge: pendingQuotes },
    { id: "designs", label: "Upload & Catalog", icon: Upload },
    { id: "website", label: "Website Editor", icon: Globe },
    { id: "security", label: "Security Logs", icon: ShieldCheck },
  ];

  return (
    <div className="py-8 px-4 sm:px-6 max-w-7xl mx-auto">
      {toast && (
        <div className="fixed top-24 right-5 z-50 rounded-2xl bg-[#0f4c45] text-white px-5 py-3 text-sm font-semibold shadow-2xl border border-[#f7df94]/40 flex items-center gap-2">
          <Check className="w-4 h-4 text-[#f7df94]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top 3D Control Header */}
      <div className="rounded-3xl brass-border-strong bg-white/90 backdrop-blur-xl p-5 sm:p-6 shadow-lg mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0f4c45]/10 px-3 py-1 text-[11px] font-bold text-[#0f4c45]">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SECURED ADMIN SESSION &bull; {adminAccount?.email || "Verified"}</span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#1f1712]">
            SONIA BOTIQ Control Center
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/qr-poster"
            className="inline-flex items-center gap-1.5 rounded-xl brass-border bg-[#fdf9f2] hover:bg-[#f6efe2] px-4 py-2.5 text-xs font-semibold text-[#1f1712] transition"
          >
            <QrCode className="w-4 h-4 text-[#8b1e3f]" />
            <span>Shop QR Poster</span>
          </Link>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl brass-border bg-[#fdf9f2] hover:bg-[#f6efe2] px-4 py-2.5 text-xs font-semibold text-[#1f1712] transition"
          >
            <Globe className="w-4 h-4 text-[#0f4c45]" />
            <span>View Customer Site</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8b1e3f] hover:bg-[#68122d] text-white px-4 py-2.5 text-xs font-semibold transition cursor-pointer shadow-md"
          >
            <LogOut className="w-4 h-4" />
            <span>Lock &amp; Logout</span>
          </button>
        </div>
      </div>

      {/* Main 3D Sidebar + Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 3D Floating Glassmorphic Sidebar */}
        <aside className="lg:col-span-3 rounded-3xl brass-border-strong bg-white/90 backdrop-blur-xl p-4 shadow-xl space-y-1.5 lg:sticky lg:top-24">
          {NAV_ITEMS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-gradient-to-r from-[#8b1e3f] to-[#68122d] text-white shadow-lg shadow-[#8b1e3f]/25 translate-x-1"
                    : "text-[#3d3128] hover:bg-[#f6efe2]"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                      active ? "bg-[#f7df94] text-[#1f1712]" : "bg-[#8b1e3f] text-white"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Content Stage */}
        <div className="lg:col-span-9 space-y-6">
          {/* 3D Raised Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 perspective-1200">
            {[
              { label: "Active Bookings", val: pendingBookings, color: "text-[#8b1e3f]" },
              { label: "Pending Photo Quotes", val: pendingQuotes, color: "text-[#b8860b]" },
              { label: "Catalog Designs", val: designs.length, color: "text-[#0f4c45]" },
              { label: "Security Shield", val: "100%", color: "text-[#0f4c45]" },
            ].map((s) => (
              <div
                key={s.label}
                className="card-3d-hover rounded-2xl brass-border-strong bg-white p-4 shadow-md"
              >
                <p className="text-[11px] uppercase tracking-wider text-[#5e5045] font-semibold">
                  {s.label}
                </p>
                <p className={`mt-1 text-2xl sm:text-3xl font-bold ${s.color}`}>{s.val}</p>
              </div>
            ))}
          </div>

          {loading ? (
            <div className="rounded-3xl brass-border bg-white p-12 text-center text-sm text-[#5e5045]">
              Loading secured studio data...
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {tab === "overview" && (
                <div className="rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-lg space-y-6">
                  <h2 className="text-xl font-bold text-[#1f1712]">Studio Quick Actions</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <button
                      type="button"
                      onClick={() => setTab("bookings")}
                      className="card-3d-hover text-left rounded-2xl brass-border bg-[#fdf9f2] p-5 cursor-pointer"
                    >
                      <Calendar className="w-6 h-6 text-[#8b1e3f] mb-2" />
                      <h3 className="font-bold text-[#1f1712]">Manage Bookings</h3>
                      <p className="text-xs text-[#5e5045] mt-1">
                        Edit call slots, notes &amp; reply on WhatsApp.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("designs")}
                      className="card-3d-hover text-left rounded-2xl brass-border bg-[#fdf9f2] p-5 cursor-pointer"
                    >
                      <Upload className="w-6 h-6 text-[#0f4c45] mb-2" />
                      <h3 className="font-bold text-[#1f1712]">Upload New Design</h3>
                      <p className="text-xs text-[#5e5045] mt-1">
                        Add maggam or computer work with photos &amp; prices.
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("website")}
                      className="card-3d-hover text-left rounded-2xl brass-border bg-[#fdf9f2] p-5 cursor-pointer"
                    >
                      <Pencil className="w-6 h-6 text-[#b8860b] mb-2" />
                      <h3 className="font-bold text-[#1f1712]">Edit Customer Website</h3>
                      <p className="text-xs text-[#5e5045] mt-1">
                        Update hero headline, banner &amp; shop timing live.
                      </p>
                    </button>
                  </div>
                </div>
              )}

              {/* CUSTOMER BOOKINGS TAB (View, Edit, Reply via WhatsApp) */}
              {tab === "bookings" && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-[#1f1712]">
                      Customer Bookings ({bookings.length})
                    </h2>
                  </div>

                  {bookings.length === 0 ? (
                    <div className="rounded-3xl brass-border bg-white p-10 text-center text-sm text-[#5e5045]">
                      No call/visit bookings yet. When customers book on `/book-call`, they appear
                      here so you can edit &amp; reply on WhatsApp.
                    </div>
                  ) : (
                    bookings.map((bk) => {
                      const edit = bookingEditMap[bk.id] ?? {
                        status: bk.status,
                        preferredDate: bk.preferredDate,
                        preferredSlot: bk.preferredSlot,
                        notes: bk.notes,
                        adminReply: bk.adminReply ?? "",
                      };
                      return (
                        <div
                          key={bk.id}
                          className="rounded-3xl brass-border-strong bg-white p-5 sm:p-6 shadow-md space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="text-xs font-bold text-[#8b1e3f]">
                                {bk.bookingCode} &bull; {bk.callType}
                              </span>
                              <h3 className="text-lg font-bold text-[#1f1712]">
                                {bk.customerName} ({bk.customerPhone})
                              </h3>
                              <p className="text-xs text-[#5e5045]">{bk.serviceInterest}</p>
                            </div>
                            <span className="rounded-full bg-[#fdf9f2] brass-border px-3 py-1 text-xs font-bold text-[#0f4c45]">
                              {edit.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#5e5045] mb-1">
                                Preferred Date
                              </label>
                              <input
                                type="text"
                                value={edit.preferredDate}
                                onChange={(e) =>
                                  setBookingEditMap((m) => ({
                                    ...m,
                                    [bk.id]: { ...edit, preferredDate: e.target.value },
                                  }))
                                }
                                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#5e5045] mb-1">
                                Time Slot
                              </label>
                              <input
                                type="text"
                                value={edit.preferredSlot}
                                onChange={(e) =>
                                  setBookingEditMap((m) => ({
                                    ...m,
                                    [bk.id]: { ...edit, preferredSlot: e.target.value },
                                  }))
                                }
                                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#5e5045] mb-1">
                                Status
                              </label>
                              <select
                                value={edit.status}
                                onChange={(e) =>
                                  setBookingEditMap((m) => ({
                                    ...m,
                                    [bk.id]: {
                                      ...edit,
                                      status: e.target.value as CallBooking["status"],
                                    },
                                  }))
                                }
                                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs"
                              >
                                <option value="BOOKED">BOOKED</option>
                                <option value="COMPLETED">COMPLETED</option>
                                <option value="CANCELLED">CANCELLED</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-[#5e5045] mb-1">
                                Customer Notes
                              </label>
                              <input
                                type="text"
                                value={edit.notes}
                                onChange={(e) =>
                                  setBookingEditMap((m) => ({
                                    ...m,
                                    [bk.id]: { ...edit, notes: e.target.value },
                                  }))
                                }
                                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-[#5e5045] mb-1">
                                Your Reply Message (Sent to WhatsApp)
                              </label>
                              <input
                                type="text"
                                value={edit.adminReply}
                                placeholder="Confirmed! Please visit at 5 PM..."
                                onChange={(e) =>
                                  setBookingEditMap((m) => ({
                                    ...m,
                                    [bk.id]: { ...edit, adminReply: e.target.value },
                                  }))
                                }
                                className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3 py-2 text-xs"
                              />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2.5 pt-1">
                            <button
                              type="button"
                              onClick={() => saveBookingEdit(bk)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f4c45] hover:bg-[#0b3833] text-white font-semibold px-4 py-2 text-xs cursor-pointer"
                            >
                              <Save className="w-3.5 h-3.5" />
                              <span>Save Changes</span>
                            </button>
                            <a
                              href={buildBookingWhatsAppLink(bk)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] hover:bg-[#1fb857] text-white font-bold px-4 py-2 text-xs shadow-sm"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Send Reply on WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* CUSTOM PHOTO QUOTES TAB */}
              {tab === "quotes" && (
                <div className="space-y-4">
                  <h2 className="text-xl font-bold text-[#1f1712]">
                    Customer Photo Quote Requests ({inquiries.length})
                  </h2>
                  {inquiries.map((inq) => {
                    const q = quoteMap[inq.id] ?? {
                      price: inq.quotedPrice ?? "",
                      days: String(inq.estimatedDays ?? 3),
                      reply: inq.ownerReply ?? "",
                    };
                    return (
                      <div
                        key={inq.id}
                        className="rounded-3xl brass-border-strong bg-white p-5 sm:p-6 shadow-md grid grid-cols-1 md:grid-cols-12 gap-5"
                      >
                        <div className="md:col-span-4 space-y-2">
                          {inq.imageUrl ? (
                            <img
                              src={inq.imageUrl}
                              alt={inq.trackingCode}
                              className="w-full h-44 object-cover rounded-2xl border border-[#d4c3a3]"
                            />
                          ) : (
                            <div className="w-full h-44 rounded-2xl bg-[#f6efe2] flex items-center justify-center text-xs text-[#5e5045]">
                              No photo attached
                            </div>
                          )}
                          <p className="text-xs font-bold text-[#8b1e3f]">
                            {inq.trackingCode} &bull; {inq.status}
                          </p>
                          <p className="text-sm font-bold text-[#1f1712]">{inq.customerName}</p>
                          <p className="text-xs text-[#5e5045]">
                            {inq.customerPhone} &bull; {inq.garmentType}
                          </p>
                          {inq.customerNotes && (
                            <p className="text-xs bg-[#fdf9f2] p-2.5 rounded-xl border border-[#e5d7be]">
                              &ldquo;{inq.customerNotes}&rdquo;
                            </p>
                          )}
                        </div>

                        <div className="md:col-span-8 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={q.price}
                              onChange={(e) =>
                                setQuoteMap((m) => ({
                                  ...m,
                                  [inq.id]: { ...q, price: e.target.value },
                                }))
                              }
                              placeholder="Quoted Price (e.g. ₹2,200)"
                              className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-xs"
                            />
                            <input
                              type="number"
                              value={q.days}
                              onChange={(e) =>
                                setQuoteMap((m) => ({
                                  ...m,
                                  [inq.id]: { ...q, days: e.target.value },
                                }))
                              }
                              placeholder="Days needed"
                              className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-xs"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={q.reply}
                            onChange={(e) =>
                              setQuoteMap((m) => ({
                                ...m,
                                [inq.id]: { ...q, reply: e.target.value },
                              }))
                            }
                            placeholder="Reply note for customer..."
                            className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-xs"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => updateInquiryStatus(inq, "CAN_MAKE")}
                              className="rounded-xl bg-[#0f4c45] text-white font-semibold px-3.5 py-2 text-xs cursor-pointer"
                            >
                              Save: Yes, We Can Stitch
                            </button>
                            <button
                              type="button"
                              onClick={() => updateInquiryStatus(inq, "NEED_TO_TALK")}
                              className="rounded-xl bg-[#b8860b] text-white font-semibold px-3.5 py-2 text-xs cursor-pointer"
                            >
                              Save: Need to Talk
                            </button>
                            <a
                              href={buildInquiryWhatsAppLink(inq)}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] text-white font-bold px-4 py-2 text-xs"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Reply on WhatsApp</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* UPLOAD NEW DESIGN & CATALOG MANAGER TAB */}
              {tab === "designs" && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddDesign}
                    className="rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-lg space-y-4"
                  >
                    <div className="flex items-center gap-2 text-lg font-bold text-[#1f1712]">
                      <Plus className="w-5 h-5 text-[#8b1e3f]" />
                      <h2>Upload New Design to Customer Catalog</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        required
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="Design Title (e.g. Bridal Mirror Maggam Blouse)"
                        className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-3 text-sm"
                      />
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value as ServiceCategory)}
                        className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-3 text-sm"
                      >
                        <option value="Computer Work">Computer Work</option>
                        <option value="Maggam Work">Maggam Work</option>
                        <option value="Blouse Stitching">Blouse Stitching</option>
                        <option value="Langa Voni">Langa Voni</option>
                        <option value="Frocks & Gowns">Frocks &amp; Gowns</option>
                        <option value="Material Tops">Material Tops</option>
                        <option value="Men's Shirts & Kurtas">Men&apos;s Shirts &amp; Kurtas</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <input
                        type="number"
                        required
                        value={newPriceMin}
                        onChange={(e) => setNewPriceMin(e.target.value)}
                        placeholder="Min ₹"
                        className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="number"
                        required
                        value={newPriceMax}
                        onChange={(e) => setNewPriceMax(e.target.value)}
                        placeholder="Max ₹"
                        className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="number"
                        required
                        value={newDays}
                        onChange={(e) => setNewDays(e.target.value)}
                        placeholder="Days"
                        className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                      <input
                        type="text"
                        value={newFabric}
                        onChange={(e) => setNewFabric(e.target.value)}
                        placeholder="Best Fabric"
                        className="rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Short note for customers..."
                      className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-2.5 text-sm"
                    />

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                      <label className="inline-flex items-center gap-2 rounded-xl brass-border-strong bg-[#fdf9f2] hover:bg-[#f6efe2] px-4 py-2.5 text-xs font-semibold cursor-pointer">
                        <Upload className="w-4 h-4 text-[#8b1e3f]" />
                        <span>{newImageDataUrl ? "Photo Selected (Change)" : "Upload Design Photo"}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleDesignPhotoSelect}
                          className="hidden"
                        />
                      </label>
                      {newImageDataUrl && (
                        <img
                          src={newImageDataUrl}
                          alt="Preview"
                          className="h-14 w-14 rounded-xl object-cover border border-[#d4a437]"
                        />
                      )}
                      <button
                        type="submit"
                        className="sm:ml-auto inline-flex items-center gap-2 rounded-xl bg-[#8b1e3f] hover:bg-[#68122d] text-white font-bold px-6 py-3 text-sm cursor-pointer shadow-md"
                      >
                        <Sparkles className="w-4 h-4 text-[#f7df94]" />
                        <span>Publish Design Live</span>
                      </button>
                    </div>
                  </form>

                  {/* Existing Designs List */}
                  <div className="rounded-3xl brass-border-strong bg-white p-6 shadow-md">
                    <h3 className="text-base font-bold text-[#1f1712] mb-4">
                      Live Catalog Designs ({designs.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {designs.map((d) => (
                        <div
                          key={d.id}
                          className="flex items-center justify-between gap-3 rounded-2xl brass-border bg-[#fdf9f2] p-3.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-[#8b1e3f]">
                              {d.code} &bull; {d.category}
                            </p>
                            <p className="text-sm font-bold text-[#1f1712] truncate">{d.title}</p>
                            <p className="text-xs text-[#5e5045]">
                              ₹{d.priceMin} – ₹{d.priceMax} &bull; {d.turnaroundDays} days
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteDesign(d.id)}
                            aria-label="Delete design"
                            className="p-2 rounded-xl text-[#8b1e3f] hover:bg-[#8b1e3f]/10 cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* LIVE WEBSITE EDITOR TAB */}
              {tab === "website" && siteConfig && (
                <form
                  onSubmit={handleSaveSiteConfig}
                  className="rounded-3xl brass-border-strong bg-white p-6 sm:p-8 shadow-lg space-y-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#1f1712]">
                        Live Customer Website Editor
                      </h2>
                      <p className="text-xs text-[#5e5045]">
                        Changes saved here update your customer homepage immediately.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                      Top Announcement Banner (leave empty to hide)
                    </label>
                    <input
                      type="text"
                      value={siteConfig.announcementBanner}
                      onChange={(e) =>
                        setSiteConfig({ ...siteConfig, announcementBanner: e.target.value })
                      }
                      placeholder="Example: Wedding Season Offer — 10% Off Bridal Maggam Bookings!"
                      className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-2.5 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                      Hero Trust Badge
                    </label>
                    <input
                      type="text"
                      value={siteConfig.heroBadge}
                      onChange={(e) =>
                        setSiteConfig({ ...siteConfig, heroBadge: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-2.5 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                        Headline Start
                      </label>
                      <input
                        type="text"
                        value={siteConfig.heroTitlePrefix}
                        onChange={(e) =>
                          setSiteConfig({ ...siteConfig, heroTitlePrefix: e.target.value })
                        }
                        className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                        Highlighted Word
                      </label>
                      <input
                        type="text"
                        value={siteConfig.heroTitleHighlight}
                        onChange={(e) =>
                          setSiteConfig({ ...siteConfig, heroTitleHighlight: e.target.value })
                        }
                        className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                        Headline Ending
                      </label>
                      <input
                        type="text"
                        value={siteConfig.heroTitleSuffix}
                        onChange={(e) =>
                          setSiteConfig({ ...siteConfig, heroTitleSuffix: e.target.value })
                        }
                        className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                      Hero Description
                    </label>
                    <textarea
                      rows={2}
                      value={siteConfig.heroSubtitle}
                      onChange={(e) =>
                        setSiteConfig({ ...siteConfig, heroSubtitle: e.target.value })
                      }
                      className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-2.5 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                        Shop Timing
                      </label>
                      <input
                        type="text"
                        value={siteConfig.shopTiming}
                        onChange={(e) =>
                          setSiteConfig({ ...siteConfig, shopTiming: e.target.value })
                        }
                        className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#4a3c31] mb-1.5">
                        WhatsApp Number
                      </label>
                      <input
                        type="text"
                        value={siteConfig.whatsappNumber}
                        onChange={(e) =>
                          setSiteConfig({ ...siteConfig, whatsappNumber: e.target.value })
                        }
                        className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] px-4 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8b1e3f] to-[#0f4c45] text-white font-bold px-7 py-3.5 text-sm shadow-lg cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>Publish Changes to Customer Website</span>
                  </button>
                </form>
              )}

              {/* SECURITY LOGS TAB */}
              {tab === "security" && (
                <div className="rounded-3xl brass-border-strong bg-white p-6 shadow-lg space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-[#1f1712]">Security &amp; Audit Logs</h2>
                      <p className="text-xs text-[#5e5045]">
                        Registered Admin: <strong>{adminAccount?.email}</strong> &bull; Phone:{" "}
                        <strong>+91 {adminAccount?.phone}</strong>
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef8f4] px-3 py-1 text-xs font-bold text-[#0f4c45]">
                      <ShieldAlert className="w-3.5 h-3.5" />
                      <span>All Endpoints Protected</span>
                    </span>
                  </div>

                  <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                    {logs.length === 0 ? (
                      <p className="text-xs text-[#5e5045]">No security events recorded yet.</p>
                    ) : (
                      logs.map((log) => (
                        <div
                          key={log.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl brass-border bg-[#fdf9f2] px-4 py-2.5 text-xs"
                        >
                          <div>
                            <span className="font-bold text-[#8b1e3f] mr-2">{log.event}</span>
                            <span className="text-[#1f1712]">{log.detail}</span>
                          </div>
                          <span className="text-[#5e5045]">
                            {log.ip} &bull; {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
