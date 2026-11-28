import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, requireAdminSession, revokeSession } from "@/lib/backend/auth";
import { getClientIp, verifySameOrigin } from "@/lib/backend/security";

export async function GET(req: NextRequest) {
  const session = await requireAdminSession(req);
  if (!session.valid) {
    return NextResponse.json({ authenticated: false }, { status: 200 });
  }
  return NextResponse.json({
    authenticated: true,
    email: session.email,
    phone: session.phone,
  });
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }
  const session = await requireAdminSession(req);
  if (session.valid) {
    revokeSession(session.jti, getClientIp(req));
  }
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
  return res;
}
