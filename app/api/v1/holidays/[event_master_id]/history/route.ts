import { NextRequest, NextResponse } from "next/server";
import type { ApiErrorResponse } from "@/lib/types/api";
import { db } from "@/lib/db";
import { eventMaster, events, sales } from "@/lib/db/schema";
import { desc, eq, sql } from "drizzle-orm";

function errorResponse(message: string, code: string, status = 400) {
  const payload: ApiErrorResponse = {
    error: true,
    message,
    code,
  };
  return NextResponse.json(payload, { status });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ event_master_id: string }> }
) {
  try {
    const params = await context.params;
    const eventId = Number(params.event_master_id);
    const yearsRaw = request.nextUrl.searchParams.get("years");
    const years = yearsRaw ? Number(yearsRaw) : 2;

    if (Number.isNaN(eventId)) {
      return errorResponse("event_master_id must be a number", "INVALID_PARAM");
    }

    if (Number.isNaN(years) || years <= 0) {
      return errorResponse("years must be a positive number", "INVALID_PARAM");
    }

    const master = await db
      .select({ name: eventMaster.name })
      .from(eventMaster)
      .where(eq(eventMaster.id, eventId))
      .limit(1);

    if (!master.length) {
      return errorResponse("Holiday event not found", "NOT_FOUND", 404);
    }

    const eventRows = await db
      .select({
        date: events.date,
      })
      .from(events)
      .where(eq(events.eventMasterId, eventId))
      .orderBy(desc(events.date))
      .limit(years);

    if (!eventRows.length) {
      return errorResponse("Holiday history not found", "NOT_FOUND", 404);
    }

    const history = [];
    for (const eventRow of eventRows) {
      const summed = await db
        .select({
          instore: sql<number>`COALESCE(SUM(${sales.instorePayment}), 0)`,
          card: sql<number>`COALESCE(SUM(${sales.cardPayment}), 0)`,
        })
        .from(sales)
        .where(eq(sales.date, eventRow.date));

      history.push({
        year: Number(eventRow.date.slice(0, 4)),
        date: eventRow.date,
        sales: {
          instore_payment: Number(summed[0]?.instore ?? 0),
          card_payment: Number(summed[0]?.card ?? 0),
        },
      });
    }

    return NextResponse.json({
      event: master[0].name,
      history: history.sort((a, b) => a.year - b.year),
    });
  } catch (error) {
    console.error("GET /api/v1/holidays/:event_master_id/history failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to load holiday history",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
