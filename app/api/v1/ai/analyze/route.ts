import { NextRequest, NextResponse } from "next/server";
import type {
  ApiAnalyzeRequest,
  ApiErrorResponse,
} from "@/lib/types/api";
import { db } from "@/lib/db";
import { sales } from "@/lib/db/schema";
import { and, eq, gte, lte, sql } from "drizzle-orm";

function errorResponse(message: string, code: string, status = 400) {
  const payload: ApiErrorResponse = {
    error: true,
    message,
    code,
  };
  return NextResponse.json(payload, { status });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ApiAnalyzeRequest;

    if (!body.start || !body.end || !body.store_id) {
      return errorResponse("store_id, start and end are required", "INVALID_PARAM");
    }

    const startDate = new Date(body.start);
    const endDate = new Date(body.end);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      return errorResponse("Invalid date format", "INVALID_PARAM");
    }

    const diffDays = Math.max(
      1,
      Math.floor((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
    );

    const prevEnd = new Date(startDate);
    prevEnd.setDate(prevEnd.getDate() - 1);

    const prevStart = new Date(prevEnd);
    prevStart.setDate(prevStart.getDate() - (diffDays - 1));

    const toYmd = (date: Date) => date.toISOString().split("T")[0];

    const [current] = await db
      .select({
        total: sql<number>`COALESCE(SUM(${sales.instorePayment} + ${sales.cardPayment} + ${sales.cashPayment} + ${sales.uberEats} + ${sales.doorDash} + ${sales.cashAndCarry}), 0)`,
        delivery: sql<number>`COALESCE(SUM(${sales.uberEats} + ${sales.doorDash}), 0)`,
      })
      .from(sales)
      .where(
        and(
          eq(sales.storeId, body.store_id),
          gte(sales.date, body.start),
          lte(sales.date, body.end)
        )
      );

    const [previous] = await db
      .select({
        total: sql<number>`COALESCE(SUM(${sales.instorePayment} + ${sales.cardPayment} + ${sales.cashPayment} + ${sales.uberEats} + ${sales.doorDash} + ${sales.cashAndCarry}), 0)`,
      })
      .from(sales)
      .where(
        and(
          eq(sales.storeId, body.store_id),
          gte(sales.date, toYmd(prevStart)),
          lte(sales.date, toYmd(prevEnd))
        )
      );

    const currentTotal = Number(current?.total ?? 0);
    const previousTotal = Number(previous?.total ?? 0);
    const deliveryTotal = Number(current?.delivery ?? 0);

    const changeRate =
      previousTotal === 0 ? 0 : ((currentTotal - previousTotal) / previousTotal) * 100;

    const deliveryShare =
      currentTotal === 0 ? 0 : (deliveryTotal / currentTotal) * 100;

    return NextResponse.json({
      insight:
        `${body.start}부터 ${body.end}까지 매출은 ${new Intl.NumberFormat("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(currentTotal)} CAD이며 ` +
        `직전 동일 기간 대비 ${changeRate >= 0 ? "" : ""}${changeRate.toFixed(1)}% ` +
        `${changeRate >= 0 ? "증가" : "감소"}했습니다. ` +
        `배달앱(Uber Eats + Door Dash) 비중은 ${deliveryShare.toFixed(1)}%입니다.`,
    });
  } catch (error) {
    console.error("POST /api/v1/ai/analyze failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to analyze sales",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
