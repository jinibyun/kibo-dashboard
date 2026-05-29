export interface SalesTotals {
  instore: number;
  card: number;
  cash: number;
  uberEats: number;
  doorDash: number;
  cashAndCarry: number;
  total: number;
}

export interface SalesAggregate {
  current: SalesTotals;
  previous: SalesTotals;
}

export interface SalesTrendPoint {
  label: string;
  value: number;
}
