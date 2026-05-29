import { apiGet, apiPost } from "@/lib/api/client";
import type {
  ApiCreateSalesRequest,
  ApiCreateSalesResponse,
  ApiSalesRecord,
} from "@/lib/types/api";

interface FetchSalesParams {
  storeId?: number;
  start?: string;
  end?: string;
}

export function fetchSales(params: FetchSalesParams) {
  const search = new URLSearchParams();

  if (params.storeId) {
    search.set("store_id", String(params.storeId));
  }
  if (params.start) {
    search.set("start", params.start);
  }
  if (params.end) {
    search.set("end", params.end);
  }

  const query = search.toString();
  return apiGet<ApiSalesRecord[]>(`/api/v1/sales${query ? `?${query}` : ""}`);
}

export function createSales(payload: ApiCreateSalesRequest) {
  return apiPost<ApiCreateSalesResponse, ApiCreateSalesRequest>(
    "/api/v1/sales",
    payload
  );
}
