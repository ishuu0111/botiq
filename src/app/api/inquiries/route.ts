import { NextRequest, NextResponse } from "next/server";
import { appendSecurityLog, requireAdminSession } from "@/lib/backend/auth";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import {
  getClientIp,
  isValidIndianPhone,
  normalizePhone,
  sanitizeSafeImageUrl,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/backend/security";
import type { CustomInquiry, InquiryStatus, ServiceCategory } from "@/lib/backend/types";

const VALID_STATUSES = new Set<InquiryStatus>(["PENDING", "CAN_MAKE", "NEED_TO_TALK", "NOT_POSSIBLE"]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const trackingCode = sanitizeText(searchParams.get("code") ?? "", 20).toUpperCase();

  const db = readDatabase();

  // Public single-item lookup by tracking code: redact customer phone for privacy
  if (trackingCode) {
    const found = db.inquiries.find((i) => i.trackingCode.toUpperCase() === trackingCode);
    if (!found) {
      return NextResponse.json({ error: "No upload found with this code." }, { status: 404 });
    }
    return NextResponse.json({
      inquiry: {
        id: found.id,
        trackingCode: found.trackingCode,
        customerName: found.customerName,
        customerPhone: "", // Redacted in public tracking response
        garmentType: found.garmentType,
        needByDate: found.needByDate,
        customerNotes: found.customerNotes,
        imageUrl: found.imageUrl,
        status: found.status,
        quotedPrice: found.quotedPrice,
        estimatedDays: found.estimatedDays,
        ownerReply: found.ownerReply,
        createdAt: found.createdAt,
        updatedAt: found.updatedAt,
      },
    });
  }

  // Listing all customer inquiries requires verified Admin session
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated access to all inquiries", getClientIp(req));
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  return NextResponse.json({ inquiries: db.inquiries });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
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

    const customerName = sanitizeText(body.customerName, 80);
    const customerPhone = normalizePhone(body.customerPhone);

    if (!customerName || !isValidIndianPhone(customerPhone)) {
      return NextResponse.json(
        { error: "Please enter your name and a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const db = readDatabase();
    const trackingCode = `SB-${Math.floor(1000 + Math.random() * 9000)}`;
    const imageUrl = body.imageDataUrl ? sanitizeSafeImageUrl(body.imageDataUrl) : "";

    const now = new Date().toISOString();
    const inquiry: CustomInquiry = {
      id: `inq-${Date.now()}`,
      trackingCode,
      customerName,
      customerPhone,
      garmentType: (sanitizeText(body.garmentType, 40) as ServiceCategory) || "Blouse Stitching",
      needByDate: sanitizeText(body.needByDate, 30) || "Flexible",
      customerNotes: sanitizeText(body.customerNotes, 400),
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
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated inquiry update", ip);
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const body = (await req.json()) as {
    id?: string;
    status?: InquiryStatus;
    quotedPrice?: string;
    estimatedDays?: number;
    ownerReply?: string;
  };

  const id = sanitizeText(body.id, 60);
  if (!id || !body.status || !VALID_STATUSES.has(body.status)) {
    return NextResponse.json({ error: "Valid inquiry ID and status are required." }, { status: 400 });
  }

  const db = readDatabase();
  const idx = db.inquiries.findIndex((i) => i.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }

  db.inquiries[idx] = {
    ...db.inquiries[idx],
    status: body.status,
    quotedPrice:
      body.quotedPrice !== undefined
        ? sanitizeText(body.quotedPrice, 80)
        : db.inquiries[idx].quotedPrice,
    estimatedDays:
      body.estimatedDays !== undefined
        ? Math.min(60, Math.max(1, Number(body.estimatedDays) || 3))
        : db.inquiries[idx].estimatedDays,
    ownerReply:
      body.ownerReply !== undefined
        ? sanitizeText(body.ownerReply, 400)
        : db.inquiries[idx].ownerReply,
    updatedAt: new Date().toISOString(),
  };

  writeDatabase(db);
  appendSecurityLog("ADMIN_ACTION", `Updated quote ${db.inquiries[idx].trackingCode} -> ${body.status}`, ip);

  return NextResponse.json({ inquiry: db.inquiries[idx] });
}
