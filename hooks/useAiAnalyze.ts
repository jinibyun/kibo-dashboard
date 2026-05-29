"use client";

import { useState } from "react";
import { analyzeSales } from "@/lib/api/ai";

interface AnalyzePayload {
  storeId: number;
  start: string;
  end: string;
}

export function useAiAnalyze() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const runAnalyze = async (payload: AnalyzePayload) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await analyzeSales({
        store_id: payload.storeId,
        start: payload.start,
        end: payload.end,
      });
      return response.insight;
    } catch (err) {
      const message = err instanceof Error ? err.message : "AI 분석에 실패했습니다.";
      setError(message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    runAnalyze,
    isLoading,
    error,
  };
}
