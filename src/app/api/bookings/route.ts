import { NextRequest, NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import type { CallBooking, CallType } from "@/lib/backend/types";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json({ bookings: db.bookings });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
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

  const customerName = (body.customerName ?? "").trim();
  const customerPhone = (body.customerPhone ?? "").replace(/\D/g, "");

  if (!customerName || customerPhone.length < 10 || !body.preferredDate || !body.preferredSlot) {
    return NextResponse.json(
      { error: "Please enter your name, 10-digit phone number, date, and time slot." },
      { status: 400 }
    );
  }

  const db = readDatabase();
  const booking: CallBooking = {
    id: `bk-${Date.now()}`,
    bookingCode: `CALL-${Math.floor(100 + Math.random() * 900)}`,
    customerName,
    customerPhone,
    serviceInterest: body.serviceInterest || "Blouse / Maggam Stitching",
    preferredDate: body.preferredDate,
    preferredSlot: body.preferredSlot,
    callType: body.callType ?? "Phone Call",
    notes: (body.notes ?? "").trim(),
    status: "BOOKED",
    createdAt: new Date().toISOString(),
  };

  db.bookings.unshift(booking);
  writeDatabase(db);

  return NextResponse.json({ booking }, { status: 201 });
}

export async function PATCH(req: NextRequest) {
  const body = (await req.json()) as {
    id?: string;
    status?: "BOOKED" | "COMPLETED" | "CANCELLED";
  };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Booking ID and status are required." }, { status: 400 });
  }

  const db = readDatabase();
  const idx = db.bookings.findIndex((b) => b.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  }

  db.bookings[idx].status = body.status;
  writeDatabase(db);
  return NextResponse.json({ booking: db.bookings[idx] });
}
