import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { salesRecordsNew } from "@/lib/db/schema";
import { and, desc, eq, gte, lte } from "drizzle-orm";

const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: true, message }, { status });
}

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams;
    const storeId = search.get("store_id");
    const start = search.get("start");
    const end = search.get("end");

    const filters = [];

    if (storeId) {
      const n = Number(storeId);
      if (Number.isNaN(n)) return errorResponse("store_id must be a number");
      filters.push(eq(salesRecordsNew.storeId, n));
    }
    if (start) filters.push(gte(salesRecordsNew.saleDate, start));
    if (end) filters.push(lte(salesRecordsNew.saleDate, end));

    const rows = await db
      .select({
        id: salesRecordsNew.id,
        store_id: salesRecordsNew.storeId,
        sale_date: salesRecordsNew.saleDate,
        day_of_week: salesRecordsNew.dayOfWeek,
        gross_sale: salesRecordsNew.grossSale,
        card_without_tips: salesRecordsNew.cardWithoutTips,
        paid_out: salesRecordsNew.paidOut,
        card_with_tips: salesRecordsNew.cardWithTips,
        cash_sale_incl_gross: salesRecordsNew.cashSaleInclGross,
        ubereats: salesRecordsNew.ubereats,
        doordash: salesRecordsNew.doordash,
        cash_and_carry: salesRecordsNew.cashAndCarry,
        total_sale: salesRecordsNew.totalSale,
        cash_expenses: salesRecordsNew.cashExpenses,
        cash_left: salesRecordsNew.cashLeft,
        actual_cash: salesRecordsNew.actualCash,
        total_cash: salesRecordsNew.totalCash,
        balance: salesRecordsNew.balance,
        ubereats_commission_rate: salesRecordsNew.ubereatsCommissionRate,
        ubereats_commission: salesRecordsNew.ubereatsCommission,
        doordash_commission_rate: salesRecordsNew.doordashCommissionRate,
        doordash_commission: salesRecordsNew.doordashCommission,
        total_commissions: salesRecordsNew.totalCommissions,
        total_sale_after_commission: salesRecordsNew.totalSaleAfterCommission,
        weekly_total_sales: salesRecordsNew.weeklyTotalSales,
        weekly_cash_total: salesRecordsNew.weeklyCashTotal,
        weekly_sales_after_commission: salesRecordsNew.weeklySalesAfterCommission,
        updated_at: salesRecordsNew.updatedAt,
      })
      .from(salesRecordsNew)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(salesRecordsNew.saleDate));

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/v1/sales-records failed", error);
    return errorResponse("Failed to load sales records", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      store_id = 1,
      sale_date,
      card_with_tips = 0,
      card_without_tips,
      cash_sale_incl_gross = 0,
      ubereats = 0,
      doordash = 0,
      cash_and_carry = 0,
      actual_cash = 0,
      paid_out = 0,
      cash_expenses = 0,
    } = body;

    if (!sale_date) return errorResponse("sale_date is required");

    const cardWithoutTips = card_without_tips ?? Math.max(0, card_with_tips - (body.card_tip ?? 0));
    const grossSale = card_with_tips + cash_sale_incl_gross + ubereats + doordash + cash_and_carry;
    const totalSale = grossSale;
    const cashLeft = cash_sale_incl_gross - cash_expenses;
    const totalCash = cashLeft + actual_cash;
    const balance = actual_cash - cashLeft;
    const dayOfWeek = DAY_NAMES[new Date(sale_date).getDay()] + "요일";

    const [inserted] = await db
      .insert(salesRecordsNew)
      .values({
        storeId: store_id,
        saleDate: sale_date,
        dayOfWeek,
        grossSale,
        cardWithoutTips,
        paidOut: paid_out,
        cardWithTips: card_with_tips,
        cashSaleInclGross: cash_sale_incl_gross,
        ubereats,
        doordash,
        cashAndCarry: cash_and_carry,
        totalSale,
        cashExpenses: cash_expenses,
        cashLeft,
        actualCash: actual_cash,
        totalCash,
        balance,
        ubereatsCommissionRate: 0,
        ubereatsCommission: 0,
        doordashCommissionRate: 0,
        doordashCommission: 0,
        totalCommissions: 0,
        totalSaleAfterCommission: totalSale,
        weeklyTotalSales: 0,
        weeklyCashTotal: 0,
        weeklySalesAfterCommission: 0,
      })
      .returning({ id: salesRecordsNew.id });

    return NextResponse.json({ id: inserted.id, status: "created" }, { status: 201 });
  } catch (error) {
    console.error("POST /api/v1/sales-records failed", error);
    return errorResponse("Failed to create sales record", 500);
  }
}
