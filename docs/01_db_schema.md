# 01_db_schema

## Database Schema (Based 100% on Provided Requirements)

### 1. Admins Table
- id (PK)
- name
- email
- password_hash
- created_at (timestamp)

### 2. Stores Table
- id (PK)
- name

### 3. Sales Table
- id (PK)
- store_id (FK → Stores.id)
- admin_id (FK → Admins.id)
- date
- instore_payment
- card_payment
- card_tip
- cash_payment
- uber_eats
- door_dash
- cash_and_carry
- actual_closing_cash
- created_at
- updated_at

### 4. Event Master Table
- id (PK)
- name

### 5. Events Table
- id (PK)
- event_master_id (FK → EventMaster.id)
- date (actual holiday date)

### 6. Audit Logs Table
- id (PK)
- sales_id (FK → Sales.id)
- admin_id (FK → Admins.id)
- old_values (JSON)
- new_values (JSON)
- reason
- changed_at (timestamp)

## Prisma Schema Example

```prisma
model Admin {
  id           Int      @id @default(autoincrement())
  name         String
  email        String   @unique
  password_hash String
  created_at   DateTime @default(now())
  Sales        Sales[]
  AuditLogs    AuditLogs[]
}

model Store {
  id    Int    @id @default(autoincrement())
  name  String
  Sales Sales[]
}

model Sales {
  id                 Int      @id @default(autoincrement())
  store_id           Int
  admin_id           Int
  date               DateTime
  instore_payment    Float
  card_payment       Float
  card_tip           Float
  cash_payment       Float
  uber_eats          Float
  door_dash          Float
  cash_and_carry     Float
  actual_closing_cash Float
  created_at         DateTime @default(now())
  updated_at         DateTime @updatedAt

  Store    Store   @relation(fields: [store_id], references: [id])
  Admin    Admin   @relation(fields: [admin_id], references: [id])
  AuditLogs AuditLogs[]
}

model EventMaster {
  id     Int      @id @default(autoincrement())
  name   String
  Events Events[]
}

model Events {
  id              Int      @id @default(autoincrement())
  event_master_id Int
  date            DateTime

  EventMaster EventMaster @relation(fields: [event_master_id], references: [id])
}

model AuditLogs {
  id        Int      @id @default(autoincrement())
  sales_id  Int
  admin_id  Int
  old_values Json
  new_values Json
  reason    String
  changed_at DateTime @default(now())

  Sales Sales @relation(fields: [sales_id], references: [id])
  Admin Admin @relation(fields: [admin_id], references: [id])
}
```
