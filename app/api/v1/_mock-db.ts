import type {
  ApiHolidayHistoryResponse,
  ApiSalesRecord,
  ApiStore,
  ApiUpcomingHoliday,
} from "@/lib/types/api";

export const mockStores: ApiStore[] = [
  { id: 1, name: "Kibo Sushi - Finch" },
  { id: 2, name: "Kibo Sushi - North York" },
];

function dateToYmd(date: Date): string {
  return date.toISOString().split("T")[0];
}

function createSalesRecord(
  id: number,
  storeId: number,
  date: Date,
  amountBase: number
): ApiSalesRecord {
  const instore = Math.round(amountBase * 0.28);
  const card = Math.round(amountBase * 0.34);
  const cash = Math.round(amountBase * 0.12);
  const uberEats = Math.round(amountBase * 0.14);
  const doorDash = Math.round(amountBase * 0.08);
  const cashAndCarry = amountBase - (instore + card + cash + uberEats + doorDash);

  return {
    id,
    store_id: storeId,
    admin_id: 1,
    date: dateToYmd(date),
    instore_payment: instore,
    card_payment: card,
    card_tip: Math.round(card * 0.07),
    cash_payment: cash,
    uber_eats: uberEats,
    door_dash: doorDash,
    cash_and_carry: cashAndCarry,
    actual_closing_cash: Math.round(cash * 0.92),
    created_at: date.toISOString(),
    updated_at: date.toISOString(),
  };
}

const today = new Date();

function buildInitialSales() {
  const rows: ApiSalesRecord[] = [];
  let id = 1;

  for (let i = 0; i < 40; i += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);

    rows.push(createSalesRecord(id++, 1, date, 2000000 + (i % 7) * 90000));
    rows.push(createSalesRecord(id++, 2, date, 1700000 + (i % 7) * 80000));
  }

  return rows;
}

export const mockSales: ApiSalesRecord[] = buildInitialSales();

export const mockUpcomingHoliday: ApiUpcomingHoliday = {
  event_master_id: 2,
  event_name: "Victoria Day",
  event_date: "2026-05-19",
};

export const mockHolidayHistoryByEventId: Record<number, ApiHolidayHistoryResponse> = {
  2: {
    event: "Victoria Day",
    history: [
      {
        year: 2024,
        date: "2024-05-20",
        sales: {
          instore_payment: 1500000,
          card_payment: 6410000,
        },
      },
      {
        year: 2023,
        date: "2023-05-22",
        sales: {
          instore_payment: 1400000,
          card_payment: 6200000,
        },
      },
      {
        year: 2022,
        date: "2022-05-23",
        sales: {
          instore_payment: 1320000,
          card_payment: 5780000,
        },
      },
    ],
  },
};
