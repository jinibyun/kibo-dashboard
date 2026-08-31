"use client";

import { useEffect, useMemo, useState } from "react";
import { fetchHolidayHistory, fetchUpcomingHoliday } from "@/lib/api/holidays";
import { mapHolidayHistoryToRows } from "@/lib/types/mappers";
import type { UiHolidayRow } from "@/lib/types/ui";

function daysUntil(targetDate: string) {
  const today = new Date();
  const target = new Date(targetDate);

  const ms = target.getTime() - today.getTime();
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
}

export function useHolidayComparison(refreshKey: number, storeId?: number | null) {
  const [rows, setRows] = useState<UiHolidayRow[]>([]);
  const [upcoming, setUpcoming] = useState<{
    name: string;
    date: string;
    daysUntil: number;
    predictedSales: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const nextHoliday = await fetchUpcomingHoliday();
        const history = await fetchHolidayHistory(
          nextHoliday.event_master_id,
          2,
          storeId ?? undefined
        );

        const mappedRows = mapHolidayHistoryToRows(nextHoliday.event_name, history);

        if (!cancelled) {
          setRows(mappedRows);
          setUpcoming({
            name: nextHoliday.event_name,
            date: nextHoliday.event_date,
            daysUntil: daysUntil(nextHoliday.event_date),
            predictedSales: mappedRows[0]?.sales2024 ?? 0,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "홀리데이 데이터를 불러오지 못했습니다.");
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
  }, [refreshKey, storeId]);

  const chartRows = useMemo(() => rows, [rows]);

  return { rows: chartRows, upcoming, isLoading, error };
}
