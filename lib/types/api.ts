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
    total_sale: number;
  };
}

export interface ApiHolidayHistoryResponse {
  event: string;
  history: ApiHolidayHistoryItem[];
}

export interface ApiSalesRecordNew {
  id: number;
  store_id: number;
  sale_date: string;
  day_of_week: string;
  gross_sale: number;
  card_without_tips: number;
  paid_out: number;
  card_with_tips: number;
  cash_sale_incl_gross: number;
  ubereats: number;
  doordash: number;
  cash_and_carry: number;
  total_sale: number;
  cash_expenses: number;
  cash_left: number;
  actual_cash: number;
  total_cash: number;
  balance: number;
  ubereats_commission_rate: number;
  ubereats_commission: number;
  doordash_commission_rate: number;
  doordash_commission: number;
  total_commissions: number;
  total_sale_after_commission: number;
  weekly_total_sales: number;
  weekly_cash_total: number;
  weekly_sales_after_commission: number;
  updated_at: string;
}

export interface ApiCreateSalesRecordNewRequest {
  store_id?: number;
  sale_date: string;
  card_with_tips: number;
  card_tip?: number;
  cash_sale_incl_gross: number;
  ubereats: number;
  doordash: number;
  cash_and_carry: number;
  actual_cash: number;
  paid_out?: number;
  cash_expenses?: number;
}

export interface ApiUpdateSalesRecordNewRequest extends Partial<ApiCreateSalesRecordNewRequest> {}

export interface ApiAnalyzeRequest {
  store_id: number;
  start: string;
  end: string;
}

export interface ApiAnalyzeResponse {
  insight: string;
}
