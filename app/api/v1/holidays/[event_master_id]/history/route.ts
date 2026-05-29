import { NextRequest, NextResponse } from "next/server";
import { mockHolidayHistoryByEventId } from "@/app/api/v1/_mock-db";
import type { ApiErrorResponse } from "@/lib/types/api";

function errorResponse(message: string, code: string, status = 400) {
  const payload: ApiErrorResponse = {
    error: true,
    message,
    code,
  };
  return NextResponse.json(payload, { status });
}

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ event_master_id: string }> }
) {
  const params = await context.params;
  const eventId = Number(params.event_master_id);

  if (Number.isNaN(eventId)) {
    return errorResponse("event_master_id must be a number", "INVALID_PARAM");
  }

  const history = mockHolidayHistoryByEventId[eventId];
  if (!history) {
    return errorResponse("Holiday history not found", "NOT_FOUND", 404);
  }

  return NextResponse.json(history);
}
