import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { stores } from "@/lib/db/schema";
import { asc } from "drizzle-orm";

export async function GET() {
  try {
    const rows = await db
      .select({
        id: stores.id,
        name: stores.name,
      })
      .from(stores)
      .orderBy(asc(stores.id));

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/v1/stores failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to load stores",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
