"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchSalesRecordsNew } from "@/lib/api/sales";
import { mapApiSalesRecordNewToUi } from "@/lib/types/mappers";
import type { SalesAggregate, SalesTrendPoint } from "@/lib/types/domain";
import type { UiSalesRow } from "@/lib/types/ui";

interface UseSalesSummaryDataParams {
  apiStoreId: number | null;
  start: Date;
  end: Date;
  refreshKey: number;
}

const emptyTotals = {
  instore: 0,
  card: 0,
  cash: 0,
  uberEats: 0,
  doorDash: 0,
  cashAndCarry: 0,
  total: 0,
};

function toYmd(date: Date) {
  return date.toISOString().split("T")[0];
}

function toTotals(rows: UiSalesRow[]) {
  const instore = rows.reduce((sum, row) => sum + row.instorePayment, 0);
  const card = rows.reduce((sum, row) => sum + row.cardPayment, 0);
  const cash = rows.reduce((sum, row) => sum + row.cashPayment, 0);
  const uberEats = rows.reduce((sum, row) => sum + row.uberEats, 0);
  const doorDash = rows.reduce((sum, row) => sum + row.doorDash, 0);
  const cashAndCarry = rows.reduce((sum, row) => sum + row.cashAndCarry, 0);

  return {
    instore,
    card,
    cash,
    uberEats,
    doorDash,
    cashAndCarry,
    total: instore + card + cash + uberEats + doorDash + cashAndCarry,
  };
}

function buildTrend(rows: UiSalesRow[]): SalesTrendPoint[] {
  const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
  const recent = sorted.slice(-7);

  return recent.map((row) => ({
    label: row.date.slice(5),
    value:
      row.instorePayment +
      row.cardPayment +
      row.cashPayment +
      row.uberEats +
      row.doorDash +
      row.cashAndCarry,
  }));
}

export function useSalesSummaryData({
  apiStoreId,
  start,
  end,
  refreshKey,
}: UseSalesSummaryDataParams) {
  const [rows, setRows] = useState<UiSalesRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const list = await fetchSalesRecordsNew({
          storeId: apiStoreId ?? undefined,
          start: toYmd(start),
          end: toYmd(end),
        });

        if (!cancelled) {
          const mapped = list.map(mapApiSalesRecordNewToUi).filter(
            (row) =>
              row.cardPayment > 0 ||
              row.cashPayment > 0 ||
              row.uberEats > 0 ||
              row.doorDash > 0 ||
              row.cashAndCarry > 0
          );
          setRows(mapped);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "매출 정보를 불러오지 못했습니다.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void run();

    return () => {
      cancelled = true;
    };
  }, [apiStoreId, start, end, refreshKey]);

  const aggregates = useMemo<SalesAggregate>(() => {
    if (rows.length === 0) {
      return {
        current: emptyTotals,
        previous: emptyTotals,
      };
    }

    const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
    const midpoint = Math.floor(sorted.length / 2);
    const previousRows = sorted.slice(0, midpoint);
    const currentRows = sorted.slice(midpoint);

    return {
      current: toTotals(currentRows),
      previous: toTotals(previousRows.length ? previousRows : currentRows),
    };
  }, [rows]);

  const trend = useMemo(() => buildTrend(rows), [rows]);

  return {
    rows,
    aggregates,
    trend,
    isLoading,
    error,
  };
}
