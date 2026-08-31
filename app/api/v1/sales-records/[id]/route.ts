import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { salesRecordsNew } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: true, message }, { status });
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = Number(id);
    if (Number.isNaN(recordId)) return errorResponse("id must be a number");

    const body = await request.json();

    const {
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

    const cardWithoutTips = card_without_tips ?? Math.max(0, card_with_tips - (body.card_tip ?? 0));
    const grossSale = card_with_tips + cash_sale_incl_gross + ubereats + doordash + cash_and_carry;
    const cashLeft = cash_sale_incl_gross - cash_expenses;
    const totalCash = cashLeft + actual_cash;
    const balance = actual_cash - cashLeft;
    const dayOfWeek = sale_date
      ? DAY_NAMES[new Date(sale_date).getDay()] + "요일"
      : undefined;

    const updateValues: Record<string, unknown> = {
      grossSale,
      cardWithoutTips,
      paidOut: paid_out,
      cardWithTips: card_with_tips,
      cashSaleInclGross: cash_sale_incl_gross,
      ubereats,
      doordash,
      cashAndCarry: cash_and_carry,
      totalSale: grossSale,
      cashExpenses: cash_expenses,
      cashLeft,
      actualCash: actual_cash,
      totalCash,
      balance,
      totalSaleAfterCommission: grossSale,
      updatedAt: new Date(),
    };

    if (sale_date) {
      updateValues.saleDate = sale_date;
      updateValues.dayOfWeek = dayOfWeek;
    }

    await db
      .update(salesRecordsNew)
      .set(updateValues)
      .where(eq(salesRecordsNew.id, recordId));

    return NextResponse.json({ id: recordId, status: "updated" });
  } catch (error) {
    console.error("PUT /api/v1/sales-records/[id] failed", error);
    return errorResponse("Failed to update sales record", 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const recordId = Number(id);
    if (Number.isNaN(recordId)) return errorResponse("id must be a number");

    await db.delete(salesRecordsNew).where(eq(salesRecordsNew.id, recordId));

    return NextResponse.json({ id: recordId, status: "deleted" });
  } catch (error) {
    console.error("DELETE /api/v1/sales-records/[id] failed", error);
    return errorResponse("Failed to delete sales record", 500);
  }
}
