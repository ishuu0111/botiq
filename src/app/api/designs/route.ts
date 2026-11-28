import { NextRequest, NextResponse } from "next/server";
import { appendSecurityLog, requireAdminSession } from "@/lib/backend/auth";
import { appCache } from "@/lib/backend/cache";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import {
  getClientIp,
  sanitizeHexColor,
  sanitizeSafeImageUrl,
  sanitizeText,
  verifySameOrigin,
} from "@/lib/backend/security";
import type { DesignItem, ServiceCategory, WorkPlacement } from "@/lib/backend/types";

const VALID_MOTIFS = new Set(["peacock", "floral", "temple", "geometric", "classic"]);

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = sanitizeText(searchParams.get("q") ?? "", 60).toLowerCase();
  const category = sanitizeText(searchParams.get("category") ?? "All", 40);
  const maxPriceRaw = searchParams.get("maxPrice");
  const maxPrice = maxPriceRaw ? Number(maxPriceRaw) : null;
  const trending = searchParams.get("trending") === "true";

  const cacheKey = `designs:${q}:${category}:${maxPrice ?? "all"}:${trending}`;
  const cached = appCache.get<DesignItem[]>(cacheKey);
  if (cached) {
    return NextResponse.json(
      { designs: cached, cached: true },
      { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } }
    );
  }

  const db = readDatabase();
  let items = db.designs;

  if (category && category !== "All") {
    items = items.filter((d) => d.category === category);
  }
  if (trending) {
    items = items.filter((d) => d.isTrending);
  }
  if (maxPrice && !Number.isNaN(maxPrice) && maxPrice > 0) {
    items = items.filter((d) => d.priceMin <= maxPrice);
  }
  if (q) {
    items = items.filter(
      (d) =>
        d.title.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.simpleNote.toLowerCase().includes(q) ||
        d.workPlacement.toLowerCase().includes(q)
    );
  }

  appCache.set(cacheKey, items, 45);
  return NextResponse.json(
    { designs: items, cached: false },
    { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } }
  );
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated design creation", ip);
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const rate = checkRateLimit(`designs-post:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await req.json()) as Partial<DesignItem>;
    const title = sanitizeText(body.title, 100);
    const category = sanitizeText(body.category, 40) as ServiceCategory;
    const priceMin = Number(body.priceMin);
    const priceMax = Number(body.priceMax);
    const turnaroundDays = Math.min(60, Math.max(1, Number(body.turnaroundDays ?? 3)));

    if (!title || !category || Number.isNaN(priceMin) || Number.isNaN(priceMax) || priceMin <= 0 || priceMax < priceMin) {
      return NextResponse.json(
        { error: "Please enter a valid title, category, and min/max price." },
        { status: 400 }
      );
    }

    const motif = body.motifStyle && VALID_MOTIFS.has(body.motifStyle) ? body.motifStyle : "floral";
    const imageUrl = body.imageUrl ? sanitizeSafeImageUrl(body.imageUrl) : "";

    const db = readDatabase();
    const newDesign: DesignItem = {
      id: `des-${Date.now()}`,
      code: sanitizeText(body.code, 20) || `SB-${Math.floor(100 + Math.random() * 900)}`,
      title,
      category,
      workPlacement: (sanitizeText(body.workPlacement, 30) as WorkPlacement) || "Back Neck",
      priceMin,
      priceMax,
      turnaroundDays,
      fabricRecommended: sanitizeText(body.fabricRecommended, 80) || "Raw Silk / Pattu",
      simpleNote: sanitizeText(body.simpleNote, 240) || "Custom stitched neatly at Sonia Botiq, Vizianagaram.",
      accentColor: sanitizeHexColor(body.accentColor, "#D4AF37"),
      silkColor: sanitizeHexColor(body.silkColor, "#144535"),
      motifStyle: motif,
      imageUrl: imageUrl || undefined,
      isTrending: Boolean(body.isTrending),
      createdAt: new Date().toISOString(),
    };

    db.designs.unshift(newDesign);
    writeDatabase(db);
    appCache.invalidatePrefix("designs:");
    appendSecurityLog("ADMIN_ACTION", `Added design ${newDesign.code}: ${newDesign.title}`, ip);

    return NextResponse.json({ design: newDesign }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Could not add design.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated design deletion", ip);
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = sanitizeText(searchParams.get("id") ?? "", 60);
  if (!id) {
    return NextResponse.json({ error: "Design ID is required." }, { status: 400 });
  }

  const db = readDatabase();
  const prevLen = db.designs.length;
  db.designs = db.designs.filter((d) => d.id !== id);
  if (db.designs.length === prevLen) {
    return NextResponse.json({ error: "Design not found." }, { status: 404 });
  }

  writeDatabase(db);
  appCache.invalidatePrefix("designs:");
  appendSecurityLog("ADMIN_ACTION", `Deleted design ${id}`, ip);

  return NextResponse.json({ deleted: true });
}
