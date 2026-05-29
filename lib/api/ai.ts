import { apiPost } from "@/lib/api/client";
import type { ApiAnalyzeRequest, ApiAnalyzeResponse } from "@/lib/types/api";

export function analyzeSales(payload: ApiAnalyzeRequest) {
  return apiPost<ApiAnalyzeResponse, ApiAnalyzeRequest>(
    "/api/v1/ai/analyze",
    payload
  );
}
