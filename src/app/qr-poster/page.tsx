"use client";

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Printer } from "lucide-react";
import { SoniaLogo } from "@/components/brand/SoniaLogo";

export default function QrPosterPage() {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [targetUrl, setTargetUrl] = useState("");

  useEffect(() => {
    const origin = window.location.origin;
    const url = `${origin}/designs`;
    setTargetUrl(url);
    QRCode.toDataURL(url, {
      width: 320,
      margin: 2,
      color: {
        dark: "#68122d",
        light: "#ffffff",
      },
    }).then(setQrDataUrl);
  }, []);

  return (
    <div className="py-10 px-4 max-w-xl mx-auto">
      <div className="mb-6 flex items-center justify-between print:hidden">
        <p className="text-sm text-[#5e5045]">
          Print and keep this card on your shop counter in Vizianagaram.
        </p>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8b1e3f] text-white font-semibold px-4 py-2 text-sm cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          <span>Print Poster</span>
        </button>
      </div>

      {/* Printable Luxury Shop Card */}
      <div className="rounded-3xl border-4 border-[#b8860b] bg-white p-8 sm:p-10 text-center space-y-6 shadow-2xl">
        <div className="flex justify-center">
          <SoniaLogo darkText />
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#68122d]">
            Scan to See 100+ Designs &amp; Prices
          </h1>
          <p className="text-sm text-[#5e5045]">
            Blouse Stitching • Maggam Work • Computer Work • Langa Vonis • Frocks • Men&apos;s Shirts
          </p>
        </div>

        {qrDataUrl && (
          <div className="inline-block rounded-2xl bg-[#fdf9f2] p-4 border-2 border-[#b8860b]">
            <img src={qrDataUrl} alt="Scan for Sonia Botiq Designs" className="w-56 h-56 mx-auto" />
          </div>
        )}

        <div className="text-xs text-[#5e5045] space-y-1">
          <p className="text-sm font-semibold text-[#1f1712]">Owner: Praveen • 7989056532</p>
          <p>Vizianagaram, Andhra Pradesh</p>
          <p className="text-[11px] opacity-75 break-all">{targetUrl}</p>
        </div>
      </div>
    </div>
  );
}
