import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { eventMaster, events } from "@/lib/db/schema";
import { asc, eq, gte } from "drizzle-orm";

export async function GET() {
  try {
    const today = new Date().toISOString().split("T")[0];

    const rows = await db
      .select({
        event_master_id: events.eventMasterId,
        event_name: eventMaster.name,
        event_date: events.date,
      })
      .from(events)
      .innerJoin(eventMaster, eq(events.eventMasterId, eventMaster.id))
      .where(gte(events.date, today))
      .orderBy(asc(events.date))
      .limit(1);

    if (!rows.length) {
      return NextResponse.json(
        {
          error: true,
          message: "No upcoming holiday found",
          code: "NOT_FOUND",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error) {
    console.error("GET /api/v1/holidays/upcoming failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to load upcoming holiday",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
