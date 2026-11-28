import { NextRequest, NextResponse } from "next/server";
import { createAndDispatchOtp } from "@/lib/backend/auth";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import {
  getClientIp,
  isValidEmail,
  isValidIndianPhone,
  normalizeEmail,
  normalizePhone,
  verifySameOrigin,
} from "@/lib/backend/security";

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const ipRate = checkRateLimit(`admin-otp-ip:${ip}`, 5, 60_000);
  if (!ipRate.allowed) {
    return NextResponse.json(
      { error: `Too many OTP requests. Please wait ${ipRate.retryAfterSec} seconds.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as { email?: string; phone?: string };
    const email = normalizeEmail(body.email);
    const phone = normalizePhone(body.phone);

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid admin email address." },
        { status: 400 }
      );
    }

    if (!isValidIndianPhone(phone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const phoneRate = checkRateLimit(`admin-otp-phone:${phone}`, 4, 60_000);
    if (!phoneRate.allowed) {
      return NextResponse.json(
        { error: `OTP recently sent. Wait ${phoneRate.retryAfterSec} seconds.` },
        { status: 429 }
      );
    }

    const result = await createAndDispatchOtp(email, phone, ip);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not send OTP.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
