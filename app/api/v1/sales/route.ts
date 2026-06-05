import { NextRequest, NextResponse } from "next/server";
import type { ApiCreateSalesRequest, ApiErrorResponse } from "@/lib/types/api";
import { db } from "@/lib/db";
import { admins, sales, stores } from "@/lib/db/schema";
import { and, desc, eq, gte, lte } from "drizzle-orm";

function errorResponse(message: string, code: string, status = 400) {
  const payload: ApiErrorResponse = {
    error: true,
    message,
    code,
  };
  return NextResponse.json(payload, { status });
}

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams;
    const storeId = search.get("store_id");
    const start = search.get("start");
    const end = search.get("end");

    const filters = [];

    if (storeId) {
      const parsedStoreId = Number(storeId);
      if (Number.isNaN(parsedStoreId)) {
        return errorResponse("store_id must be a number", "INVALID_PARAM");
      }
      filters.push(eq(sales.storeId, parsedStoreId));
    }

    if (start) {
      filters.push(gte(sales.date, start));
    }

    if (end) {
      filters.push(lte(sales.date, end));
    }

    const rows = await db
      .select({
        id: sales.id,
        store_id: sales.storeId,
        admin_id: sales.adminId,
        date: sales.date,
        instore_payment: sales.instorePayment,
        card_payment: sales.cardPayment,
        card_tip: sales.cardTip,
        cash_payment: sales.cashPayment,
        uber_eats: sales.uberEats,
        door_dash: sales.doorDash,
        cash_and_carry: sales.cashAndCarry,
        actual_closing_cash: sales.actualClosingCash,
        created_at: sales.createdAt,
        updated_at: sales.updatedAt,
      })
      .from(sales)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(sales.date));

    return NextResponse.json(rows);
  } catch (error) {
    console.error("GET /api/v1/sales failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to load sales",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ApiCreateSalesRequest;

    if (!body.store_id || !body.date) {
      return errorResponse("store_id and date are required", "INVALID_PARAM");
    }

    const storeExists = await db
      .select({ id: stores.id })
      .from(stores)
      .where(eq(stores.id, body.store_id))
      .limit(1);

    if (!storeExists.length) {
      return errorResponse("store_id does not exist", "INVALID_PARAM");
    }

    let adminId = 1;
    const adminRow = await db
      .select({ id: admins.id })
      .from(admins)
      .orderBy(desc(admins.id))
      .limit(1);

    if (adminRow.length) {
      adminId = adminRow[0].id;
    } else {
      const [createdAdmin] = await db
        .insert(admins)
        .values({
          name: "System Admin",
          email: `system-admin-${Date.now()}@kibo.local`,
          passwordHash: "system-generated",
        })
        .returning({ id: admins.id });
      adminId = createdAdmin.id;
    }

    const [inserted] = await db
      .insert(sales)
      .values({
        storeId: body.store_id,
        adminId,
        date: body.date,
        instorePayment: body.instore_payment,
        cardPayment: body.card_payment,
        cardTip: body.card_tip,
        cashPayment: body.cash_payment,
        uberEats: body.uber_eats,
        doorDash: body.door_dash,
        cashAndCarry: body.cash_and_carry,
        actualClosingCash: body.actual_closing_cash,
      })
      .returning({ id: sales.id });

    return NextResponse.json(
      { id: inserted.id, status: "created" as const },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/v1/sales failed", error);
    return NextResponse.json(
      {
        error: true,
        message: "Failed to create sales record",
        code: "INTERNAL_ERROR",
      },
      { status: 500 }
    );
  }
}
