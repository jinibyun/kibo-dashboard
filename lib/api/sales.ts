import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/api/client";
import type {
  ApiCreateSalesRequest,
  ApiCreateSalesResponse,
  ApiSalesRecord,
  ApiSalesRecordNew,
  ApiCreateSalesRecordNewRequest,
  ApiUpdateSalesRecordNewRequest,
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

export function fetchSalesRecordsNew(params: FetchSalesParams) {
  const search = new URLSearchParams();
  if (params.storeId) search.set("store_id", String(params.storeId));
  if (params.start) search.set("start", params.start);
  if (params.end) search.set("end", params.end);
  const query = search.toString();
  return apiGet<ApiSalesRecordNew[]>(`/api/v1/sales-records${query ? `?${query}` : ""}`);
}

export function createSalesRecordNew(payload: ApiCreateSalesRecordNewRequest) {
  return apiPost<{ id: number; status: string }, ApiCreateSalesRecordNewRequest>(
    "/api/v1/sales-records",
    payload
  );
}

export function updateSalesRecordNew(id: number, payload: ApiUpdateSalesRecordNewRequest) {
  return apiPut<{ id: number; status: string }, ApiUpdateSalesRecordNewRequest>(
    `/api/v1/sales-records/${id}`,
    payload
  );
}

export function deleteSalesRecordNew(id: number) {
  return apiDelete<{ id: number; status: string }>(`/api/v1/sales-records/${id}`);
}
