import type {
  ApiHolidayHistoryResponse,
  ApiSalesRecord,
  ApiSalesRecordNew,
} from "@/lib/types/api";
import type { UiHolidayRow, UiSalesRow } from "@/lib/types/ui";

export function mapApiSalesRecordToUi(row: ApiSalesRecord): UiSalesRow {
  return {
    id: row.id,
    storeId: row.store_id,
    date: row.date,
    instorePayment: row.instore_payment,
    cardPayment: row.card_payment,
    cardTip: row.card_tip,
    cashPayment: row.cash_payment,
    uberEats: row.uber_eats,
    doorDash: row.door_dash,
    cashAndCarry: row.cash_and_carry,
    actualClosingCash: row.actual_closing_cash,
  };
}

export function mapApiSalesRecordNewToUi(row: ApiSalesRecordNew): UiSalesRow {
  return {
    id: row.id,
    storeId: row.store_id,
    date: row.sale_date,
    instorePayment: 0,
    cardPayment: row.card_with_tips,
    cardTip: row.card_with_tips - row.card_without_tips,
    cashPayment: row.cash_sale_incl_gross,
    uberEats: row.ubereats,
    doorDash: row.doordash,
    cashAndCarry: row.cash_and_carry,
    actualClosingCash: row.actual_cash,
  };
}

export function mapHolidayHistoryToRows(
  eventName: string,
  historyResponse: ApiHolidayHistoryResponse
): UiHolidayRow[] {
  const byYear = new Map(
    historyResponse.history.map((item) => [item.year, item])
  );

  const y2024 = byYear.get(2024);
  const y2023 = byYear.get(2023);
  const y2022 = byYear.get(2022);

  const sales2024 = y2024?.sales.total_sale ?? 0;
  const sales2023 = y2023?.sales.total_sale ?? 0;
  const sales2022 = y2022?.sales.total_sale ?? 0;

  const growth1 = sales2023 === 0 ? 0 : ((sales2024 - sales2023) / sales2023) * 100;
  const growth2 = sales2022 === 0 ? 0 : ((sales2023 - sales2022) / sales2022) * 100;

  return [
    {
      id: String(historyResponse.history[0]?.year ?? eventName),
      holiday: eventName,
      date2024: y2024?.date ?? "-",
      date2023: y2023?.date ?? "-",
      date2022: y2022?.date ?? "-",
      sales2024,
      sales2023,
      sales2022,
      avgGrowth: (growth1 + growth2) / 2,
    },
  ];
}
