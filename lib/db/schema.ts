import {
  date,
  doublePrecision,
  integer,
  json,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const admins = pgTable("admins", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const stores = pgTable("stores", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: text("name").notNull(),
});

export const sales = pgTable("sales", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  storeId: integer("store_id").notNull(),
  adminId: integer("admin_id").notNull(),
  date: date("date").notNull(),
  instorePayment: doublePrecision("instore_payment").notNull(),
  cardPayment: doublePrecision("card_payment").notNull(),
  cardTip: doublePrecision("card_tip").notNull(),
  cashPayment: doublePrecision("cash_payment").notNull(),
  uberEats: doublePrecision("uber_eats").notNull(),
  doorDash: doublePrecision("door_dash").notNull(),
  cashAndCarry: doublePrecision("cash_and_carry").notNull(),
  actualClosingCash: doublePrecision("actual_closing_cash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const eventMaster = pgTable("event_master", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  name: text("name").notNull(),
});

export const events = pgTable("events", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  eventMasterId: integer("event_master_id").notNull(),
  date: date("date").notNull(),
});

export const salesRecords = pgTable("sales_records", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  orderId: text("order_id").notNull(),
  orderDate: date("order_date").notNull(),
  customerName: text("customer_name").notNull(),
  productName: text("product_name").notNull(),
  category: text("category").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: doublePrecision("unit_price").notNull(),
  totalAmount: doublePrecision("total_amount").notNull(),
});

export const salesRecordsNew = pgTable("sales_records_new", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  storeId: integer("store_id").notNull().default(1),
  saleDate: date("sale_date").notNull(),
  dayOfWeek: text("day_of_week").notNull(),
  grossSale: doublePrecision("gross_sale").notNull(),
  cardWithoutTips: doublePrecision("card_without_tips").notNull(),
  paidOut: doublePrecision("paid_out").notNull(),
  cardWithTips: doublePrecision("card_with_tips").notNull(),
  cashSaleInclGross: doublePrecision("cash_sale_incl_gross").notNull(),
  ubereats: doublePrecision("ubereats").notNull(),
  doordash: doublePrecision("doordash").notNull(),
  cashAndCarry: doublePrecision("cash_and_carry").notNull(),
  totalSale: doublePrecision("total_sale").notNull(),
  cashExpenses: doublePrecision("cash_expenses").notNull(),
  cashLeft: doublePrecision("cash_left").notNull(),
  actualCash: doublePrecision("actual_cash").notNull(),
  totalCash: doublePrecision("total_cash").notNull(),
  balance: doublePrecision("balance").notNull(),
  ubereatsCommissionRate: doublePrecision("ubereats_commission_rate").notNull(),
  ubereatsCommission: doublePrecision("ubereats_commission").notNull(),
  doordashCommissionRate: doublePrecision("doordash_commission_rate").notNull(),
  doordashCommission: doublePrecision("doordash_commission").notNull(),
  totalCommissions: doublePrecision("total_commissions").notNull(),
  totalSaleAfterCommission: doublePrecision("total_sale_after_commission").notNull(),
  weeklyTotalSales: doublePrecision("weekly_total_sales").notNull(),
  weeklyCashTotal: doublePrecision("weekly_cash_total").notNull(),
  weeklySalesAfterCommission: doublePrecision("weekly_sales_after_commission").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const auditLogs = pgTable("audit_logs", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  salesId: integer("sales_id").notNull(),
  adminId: integer("admin_id").notNull(),
  oldValues: json("old_values").notNull(),
  newValues: json("new_values").notNull(),
  reason: text("reason").notNull(),
  changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
});
