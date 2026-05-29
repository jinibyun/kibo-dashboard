import { apiGet } from "@/lib/api/client";
import type { ApiCashFlowSummary } from "@/lib/types/api";

export function fetchCashFlowSummary(storeId?: number) {
  const search = new URLSearchParams();
  if (storeId) {
    search.set("store_id", String(storeId));
  }

  const query = search.toString();
  return apiGet<ApiCashFlowSummary>(
    `/api/v1/cash-flow/summary${query ? `?${query}` : ""}`
  );
}
