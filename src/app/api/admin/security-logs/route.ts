import { NextRequest, NextResponse } from "next/server";
import { appendSecurityLog, requireAdminSession } from "@/lib/backend/auth";
import { readDatabase } from "@/lib/backend/db";
import { getClientIp } from "@/lib/backend/security";

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session.valid) {
    appendSecurityLog("UNAUTHORIZED_ACCESS", "Blocked unauthenticated access to security logs", getClientIp(req));
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  const db = readDatabase();
  return NextResponse.json({
    adminAccount: db.adminAccount ?? null,
    logs: db.securityLogs ?? [],
  });
}
