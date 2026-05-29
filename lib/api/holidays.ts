import { apiGet } from "@/lib/api/client";
import type {
  ApiHolidayHistoryResponse,
  ApiUpcomingHoliday,
} from "@/lib/types/api";

export function fetchUpcomingHoliday() {
  return apiGet<ApiUpcomingHoliday>("/api/v1/holidays/upcoming");
}

export function fetchHolidayHistory(eventMasterId: number, years = 2) {
  return apiGet<ApiHolidayHistoryResponse>(
    `/api/v1/holidays/${eventMasterId}/history?years=${years}`
  );
}
