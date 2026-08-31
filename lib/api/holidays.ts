import { apiGet } from "@/lib/api/client";
import type {
  ApiHolidayHistoryResponse,
  ApiUpcomingHoliday,
} from "@/lib/types/api";

export function fetchUpcomingHoliday() {
  return apiGet<ApiUpcomingHoliday>("/api/v1/holidays/upcoming");
}

export function fetchHolidayHistory(
  eventMasterId: number,
  years = 2,
  storeId?: number
) {
  const params = new URLSearchParams({ years: String(years) });
  if (storeId) params.set("store_id", String(storeId));
  return apiGet<ApiHolidayHistoryResponse>(
    `/api/v1/holidays/${eventMasterId}/history?${params.toString()}`
  );
}
