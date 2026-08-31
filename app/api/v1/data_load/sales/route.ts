import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import Papa from "papaparse";
import { db } from "@/lib/db";
import { salesRecordsNew } from "@/lib/db/schema";

// ─── Helpers ──────────────────────────────────────────────────────────────────

const DAYS_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

function toNum(v: unknown): number {
  const n = parseFloat(String(v ?? "0").replace(/,/g, ""));
  return isNaN(n) ? 0 : n;
}

function getDayOfWeek(dateStr: string): string {
  return DAYS_EN[new Date(dateStr + "T00:00:00").getDay()] ?? "Monday";
}

// Columns that MUST be present in the CSV header
const REQUIRED_COLS = [
  "sale_date",
  "gross_sale",
  "card_without_tips",
  "paid_out",
  "card_with_tips",
  "cash_sale_incl_gross",
  "ubereats",
  "doordash",
  "cash_and_carry",
  "total_sale",
  "cash_expenses",
  "cash_left",
  "actual_cash",
  "total_cash",
  "balance",
  "ubereats_commission_rate",
  "ubereats_commission",
  "doordash_commission_rate",
  "doordash_commission",
  "total_commissions",
  "total_sale_after_commission",
  "weekly_total_sales",
  "weekly_cash_total",
  "weekly_sales_after_commission",
];

// ─── POST ─────────────────────────────────────────────────────────────────────

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "파일이 없습니다." }, { status: 400 });
    }

    if (!file.name.endsWith(".csv")) {
      return NextResponse.json({ error: "CSV 파일만 업로드할 수 있습니다." }, { status: 400 });
    }

    // 1. CSV 파싱
    const text = await file.text();
    const parsed = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
    });

    const records = parsed.data;

    if (!records.length) {
      return NextResponse.json({ error: "CSV 파일에 데이터가 없습니다." }, { status: 400 });
    }

    // 2. 필수 컬럼 검증
    const headers = Object.keys(records[0]);
    const missing = REQUIRED_COLS.filter((col) => !headers.includes(col));
    if (missing.length > 0) {
      return NextResponse.json(
        { error: `필수 컬럼 누락: ${missing.join(", ")}` },
        { status: 400 }
      );
    }

    // 3. Vercel Blob에 원본 CSV 백업
    const blob = await put(`sales/${Date.now()}-${file.name}`, file, {
      access: "private",
    });

    // 4. salesRecordsNew 스키마에 맞게 매핑 후 bulk insert
    const valuesToInsert = records.map((row) => ({
      storeId: row.store_id ? parseInt(row.store_id, 10) || 1 : 1,
      saleDate: row.sale_date,
      dayOfWeek: row.day_of_week || getDayOfWeek(row.sale_date),
      grossSale: toNum(row.gross_sale),
      cardWithoutTips: toNum(row.card_without_tips),
      paidOut: toNum(row.paid_out),
      cardWithTips: toNum(row.card_with_tips),
      cashSaleInclGross: toNum(row.cash_sale_incl_gross),
      ubereats: toNum(row.ubereats),
      doordash: toNum(row.doordash),
      cashAndCarry: toNum(row.cash_and_carry),
      totalSale: toNum(row.total_sale),
      cashExpenses: toNum(row.cash_expenses),
      cashLeft: toNum(row.cash_left),
      actualCash: toNum(row.actual_cash),
      totalCash: toNum(row.total_cash),
      balance: toNum(row.balance),
      ubereatsCommissionRate: toNum(row.ubereats_commission_rate),
      ubereatsCommission: toNum(row.ubereats_commission),
      doordashCommissionRate: toNum(row.doordash_commission_rate),
      doordashCommission: toNum(row.doordash_commission),
      totalCommissions: toNum(row.total_commissions),
      totalSaleAfterCommission: toNum(row.total_sale_after_commission),
      weeklyTotalSales: toNum(row.weekly_total_sales),
      weeklyCashTotal: toNum(row.weekly_cash_total),
      weeklySalesAfterCommission: toNum(row.weekly_sales_after_commission),
    }));

    await db.insert(salesRecordsNew).values(valuesToInsert);

    return NextResponse.json({
      success: true,
      message: `${records.length}건이 sales_records_new 테이블에 저장되었습니다.`,
      count: records.length,
      blobUrl: blob.url,
    });
  } catch (error) {
    console.error("POST /api/v1/data_load/sales failed", error);
    return NextResponse.json(
      { error: "서버 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
