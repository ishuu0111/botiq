import { NextRequest, NextResponse } from "next/server";
import { appendSecurityLog, requireAdminSession } from "@/lib/backend/auth";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import {
  getClientIp,
  isValidIndianPhone,
  normalizePhone,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/backend/security";
import type { CallBooking, CallType } from "@/lib/backend/types";

const VALID_STATUSES = new Set<CallBooking["status"]>(["BOOKED", "COMPLETED", "CANCELLED"]);

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated access to bookings", getClientIp(req));
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const db = readDatabase();
  return NextResponse.json({ bookings: db.bookings });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const rate = checkRateLimit(`bookings-post:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Please wait ${rate.retryAfterSec} seconds before booking again.` },
      { status: 429 }
    );
  }

  const body = (await req.json()) as {
    customerName?: string;
    customerPhone?: string;
    serviceInterest?: string;
    preferredDate?: string;
    preferredSlot?: string;
    callType?: CallType;
    notes?: string;
  };

  const customerName = sanitizeText(body.customerName, 80);
  const customerPhone = normalizePhone(body.customerPhone);
  const preferredDate = sanitizeText(body.preferredDate, 30);
  const preferredSlot = sanitizeText(body.preferredSlot, 40);

  if (!customerName || !isValidIndianPhone(customerPhone) || !preferredDate || !preferredSlot) {
    return NextResponse.json(
      { error: "Please enter your name, valid 10-digit mobile number, date, and time slot." },
      { status: 400 }
    );
  }

  const db = readDatabase();
  const booking: CallBooking = {
    id: `bk-${Date.now()}`,
    bookingCode: `CALL-${Math.floor(100 + Math.random() * 900)}`,
    customerName,
    customerPhone,
    serviceInterest: sanitizeText(body.serviceInterest, 80) || "Blouse / Maggam Stitching",
    preferredDate,
    preferredSlot,
    callType: (sanitizeText(body.callType, 40) as CallType) || "Phone Call",
    notes: sanitizeText(body.notes, 300),
    status: "BOOKED",
    createdAt: new Date().toISOString(),
  };

  db.bookings.unshift(booking);
  writeDatabase(db);

  return NextResponse.json({ booking }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated booking update", ip);
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const body = (await req.json()) as {
    id?: string;
    status?: CallBooking["status"];
    preferredDate?: string;
    preferredSlot?: string;
    notes?: string;
    adminReply?: string;
  };

  const id = sanitizeText(body.id, 60);
  if (!id || !body.status || !VALID_STATUSES.has(body.status)) {
    return NextResponse.json({ error: "Valid booking ID and status are required." }, { status: 400 });
  }

  const db = readDatabase();
  const idx = db.bookings.findIndex((b) => b.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  db.bookings[idx] = {
    ...db.bookings[idx],
    status: body.status,
    preferredDate:
      body.preferredDate !== undefined
        ? sanitizeText(body.preferredDate, 30)
        : db.bookings[idx].preferredDate,
    preferredSlot:
      body.preferredSlot !== undefined
        ? sanitizeText(body.preferredSlot, 40)
        : db.bookings[idx].preferredSlot,
    notes: body.notes !== undefined ? sanitizeText(body.notes, 300) : db.bookings[idx].notes,
    adminReply:
      body.adminReply !== undefined
        ? sanitizeText(body.adminReply, 300)
        : db.bookings[idx].adminReply,
  };

  writeDatabase(db);
  appendSecurityLog("ADMIN_ACTION", `Updated booking ${db.bookings[idx].bookingCode} -> ${body.status}`, ip);

  return NextResponse.json({ booking: db.bookings[idx] });
}
