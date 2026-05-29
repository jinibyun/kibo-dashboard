import { apiGet } from "@/lib/api/client";
import type { ApiStore } from "@/lib/types/api";

export function fetchStores() {
  return apiGet<ApiStore[]>("/api/v1/stores");
}
