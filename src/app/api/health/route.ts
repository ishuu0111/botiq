import { NextResponse } from "next/server";
import { readDatabase } from "@/lib/backend/db";

export async function GET() {
  const db = readDatabase();
  return NextResponse.json({
    status: "healthy",
    shop: "SONIA BOTIQ",
    owner: "Praveen",
    location: "Vizianagaram",
    counts: {
      designs: db.designs.length,
      inquiries: db.inquiries.length,
      bookings: db.bookings.length,
    },
  });
}
