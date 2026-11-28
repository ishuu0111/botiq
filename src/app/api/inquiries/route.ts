import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import type { CustomInquiry, InquiryStatus, ServiceCategory } from "@/lib/backend/types";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads", "custom");

function saveCompressedDataUrl(dataUrl: string, trackingCode: string): string {
  if (!dataUrl || !dataUrl.startsWith("data:image/")) {
    return "";
  }
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/);
  if (!match) return "";

  const ext = match[1] === "jpeg" ? "jpg" : match[1];
  const base64Data = match[2];
  const buffer = Buffer.from(base64Data, "base64");

  // Cap stored upload at 2 MB to protect disk & bandwidth
  if (buffer.length > 2 * 1024 * 1024) {
    throw new Error("Image is too large after compression. Please choose a smaller photo.");
  }

  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const fileName = `${trackingCode}-${Date.now()}.${ext}`;
  const fullPath = path.join(UPLOAD_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);
  return `/uploads/custom/${fileName}`;
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const trackingCode = searchParams.get("code")?.trim().toUpperCase();

  const db = readDatabase();
  if (trackingCode) {
    const found = db.inquiries.find((i) => i.trackingCode.toUpperCase() === trackingCode);
    if (!found) {
      return NextResponse.json({ error: "No upload found with this code." }, { status: 404 });
    }
    return NextResponse.json({ inquiry: found });
  }

  return NextResponse.json({ inquiries: db.inquiries });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rate = checkRateLimit(`inquiries-post:${ip}`, 10, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Please wait ${rate.retryAfterSec} seconds before sending another design.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as {
      customerName?: string;
      customerPhone?: string;
      garmentType?: ServiceCategory;
      needByDate?: string;
      customerNotes?: string;
      imageDataUrl?: string;
    };

    const customerName = (body.customerName ?? "").trim();
    const customerPhone = (body.customerPhone ?? "").replace(/\D/g, "");

    if (!customerName || customerPhone.length < 10) {
      return NextResponse.json(
        { error: "Please enter your name and a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    const db = readDatabase();
    const trackingCode = `SB-${Math.floor(1000 + Math.random() * 9000)}`;
    const imageUrl = body.imageDataUrl ? saveCompressedDataUrl(body.imageDataUrl, trackingCode) : "";

    const now = new Date().toISOString();
    const inquiry: CustomInquiry = {
      id: `inq-${Date.now()}`,
      trackingCode,
      customerName,
      customerPhone,
      garmentType: body.garmentType ?? "Blouse Stitching",
      needByDate: body.needByDate || "Flexible",
      customerNotes: (body.customerNotes ?? "").trim(),
      imageUrl,
      status: "PENDING",
      createdAt: now,
      updatedAt: now,
    };

    db.inquiries.unshift(inquiry);
    writeDatabase(db);

    return NextResponse.json({ inquiry }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not save your design upload.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const body = (await req.json()) as {
    id?: string;
    status?: InquiryStatus;
    quotedPrice?: string;
    estimatedDays?: number;
    ownerReply?: string;
  };

  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Inquiry ID and status are required." }, { status: 400 });
  }

  const db = readDatabase();
  const idx = db.inquiries.findIndex((i) => i.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }

  db.inquiries[idx] = {
    ...db.inquiries[idx],
    status: body.status,
    quotedPrice: body.quotedPrice ?? db.inquiries[idx].quotedPrice,
    estimatedDays: body.estimatedDays ?? db.inquiries[idx].estimatedDays,
    ownerReply: body.ownerReply ?? db.inquiries[idx].ownerReply,
    updatedAt: new Date().toISOString(),
  };

  writeDatabase(db);
  return NextResponse.json({ inquiry: db.inquiries[idx] });
}
