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

export const auditLogs = pgTable("audit_logs", {
  id: integer("id").primaryKey().generatedByDefaultAsIdentity(),
  salesId: integer("sales_id").notNull(),
  adminId: integer("admin_id").notNull(),
  oldValues: json("old_values").notNull(),
  newValues: json("new_values").notNull(),
  reason: text("reason").notNull(),
  changedAt: timestamp("changed_at", { withTimezone: true }).notNull().defaultNow(),
});
