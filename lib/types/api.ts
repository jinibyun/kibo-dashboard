export interface ApiErrorResponse {
  error: true;
  message: string;
  code: string;
}

export interface ApiStore {
  id: number;
  name: string;
}

export interface ApiSalesRecord {
  id: number;
  store_id: number;
  admin_id?: number;
  date: string;
  instore_payment: number;
  card_payment: number;
  card_tip: number;
  cash_payment: number;
  uber_eats: number;
  door_dash: number;
  cash_and_carry: number;
  actual_closing_cash: number;
  created_at?: string;
  updated_at?: string;
}

export interface ApiCreateSalesRequest {
  store_id: number;
  date: string;
  instore_payment: number;
  card_payment: number;
  card_tip: number;
  cash_payment: number;
  uber_eats: number;
  door_dash: number;
  cash_and_carry: number;
  actual_closing_cash: number;
}

export interface ApiCreateSalesResponse {
  id: number;
  status: "created";
}

export interface ApiCashFlowSummary {
  expected_cash: number;
  actual_cash: number;
  difference: number;
  difference_rate: number;
  previous_period_difference?: number;
  daily_breakdown?: Array<{
    date: string;
    expected: number;
    actual: number;
  }>;
}

export interface ApiUpcomingHoliday {
  event_master_id: number;
  event_name: string;
  event_date: string;
}

export interface ApiHolidayHistoryItem {
  year: number;
  date: string;
  sales: {
    instore_payment: number;
    card_payment: number;
  };
}

export interface ApiHolidayHistoryResponse {
  event: string;
  history: ApiHolidayHistoryItem[];
}

export interface ApiAnalyzeRequest {
  store_id: number;
  start: string;
  end: string;
}

export interface ApiAnalyzeResponse {
  insight: string;
}
