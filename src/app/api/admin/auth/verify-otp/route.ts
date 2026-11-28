import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, verifyOtpAndCreateSession } from "@/lib/backend/auth";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import {
  getClientIp,
  isValidEmail,
  isValidIndianPhone,
  normalizeEmail,
  normalizePhone,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/backend/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const ipRate = checkRateLimit(`admin-verify:${ip}`, 10, 60_000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      { error: `Too many login attempts. Wait ${ipRate.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      challengeId?: string;
      email?: string;
      phone?: string;
      otp?: string;
    };

    const challengeId = sanitizeText(body.challengeId, 80);
    const email = normalizeEmail(body.email);
    const phone = normalizePhone(body.phone);
    const otp = (body.otp ?? "").replace(/\D/g, "");

    if (!challengeId || !isValidEmail(email) || !isValidIndianPhone(phone)) {
      return NextResponse.json({ error: "Invalid login session details." }, { status: 400 });
    }
    if (otp.length !== 6) {
      return NextResponse.json({ error: "Please enter the 6-digit OTP." }, { status: 400 });
    }

    const { token, account } = verifyOtpAndCreateSession(challengeId, email, phone, otp, ip);

    const res = NextResponse.json({ authenticated: true, account }, { status: 200 });
    res.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 8 * 60 * 60, // 8 hours
    });
    return res;
  } catch (err) {
    const message = err instanceof Error ? err.message : "OTP verification failed.";
    return NextResponse.json({ error: message }, { status: 401 });
  }
}
