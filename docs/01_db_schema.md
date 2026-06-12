# 01_db_schema

## Database Schema (Reverse-Synced from Current Source Code)

본 문서는 현재 코드 기준 Ground Truth를 반영한다.
기준 파일:
- lib/db/schema.ts
- lib/db.ts

---

## 1. ORM / Connection

- ORM: Drizzle ORM (postgres-js 드라이버)
- 연결: process.env.DATABASE_URL
- 파일: lib/db.ts

---

## 2. Table Definitions (Drizzle 기준)

### 2.1 admins
- id: integer, PK, generatedByDefaultAsIdentity, not null
- name: text, not null
- email: text, not null
- password_hash: text, not null
- created_at: timestamp with time zone, not null, default now()

### 2.2 stores
- id: integer, PK, generatedByDefaultAsIdentity, not null
- name: text, not null

### 2.3 sales
- id: integer, PK, generatedByDefaultAsIdentity, not null
- store_id: integer, not null
- admin_id: integer, not null
- date: date, not null
- instore_payment: double precision, not null
- card_payment: double precision, not null
- card_tip: double precision, not null
- cash_payment: double precision, not null
- uber_eats: double precision, not null
- door_dash: double precision, not null
- cash_and_carry: double precision, not null
- actual_closing_cash: double precision, not null
- created_at: timestamp with time zone, not null, default now()
- updated_at: timestamp with time zone, not null, default now()

### 2.4 event_master
- id: integer, PK, generatedByDefaultAsIdentity, not null
- name: text, not null

### 2.5 events
- id: integer, PK, generatedByDefaultAsIdentity, not null
- event_master_id: integer, not null
- date: date, not null

### 2.6 audit_logs
- id: integer, PK, generatedByDefaultAsIdentity, not null
- sales_id: integer, not null
- admin_id: integer, not null
- old_values: json, not null
- new_values: json, not null
- reason: text, not null
- changed_at: timestamp with time zone, not null, default now()

---

## 3. Relations / Constraints 상태

코드상 Drizzle 스키마 파일(lib/db/schema.ts)에는 references(...) 선언이 없다.
즉, 아래 관계는 컬럼 네이밍/API 로직 기준으로 사용되며, Drizzle 코드에서 타입 관계로 강제되지는 않는다.

- sales.store_id -> stores.id (관례적 FK 필드)
- sales.admin_id -> admins.id (관례적 FK 필드)
- events.event_master_id -> event_master.id (관례적 FK 필드)
- audit_logs.sales_id -> sales.id (관례적 FK 필드)
- audit_logs.admin_id -> admins.id (관례적 FK 필드)

Unique 제약의 경우, Drizzle 코드에서는 별도 unique 선언이 없다.

---

## 4. Current Drizzle Schema Snippet

```ts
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
```
