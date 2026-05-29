export interface UiStoreOption {
  id: string;
  name: string;
  location: string;
  apiStoreId: number | null;
}

export interface UiSalesRow {
  id: number;
  storeId: number;
  date: string;
  instorePayment: number;
  cardPayment: number;
  cardTip: number;
  cashPayment: number;
  uberEats: number;
  doorDash: number;
  cashAndCarry: number;
  actualClosingCash: number;
}

export interface UiCashFlowDaily {
  date: string;
  expected: number;
  actual: number;
}

export interface UiHolidayRow {
  id: string;
  holiday: string;
  date2024: string;
  date2023: string;
  date2022: string;
  sales2024: number;
  sales2023: number;
  sales2022: number;
  avgGrowth: number;
}
