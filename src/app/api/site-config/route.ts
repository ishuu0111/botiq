import { NextRequest, NextResponse } from "next/server";
import { appendSecurityLog, requireAdminSession } from "@/lib/backend/auth";
import { readDatabase, writeDatabase } from "@/lib/backend/db";
import { getClientIp, normalizePhone, sanitizeText, verifySameOrigin } from "@/lib/backend/security";
import type { SiteConfig } from "@/lib/backend/types";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json(
    { siteConfig: db.siteConfig },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated site-config update", ip);
    return NextResponse.json({ error: "Admin login required." }, { status: 401 });
  }

  const body = (await req.json()) as Partial<SiteConfig>;
  const db = readDatabase();
  const prev = db.siteConfig;

  db.siteConfig = {
    heroBadge: sanitizeText(body.heroBadge, 90) || prev.heroBadge,
    heroTitlePrefix: sanitizeText(body.heroTitlePrefix, 40) || prev.heroTitlePrefix,
    heroTitleHighlight: sanitizeText(body.heroTitleHighlight, 40) || prev.heroTitleHighlight,
    heroTitleSuffix: sanitizeText(body.heroTitleSuffix, 90) || prev.heroTitleSuffix,
    heroSubtitle: sanitizeText(body.heroSubtitle, 240) || prev.heroSubtitle,
    announcementBanner: sanitizeText(body.announcementBanner, 160),
    shopTiming: sanitizeText(body.shopTiming, 80) || prev.shopTiming,
    whatsappNumber: normalizePhone(body.whatsappNumber) || prev.whatsappNumber,
    updatedAt: new Date().toISOString(),
  };

  writeDatabase(db);
  appendSecurityLog("ADMIN_ACTION", `Updated customer website content (${session.email})`, ip);

  return NextResponse.json({ siteConfig: db.siteConfig });
}
