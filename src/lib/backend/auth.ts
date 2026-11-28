import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { readDatabase, writeDatabase } from "./db";
import type { AdminAccount, SecurityLog } from "./types";

export const ADMIN_COOKIE_NAME = "sb_admin_session";
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const MAX_OTP_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function getSessionSecret(): string {
  const envSecret = process.env.ADMIN_SESSION_SECRET;
  if (envSecret && envSecret.length >= 16) return envSecret;
  // Deterministic fallback derived from deployment context so tokens remain verifiable
  // across warm invocations without hardcoding a static literal password.
  const seed = process.env.VERCEL_URL || process.env.NEXT_PUBLIC_SITE_URL || "sonia-botiq-local-atelier";
  return crypto.createHash("sha256").update(`sb-key-v2:${seed}`).digest("hex");
}

function hashOtp(otp: string, salt: string): string {
  return crypto.createHash("sha256").update(`${salt}:${otp}`).digest("hex");
}

function signToken(payloadBase64: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadBase64)
    .digest("base64url");
}

export function appendSecurityLog(
  event: SecurityLog["event"],
  detail: string,
  ip = "local"
): void {
  const db = readDatabase();
  const entry: SecurityLog = {
    id: `sec-${Date.now()}-${crypto.randomBytes(2).toString("hex")}`,
    event,
    detail,
    ip,
    timestamp: new Date().toISOString(),
  };
  db.securityLogs = [entry, ...(db.securityLogs ?? [])].slice(0, 100);
  writeDatabase(db);
}

/**
 * Registers or validates the admin's email & phone in the database,
 * generates a hashed 6-digit OTP, and dispatches it via SMS if configured.
 */
export async function createAndDispatchOtp(
  email: string,
  phone: string,
  ip: string
): Promise<{
  challengeId: string;
  expiresInSec: number;
  smsSent: boolean;
  emailSent: boolean;
  deliveryChannel: string;
  deliveryError?: string;
  previewOtp?: string;
}> {
  const db = readDatabase();

  // Optional strict lock via environment variables
  const lockedEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const lockedPhone = process.env.ADMIN_PHONE?.replace(/\D/g, "");
  if (lockedEmail && lockedEmail !== email) {
    appendSecurityLog("OTP_FAILED", `Rejected non-matching email attempt (${email})`, ip);
    throw new Error("This email is not authorized for Sonia Botiq Admin.");
  }
  if (lockedPhone && lockedPhone !== phone) {
    appendSecurityLog("OTP_FAILED", `Rejected non-matching phone attempt`, ip);
    throw new Error("This phone number is not authorized for Sonia Botiq Admin.");
  }

  // Check if previous challenge for this email/phone is currently locked out
  const now = Date.now();
  const activeLock = (db.otpChallenges ?? []).find(
    (c) => (c.email === email || c.phone === phone) && c.lockedUntil && c.lockedUntil > now
  );
  if (activeLock && activeLock.lockedUntil) {
    const minsLeft = Math.ceil((activeLock.lockedUntil - now) / 60_000);
    throw new Error(`Too many wrong OTP attempts. Try again in ${minsLeft} minute(s).`);
  }

  // Store/update the registered admin email & phone in database
  const existing = db.adminAccount;
  const account: AdminAccount = {
    email,
    phone,
    registeredAt: existing?.registeredAt ?? new Date().toISOString(),
    lastLoginAt: existing?.lastLoginAt,
  };
  db.adminAccount = account;

  // Generate 6-digit cryptographically secure OTP
  const otp = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString("hex");
  const challengeId = `otp-${crypto.randomUUID()}`;

  // Keep only non-expired challenges (max 20)
  db.otpChallenges = [
    {
      id: challengeId,
      email,
      phone,
      otpHash: hashOtp(otp, salt),
      salt,
      expiresAt: now + OTP_TTL_MS,
      attempts: 0,
      createdAt: now,
    },
    ...(db.otpChallenges ?? []).filter((c) => c.expiresAt > now && c.email !== email),
  ].slice(0, 20);

  db.securityLogs = [
    {
      id: `sec-${Date.now()}`,
      event: "OTP_REQUESTED" as const,
      detail: `OTP requested for ${email} (+91 ${phone.slice(0, 2)}******${phone.slice(-2)})`,
      ip,
      timestamp: new Date().toISOString(),
    },
    ...(db.securityLogs ?? []),
  ].slice(0, 100);

  writeDatabase(db);

  // Dispatch OTP via configured SMS provider (Fast2SMS or Twilio) + optional Email (Resend)
  let smsSent = false;
  let emailSent = false;
  let deliveryChannel = "server-log";
  let deliveryError = "";

  const fast2smsKey = process.env.FAST2SMS_API_KEY?.trim();
  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_PHONE_NUMBER?.trim();
  const resendKey = process.env.RESEND_API_KEY?.trim();

  if (fast2smsKey) {
    // Try Fast2SMS OTP route first, then Quick SMS ("q") route if needed
    const payloads = [
      { route: "otp", variables_values: otp, numbers: phone },
      {
        route: "q",
        message: `Your SONIA BOTIQ Admin login OTP is ${otp}. Valid for 5 minutes. Do not share.`,
        language: "english",
        flash: 0,
        numbers: phone,
      },
    ];

    for (const payload of payloads) {
      try {
        const resp = await fetch("https://www.fast2sms.com/dev/bulkV2", {
          method: "POST",
          headers: {
            authorization: fast2smsKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        const data = (await resp.json().catch(() => null)) as {
          return?: boolean;
          message?: string | string[];
        } | null;

        if (resp.ok && data?.return === true) {
          smsSent = true;
          deliveryChannel = `Fast2SMS (${payload.route})`;
          deliveryError = "";
          break;
        } else {
          const msg = Array.isArray(data?.message)
            ? data.message.join(", ")
            : data?.message || `HTTP ${resp.status}`;
          deliveryError = `Fast2SMS: ${msg}`;
        }
      } catch (err) {
        deliveryError = err instanceof Error ? `Fast2SMS network error: ${err.message}` : "Fast2SMS request failed.";
      }
    }
  } else if (twilioSid && twilioToken && twilioFrom) {
    try {
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
      const form = new URLSearchParams({
        To: `+91${phone}`,
        From: twilioFrom,
        Body: `Your SONIA BOTIQ Admin login OTP is ${otp}. Valid for 5 minutes.`,
      });
      const resp = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: form.toString(),
        }
      );
      if (resp.ok) {
        smsSent = true;
        deliveryChannel = "Twilio SMS";
      } else {
        deliveryError = `Twilio SMS failed (HTTP ${resp.status}).`;
      }
    } catch {
      deliveryError = "Twilio network error.";
    }
  } else {
    deliveryError = "No SMS API key (FAST2SMS_API_KEY or Twilio) is configured in Vercel Environment Variables.";
  }

  // Optional free Email OTP delivery via Resend (resend.com)
  if (resendKey) {
    try {
      const resp = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "SONIA BOTIQ <onboarding@resend.dev>",
          to: [email],
          subject: `SONIA BOTIQ Admin Login OTP: ${otp}`,
          text: `Your SONIA BOTIQ Admin Login OTP is ${otp}. It is valid for 5 minutes. Do not share this code.`,
        }),
      });
      if (resp.ok) {
        emailSent = true;
        deliveryChannel = smsSent ? `${deliveryChannel} + Email` : "Email (Resend)";
      }
    } catch {
      // Ignore email error if SMS already succeeded
    }
  }

  if (!smsSent && !emailSent) {
    console.info(`[SONIA BOTIQ ADMIN OTP] Phone: +91${phone} | Email: ${email} | OTP: ${otp} | Reason: ${deliveryError}`);
  }

  appendSecurityLog(
    "OTP_SENT",
    `OTP dispatched via ${deliveryChannel} to +91 ${phone.slice(0, 2)}******${phone.slice(-2)}${deliveryError ? ` (${deliveryError})` : ""}`,
    ip
  );

  // Only include previewOtp if explicitly enabled via DEMO_OTP_PREVIEW=true or local dev
  const allowPreview =
    process.env.DEMO_OTP_PREVIEW === "true" || process.env.NODE_ENV !== "production";

  return {
    challengeId,
    expiresInSec: Math.floor(OTP_TTL_MS / 1000),
    smsSent,
    emailSent,
    deliveryChannel,
    ...(deliveryError && !smsSent ? { deliveryError } : {}),
    ...(allowPreview ? { previewOtp: otp } : {}),
  };
}

export function verifyOtpAndCreateSession(
  challengeId: string,
  email: string,
  phone: string,
  otpInput: string,
  ip: string
): { token: string; account: AdminAccount } {
  const db = readDatabase();
  const now = Date.now();
  const idx = (db.otpChallenges ?? []).findIndex(
    (c) => c.id === challengeId && c.email === email && c.phone === phone
  );

  if (idx === -1) {
    appendSecurityLog("OTP_FAILED", `Invalid challenge for ${email}`, ip);
    throw new Error("OTP session expired or invalid. Please request a new OTP.");
  }

  const challenge = db.otpChallenges[idx];

  if (challenge.lockedUntil && challenge.lockedUntil > now) {
    const minsLeft = Math.ceil((challenge.lockedUntil - now) / 60_000);
    throw new Error(`Account temporarily locked. Try again in ${minsLeft} minute(s).`);
  }

  if (challenge.expiresAt < now) {
    db.otpChallenges.splice(idx, 1);
    writeDatabase(db);
    appendSecurityLog("OTP_FAILED", `Expired OTP submitted for ${email}`, ip);
    throw new Error("OTP has expired. Please request a new OTP.");
  }

  const expectedBuf = Buffer.from(challenge.otpHash, "hex");
  const actualBuf = Buffer.from(hashOtp(otpInput.trim(), challenge.salt), "hex");
  const isMatch =
    expectedBuf.length === actualBuf.length && crypto.timingSafeEqual(expectedBuf, actualBuf);

  if (!isMatch) {
    challenge.attempts += 1;
    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
      challenge.lockedUntil = now + LOCKOUT_MS;
    }
    db.otpChallenges[idx] = challenge;
    writeDatabase(db);
    appendSecurityLog(
      "OTP_FAILED",
      `Wrong OTP attempt #${challenge.attempts} for ${email}`,
      ip
    );
    const left = Math.max(0, MAX_OTP_ATTEMPTS - challenge.attempts);
    throw new Error(
      left > 0
        ? `Incorrect OTP. ${left} attempt(s) remaining.`
        : "Too many wrong attempts. Locked for 15 minutes."
    );
  }

  // OTP verified! Remove challenge and create signed session
  db.otpChallenges.splice(idx, 1);
  const jti = crypto.randomUUID();
  const expiresAt = now + SESSION_TTL_MS;

  const account: AdminAccount = {
    email,
    phone,
    registeredAt: db.adminAccount?.registeredAt ?? new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };
  db.adminAccount = account;
  db.activeSessions = [
    { jti, email, phone, expiresAt, createdAt: now },
    ...(db.activeSessions ?? []).filter((s) => s.expiresAt > now),
  ].slice(0, 10);

  db.securityLogs = [
    {
      id: `sec-${Date.now()}`,
      event: "LOGIN_SUCCESS" as const,
      detail: `Admin logged in (${email})`,
      ip,
      timestamp: new Date().toISOString(),
    },
    ...(db.securityLogs ?? []),
  ].slice(0, 100);

  writeDatabase(db);

  const payload = Buffer.from(
    JSON.stringify({ jti, email, phone, exp: expiresAt }),
    "utf-8"
  ).toString("base64url");
  const sig = signToken(payload);
  return { token: `${payload}.${sig}`, account };
}

export function verifySessionToken(token: string | undefined): {
  valid: boolean;
  email?: string;
  phone?: string;
  jti?: string;
} {
  if (!token || !token.includes(".")) return { valid: false };
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return { valid: false };

  const expectedSig = signToken(payload);
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf-8")) as {
      jti: string;
      email: string;
      phone: string;
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) {
      return { valid: false };
    }
    const db = readDatabase();
    const active = (db.activeSessions ?? []).some(
      (s) => s.jti === parsed.jti && s.expiresAt > Date.now()
    );
    if (!active) return { valid: false };
    return { valid: true, email: parsed.email, phone: parsed.phone, jti: parsed.jti };
  } catch {
    return { valid: false };
  }
}

export async function requireAdminSession(req?: NextRequest) {
  let token: string | undefined;
  if (req) {
    token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  }
  return verifySessionToken(token);
}

export function revokeSession(jti: string | undefined, ip: string): void {
  if (!jti) return;
  const db = readDatabase();
  db.activeSessions = (db.activeSessions ?? []).filter((s) => s.jti !== jti);
  writeDatabase(db);
  appendSecurityLog("LOGOUT", "Admin logged out and session revoked", ip);
}
