# 02_api_routes.md
# Kibo Dashboard — API Routes (100% Based on Provided Requirements)

본 문서는 **제공된 요구사항만을 기반으로** Kibo Dashboard 시스템의 API 스펙을 상세히 정의한 것이다.  
API 구조는 완전 RESTful 방식이며, 모든 엔드포인트는 `/api/v1` prefix를 사용한다.

---

# 1. 인증 / 관리자 초대 API (Admins)

## 1.1 POST /auth/invite
신규 관리자를 초대하기 위한 초대 이메일 발송

### Request Body
```json
{
  "email": "newadmin@example.com",
  "name": "John Doe"
}
```

### Response
```json
{
  "status": "sent",
  "invite_url": "https://kibo.app/set-password?token=..."
}
```

---

## 1.2 POST /auth/set-password
초대받은 관리자가 최초 비밀번호 설정

### Request Body
```json
{
  "token": "invite-token",
  "password": "SecurePassword123!"
}
```

### Response
```json
{
  "status": "completed",
  "admin_id": 3
}
```

---

## 1.3 POST /auth/login
관리자 로그인

### Request Body
```json
{
  "email": "admin@example.com",
  "password": "secret"
}
```

### Response
```json
{
  "access_token": "jwt-token",
  "admin": {
    "id": 1,
    "name": "Admin",
    "email": "admin@example.com"
  }
}
```

---

# 2. Stores API (지점 관리)

## 2.1 GET /stores
모든 지점 조회

### Response
```json
[
  {
    "id": 1,
    "name": "Kibo Sushi - Finch"
  },
  {
    "id": 2,
    "name": "Kibo Sushi - North York"
  }
]
```

---

# 3. Sales API (매출 입력, 조회, 수정 + 감사 로그)

## 3.1 POST /sales
매출 데이터 입력

### Request Body
```json
{
  "store_id": 1,
  "date": "2024-05-21",
  "instore_payment": 1200,
  "card_payment": 5300,
  "card_tip": 400,
  "cash_payment": 900,
  "uber_eats": 300,
  "door_dash": 450,
  "cash_and_carry": 760,
  "actual_closing_cash": 1650
}
```

### Response
```json
{
  "id": 5001,
  "status": "created"
}
```

---

## 3.2 GET /sales?store_id=1&start=2024-01-01&end=2024-01-31
특정 기간 매출 조회

### Response
```json
[
  {
    "id": 100,
    "date": "2024-01-01",
    "instore_payment": 1200,
    "card_payment": 4300,
    "cash_payment": 700,
    "actual_closing_cash": 1400
  }
]
```

---

## 3.3 PATCH /sales/:id
매출 수정 → Audit Log 자동 기록

### Request Body
```json
{
  "cash_payment": 850,
  "reason": "Cash counted incorrectly"
}
```

### Response
```json
{
  "status": "updated",
  "audit_log_id": 3005
}
```

---

## 3.4 GET /sales/:id/audit-logs
해당 매출의 변경 이력 조회

### Response
```json
[
  {
    "id": 1,
    "old_values": { "cash_payment": 900 },
    "new_values": { "cash_payment": 850 },
    "reason": "Cash counted incorrectly",
    "changed_at": "2024-05-21T15:30:00Z",
    "admin": "John Doe"
  }
]
```

---

# 4. Holiday API (이벤트/홀리데이 매핑)

## 4.1 GET /holidays/upcoming
다가오는 이벤트 1개 조회

### Response Example
```json
{
  "event_master_id": 2,
  "event_name": "Victoria Day",
  "event_date": "2025-05-19"
}
```

---

## 4.2 GET /holidays/:event_master_id/history?years=2
과거 동일 홀리데이 매출 비교 (핵심 기능)

### Response
```json
{
  "event": "Victoria Day",
  "history": [
    {
      "year": 2023,
      "date": "2023-05-22",
      "sales": { "instore_payment": 1400, "card_payment": 6200 }
    },
    {
      "year": 2024,
      "date": "2024-05-20",
      "sales": { "instore_payment": 1500, "card_payment": 6410 }
    }
  ]
}
```

---

# 5. Cash Flow API (직전 14일 현금 분석)

## 5.1 GET /cash-flow/summary?store_id=1
직전 14일 캐시 유입 분석

### Response
```json
{
  "expected_cash": 4200,
  "actual_cash": 3980,
  "difference": -220,
  "difference_rate": -5.2
}
```

---

# 6. Bulk Upload API (초기 마이그레이션)

## 6.1 POST /sales/bulk-upload
엑셀/CSV 기반 초기 데이터 업로드

### Request
Multipart Form
```
file: sales.xlsx
```

### Response
```json
{
  "uploaded": 3500,
  "status": "completed"
}
```

---

# 7. AI Analysis API

## 7.1 POST /ai/analyze
특정 기간의 매출을 AI로 분석

### Request Body
```json
{
  "store_id": 1,
  "start": "2024-03-01",
  "end": "2024-03-31"
}
```

### Response Example
```json
{
  "insight": "3월 매출은 전월 대비 12% 증가했습니다. Uber Eats 매출 증가와 Victoria Day 전 수요 상승이 주요 원인입니다."
}
```

---

# 8. Error Response Format (공통)

```json
{
  "error": true,
  "message": "Invalid request parameter",
  "code": "INVALID_PARAM"
}
```

---

# End of 02_api_routes.md
