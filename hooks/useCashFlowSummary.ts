"use client";

import { useEffect, useState } from "react";
import { fetchCashFlowSummary } from "@/lib/api/cash-flow";
import type { ApiCashFlowSummary } from "@/lib/types/api";

export function useCashFlowSummary(apiStoreId: number | null, refreshKey: number) {
  const [data, setData] = useState<ApiCashFlowSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetchCashFlowSummary(apiStoreId ?? undefined);
        if (!cancelled) {
          setData(response);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "현금 흐름 정보를 불러오지 못했습니다.");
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
  }, [apiStoreId, refreshKey]);

  return { data, isLoading, error };
}
