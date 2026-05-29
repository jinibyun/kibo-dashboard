import { NextRequest, NextResponse } from "next/server";
import { mockSales } from "@/app/api/v1/_mock-db";
import type { ApiCreateSalesRequest, ApiErrorResponse } from "@/lib/types/api";

function errorResponse(message: string, code: string, status = 400) {
  const payload: ApiErrorResponse = {
    error: true,
    message,
    code,
  };
  return NextResponse.json(payload, { status });
}

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const storeId = search.get("store_id");
  const start = search.get("start");
  const end = search.get("end");

  let result = [...mockSales];

  if (storeId) {
    const parsedStoreId = Number(storeId);
    if (Number.isNaN(parsedStoreId)) {
      return errorResponse("store_id must be a number", "INVALID_PARAM");
    }
    result = result.filter((row) => row.store_id === parsedStoreId);
  }

  if (start) {
    result = result.filter((row) => row.date >= start);
  }

  if (end) {
    result = result.filter((row) => row.date <= end);
  }

  return NextResponse.json(result.sort((a, b) => b.date.localeCompare(a.date)));
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as ApiCreateSalesRequest;

  if (!body.store_id || !body.date) {
    return errorResponse("store_id and date are required", "INVALID_PARAM");
  }

  const nextId =
    mockSales.reduce((max, row) => (row.id > max ? row.id : max), 0) + 1;

  mockSales.unshift({
    id: nextId,
    store_id: body.store_id,
    admin_id: 1,
    date: body.date,
    instore_payment: body.instore_payment,
    card_payment: body.card_payment,
    card_tip: body.card_tip,
    cash_payment: body.cash_payment,
    uber_eats: body.uber_eats,
    door_dash: body.door_dash,
    cash_and_carry: body.cash_and_carry,
    actual_closing_cash: body.actual_closing_cash,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  return NextResponse.json({ id: nextId, status: "created" as const }, { status: 201 });
}
