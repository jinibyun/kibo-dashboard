import { NextRequest, NextResponse } from "next/server";
import { mockSales } from "@/app/api/v1/_mock-db";

export async function GET(request: NextRequest) {
  const storeId = request.nextUrl.searchParams.get("store_id");
  const storeIdNum = storeId ? Number(storeId) : null;

  const filtered = mockSales
    .filter((row) => (storeIdNum ? row.store_id === storeIdNum : true))
    .slice(0, 14);

  const expectedCash = filtered.reduce((sum, row) => sum + row.cash_payment, 0);
  const actualCash = filtered.reduce((sum, row) => sum + row.actual_closing_cash, 0);
  const difference = actualCash - expectedCash;

  const previous = mockSales
    .filter((row) => (storeIdNum ? row.store_id === storeIdNum : true))
    .slice(14, 28);

  const prevExpected = previous.reduce((sum, row) => sum + row.cash_payment, 0);
  const prevActual = previous.reduce((sum, row) => sum + row.actual_closing_cash, 0);
  const previousPeriodDifference = prevActual - prevExpected;

  const differenceRate = expectedCash === 0 ? 0 : (difference / expectedCash) * 100;

  return NextResponse.json({
    expected_cash: expectedCash,
    actual_cash: actualCash,
    difference,
    difference_rate: Number(differenceRate.toFixed(1)),
    previous_period_difference: previousPeriodDifference,
    daily_breakdown: filtered
      .map((row) => ({
        date: row.date,
        expected: row.cash_payment,
        actual: row.actual_closing_cash,
      }))
      .reverse(),
  });
}
