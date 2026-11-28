import { NextRequest, NextResponse } from "next/server";
import { appCache } from "@/lib/backend/cache";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { checkRateLimit } from "@/lib/backend/rateLimit";
import type { DesignItem, ServiceCategory, WorkPlacement } from "@/lib/backend/types";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const category = searchParams.get("category") ?? "All";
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
  if (maxPrice && !Number.isNaN(maxPrice)) {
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
  const ip = req.headers.get("x-forwarded-for") ?? "local";
  const rate = checkRateLimit(`designs-post:${ip}`, 15, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: `Too many requests. Try again in ${rate.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = (await req.json()) as Partial<DesignItem>;
  if (!body.title || !body.category || !body.priceMin || !body.priceMax) {
    return NextResponse.json(
      { error: "Please fill in design title, category, and price range." },
      { status: 400 }
    );
  }

  const db = readDatabase();
  const newDesign: DesignItem = {
    id: `des-${Date.now()}`,
    code: body.code?.trim() || `SB-${Math.floor(100 + Math.random() * 900)}`,
    title: body.title.trim(),
    category: body.category as ServiceCategory,
    workPlacement: (body.workPlacement as WorkPlacement) ?? "Back Neck",
    priceMin: Number(body.priceMin),
    priceMax: Number(body.priceMax),
    turnaroundDays: Number(body.turnaroundDays ?? 3),
    fabricRecommended: body.fabricRecommended?.trim() || "Raw Silk / Pattu",
    simpleNote: body.simpleNote?.trim() || "Custom stitched neatly at Sonia Botiq, Vizianagaram.",
    accentColor: body.accentColor || "#D4AF37",
    silkColor: body.silkColor || "#144535",
    motifStyle: body.motifStyle ?? "floral",
    isTrending: Boolean(body.isTrending),
    createdAt: new Date().toISOString(),
  };

  db.designs.unshift(newDesign);
  writeDatabase(db);
  appCache.invalidatePrefix("designs:");

  return NextResponse.json({ design: newDesign }, { status: 201 });
}
