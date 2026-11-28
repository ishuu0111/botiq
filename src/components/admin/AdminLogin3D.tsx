"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

interface AdminLogin3DProps {
  onSuccess: () => void;
}

export function AdminLogin3D({ onSuccess }: AdminLogin3DProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [deliveryInfo, setDeliveryInfo] = useState("");
  const [deliveryError, setDeliveryError] = useState("");
  const [previewOtp, setPreviewOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft]);

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send OTP.");
        setLoading(false);
        return;
      }

      setChallengeId(data.challengeId);
      setSecondsLeft(data.expiresInSec || 300);
      setPreviewOtp(data.previewOtp || "");
      setDeliveryError(data.deliveryError || "");
      setDeliveryInfo(
        data.smsSent
          ? `6-digit OTP sent via ${data.deliveryChannel} to +91 ${phone}`
          : data.emailSent
          ? `6-digit OTP sent to ${email} (SMS unavailable)`
          : `Email & phone saved in database for +91 ${phone}`
      );
      setOtpDigits(["", "", "", "", "", ""]);
      setStep(2);
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    } catch {
      setError("Network error while requesting OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleDigitChange = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, "");
    if (!clean) {
      const next = [...otpDigits];
      next[idx] = "";
      setOtpDigits(next);
      return;
    }

    if (clean.length > 1) {
      const chars = clean.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      chars.forEach((c, i) => {
        next[i] = c;
      });
      setOtpDigits(next);
      const focusIdx = Math.min(5, chars.length - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[idx] = clean;
    setOtpDigits(next);
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const otp = otpDigits.join("");
    if (otp.length !== 6) {
      setError("Please enter all 6 digits of your OTP.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ challengeId, email, phone, otp }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid OTP.");
        setLoading(false);
        return;
      }
      onSuccess();
    } catch {
      setError("Network error while verifying OTP.");
    } finally {
      setLoading(false);
    }
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="min-h-[82vh] py-12 px-4 sm:px-6 flex items-center justify-center perspective-1200">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left 3D Glassmorphic Login Card */}
        <div className="lg:col-span-7 rounded-3xl brass-border-strong bg-white/95 backdrop-blur-xl p-7 sm:p-10 shadow-[0_30px_70px_-20px_rgba(104,18,45,0.22)]">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#8b1e3f]/10 px-3.5 py-1.5 text-xs font-bold text-[#8b1e3f]">
              <Lock className="w-3.5 h-3.5" />
              <span>STEP {step} OF 2 &bull; ADMIN SECURITY</span>
            </div>
            <span className="text-xs font-semibold text-[#0f4c45]">SONIA BOTIQ</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-[#1f1712]">
            {step === 1 ? "Admin Verification Login" : "Enter 6-Digit Phone OTP"}
          </h1>
          <p className="mt-2 text-sm text-[#5e5045]">
            {step === 1
              ? "Enter your admin email and mobile number. Both are saved securely and a One-Time Password will be sent to your phone."
              : deliveryInfo}
          </p>

          {step === 1 ? (
            <form onSubmit={handleRequestOtp} className="mt-7 space-y-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3c31] mb-2">
                  Admin Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8b1e3f] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="owner@soniabotiq.com"
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] pl-10 pr-4 py-3 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#4a3c31] mb-2">
                  Registered Mobile Number (+91)
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#0f4c45] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="7989056532"
                    className="w-full rounded-xl bg-[#fdf9f2] border border-[#d4c3a3] pl-10 pr-4 py-3 text-sm text-[#1f1712] focus:outline-none focus:border-[#8b1e3f] transition"
                  />
                </div>
              </div>

              {error && (
                <div className="rounded-xl bg-[#fff0f3] border border-[#8b1e3f]/30 px-4 py-3 text-xs font-medium text-[#8b1e3f]">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8b1e3f] to-[#68122d] hover:opacity-95 text-white font-bold py-3.5 text-sm shadow-lg shadow-[#8b1e3f]/25 transition cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? "Saving & Sending OTP..." : "Save & Send OTP to Phone"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-7 space-y-6">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#4a3c31]">
                    6-Digit OTP Code
                  </label>
                  <span className="text-xs font-semibold text-[#8b1e3f]">
                    Expires in {mins}:{secs}
                  </span>
                </div>

                <div className="grid grid-cols-6 gap-2 sm:gap-3">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      className="h-12 sm:h-14 text-center text-lg sm:text-xl font-bold rounded-xl bg-[#fdf9f2] border-2 border-[#d4a437]/60 focus:border-[#8b1e3f] text-[#1f1712] focus:outline-none shadow-inner transition"
                    />
                  ))}
                </div>
              </div>

              {deliveryError && !previewOtp && (
                <div className="rounded-xl bg-[#fff8e6] border border-[#b8860b]/40 px-4 py-3 text-xs text-[#6b4e06]">
                  <strong>SMS Not Delivered:</strong> {deliveryError}
                  <span className="block mt-1 text-[11px]">
                    Check <code>FAST2SMS_API_KEY</code> in Vercel (or add free <code>RESEND_API_KEY</code> for Email OTP / <code>DEMO_OTP_PREVIEW=true</code> for testing), then Redeploy.
                  </span>
                </div>
              )}

              {previewOtp && (
                <div className="rounded-xl bg-[#eef8f4] border border-[#0f4c45]/30 px-4 py-3 text-xs text-[#0f4c45]">
                  <strong>Setup Mode OTP:</strong> <span className="font-mono font-bold text-sm">{previewOtp}</span>
                  <span className="block mt-0.5 text-[11px] opacity-80">
                    Add <code>FAST2SMS_API_KEY</code> or Twilio env vars on Vercel for live SMS delivery.
                  </span>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-[#fff0f3] border border-[#8b1e3f]/30 px-4 py-3 text-xs font-medium text-[#8b1e3f]">
                  {error}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#0f4c45] to-[#1a6e64] text-white font-bold py-3.5 text-sm shadow-lg transition cursor-pointer disabled:opacity-60"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>{loading ? "Verifying..." : "Verify OTP & Open Panel"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestOtp()}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-2xl brass-border-strong bg-white hover:bg-[#f6efe2] text-[#1f1712] font-semibold px-4 py-3.5 text-xs transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Resend</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setStep(1);
                  setError("");
                }}
                className="text-xs font-semibold text-[#5e5045] hover:text-[#8b1e3f] underline cursor-pointer"
              >
                Change Email or Phone Number
              </button>
            </form>
          )}
        </div>

        {/* Right 3D Sculpted Security Showcase Card */}
        <div className="lg:col-span-5 rounded-3xl bridal-banner-bg text-white p-7 sm:p-9 flex flex-col justify-between shadow-2xl relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-[#f7df94]/15 blur-2xl" />
          <div className="absolute -left-10 -bottom-10 w-44 h-44 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-white/15 backdrop-blur-md border border-[#f7df94]/40 flex items-center justify-center shadow-lg mb-6 animate-float-slow">
              <ShieldCheck className="w-8 h-8 text-[#f7df94]" />
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#f7df94]">
              <Sparkles className="w-3 h-3" /> ZERO-VULNERABILITY SHIELD
            </span>

            <h2 className="mt-4 text-2xl sm:text-3xl font-bold leading-snug">
              Protected Boutique Control Center
            </h2>
            <p className="mt-3 text-sm text-[#f6efe2]/85 leading-relaxed">
              Manage customer bookings, reply on WhatsApp, upload new maggam &amp; computer work
              designs, and update your live website safely.
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-3 border-t border-white/15 pt-6 text-xs text-[#f6efe2]/90">
            {[
              "SHA-256 Hashed 6-Digit OTP Verification",
              "5-Attempt Brute-Force Lockout & Rate Limiting",
              "Signed HttpOnly Strict Session Cookie",
              "Real-Time Security & Audit Activity Log",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#f7df94] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
