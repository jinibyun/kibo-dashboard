import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { salesRecordsNew } from "@/lib/db/schema";
import { and, desc, eq, gt, or } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const storeId = request.nextUrl.searchParams.get("store_id");
    const storeIdNum = storeId ? Number(storeId) : null;

    if (storeId && Number.isNaN(storeIdNum)) {
      return NextResponse.json(
        {
          error: true,
          message: "store_id must be a number",
          code: "INVALID_PARAM",
        },
        { status: 400 }
      );
    }

    const rows = await db
      .select({
        date: salesRecordsNew.saleDate,
        expected: salesRecordsNew.cashSaleInclGross,
        actual: salesRecordsNew.actualCash,
      })
      .from(salesRecordsNew)
      .where(
        and(
          storeIdNum ? eq(salesRecordsNew.storeId, storeIdNum) : undefined,
          or(gt(salesRecordsNew.cashSaleInclGross, 0), gt(salesRecordsNew.actualCash, 0))
        )
      )
      .orderBy(desc(salesRecordsNew.saleDate))
      .limit(28);

    const filtered = rows.slice(0, 14);
    const previous = rows.slice(14, 28);

    const expectedCash = filtered.reduce((sum, row) => sum + row.expected, 0);
    const actualCash = filtered.reduce((sum, row) => sum + row.actual, 0);
    const difference = actualCash - expectedCash;

    const prevExpected = previous.reduce((sum, row) => sum + row.expected, 0);
    const prevActual = previous.reduce((sum, row) => sum + row.actual, 0);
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
          expected: row.expected,
          actual: row.actual,
        }))
        .reverse(),
    });
  } catch (error) {
    console.error("GET /api/v1/cash-flow/summary failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to load cash flow summary",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
