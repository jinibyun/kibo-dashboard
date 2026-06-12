# 02_api_routes.md
# Kibo Dashboard — API Routes (Reverse-Synced from Current Source)

본 문서는 현재 실제 코드(app/api/v1/*/route.ts)를 기준으로 동기화된 API 스펙이다.
모든 엔드포인트 prefix는 /api/v1 이다.

---

# 1. Implemented Endpoint 목록

현재 코드에 실제로 존재하는 라우트는 아래 6개다.

1) GET /stores
2) GET /sales
3) POST /sales
4) GET /cash-flow/summary
5) GET /holidays/upcoming
6) GET /holidays/:event_master_id/history
7) POST /ai/analyze

인증/초대 관련(auth/*), sales PATCH, audit-log 조회, bulk-upload는 현재 코드에 구현되어 있지 않다.

---

# 2. Stores API

## 2.1 GET /stores
설명: stores 테이블 전체 조회 (id 오름차순)

### Request
- Query: 없음
- Body: 없음

### Success Response (200)
```json
[
  {
    "id": 1,
    "name": "Kibo Sushi - Finch"
  }
]
```

### Error Response
- 500 INTERNAL_ERROR
```json
{
  "error": true,
  "message": "Failed to load stores",
  "code": "INTERNAL_ERROR"
}
```

---

# 3. Sales API

## 3.1 GET /sales
설명: sales 테이블 조회

### Query
- store_id (optional, number)
- start (optional, YYYY-MM-DD)
- end (optional, YYYY-MM-DD)

### Success Response (200)
```json
[
  {
    "id": 100,
    "store_id": 1,
    "admin_id": 1,
    "date": "2026-06-11",
    "instore_payment": 1200,
    "card_payment": 4300,
    "card_tip": 300,
    "cash_payment": 700,
    "uber_eats": 400,
    "door_dash": 350,
    "cash_and_carry": 200,
    "actual_closing_cash": 680,
    "created_at": "2026-06-11T00:00:00.000Z",
    "updated_at": "2026-06-11T00:00:00.000Z"
  }
]
```

### Error Response
- 400 INVALID_PARAM (store_id 숫자 아님)
```json
{
  "error": true,
  "message": "store_id must be a number",
  "code": "INVALID_PARAM"
}
```
- 500 INTERNAL_ERROR

## 3.2 POST /sales
설명: sales 레코드 생성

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

### Success Response (201)
```json
{
  "id": 5001,
  "status": "created"
}
```

### Validation / Business Rules
- store_id, date 필수
- store_id가 stores 테이블에 존재해야 함
- admins 테이블이 비어 있으면 System Admin을 자동 생성 후 admin_id로 사용

### Error Response
- 400 INVALID_PARAM (필수값 누락)
- 400 INVALID_PARAM (store_id 존재하지 않음)
- 500 INTERNAL_ERROR

---

# 4. Holiday API

## 4.1 GET /holidays/upcoming
설명: 오늘 이후 가장 빠른 이벤트 1건

### Success Response (200)
```json
{
  "event_master_id": 2,
  "event_name": "Victoria Day",
  "event_date": "2027-05-24"
}
```

### Error Response
- 404 NOT_FOUND (다가오는 이벤트 없음)
- 500 INTERNAL_ERROR

## 4.2 GET /holidays/:event_master_id/history?years=2
설명: 특정 event master의 최근 years개 이벤트 날짜를 기준으로, 해당 날짜의 sales 합계(in-store/card) 반환

### Path Params
- event_master_id: number

### Query
- years: number (optional, default 2)

### Success Response (200)
```json
{
  "event": "Victoria Day",
  "history": [
    {
      "year": 2023,
      "date": "2023-05-22",
      "sales": {
        "instore_payment": 1400,
        "card_payment": 6200
      }
    },
    {
      "year": 2024,
      "date": "2024-05-20",
      "sales": {
        "instore_payment": 1500,
        "card_payment": 6410
      }
    }
  ]
}
```

### Error Response
- 400 INVALID_PARAM (event_master_id 숫자 아님)
- 400 INVALID_PARAM (years 유효하지 않음)
- 404 NOT_FOUND (event master 없음 또는 history 없음)
- 500 INTERNAL_ERROR

---

# 5. Cash Flow API

## 5.1 GET /cash-flow/summary?store_id=1
설명: 최신 28건 기준으로 최근 14건 vs 이전 14건 현금 요약

### Query
- store_id (optional, number)

### Success Response (200)
```json
{
  "expected_cash": 4200,
  "actual_cash": 3980,
  "difference": -220,
  "difference_rate": -5.2,
  "previous_period_difference": -120,
  "daily_breakdown": [
    {
      "date": "2026-06-01",
      "expected": 300,
      "actual": 280
    }
  ]
}
```

### Error Response
- 400 INVALID_PARAM (store_id 숫자 아님)
- 500 INTERNAL_ERROR

---

# 6. AI Analysis API

## 6.1 POST /ai/analyze
설명: 기간 매출 합계/직전 동일기간 대비 증감/배달앱 비중을 계산해 insight 문자열 생성

### Request Body
```json
{
  "store_id": 1,
  "start": "2024-03-01",
  "end": "2024-03-31"
}
```

### Success Response (200)
```json
{
  "insight": "2024-03-01부터 2024-03-31까지 매출은 12,345이며 직전 동일 기간 대비 3.1% 증가했습니다. 배달앱(Uber Eats + Door Dash) 비중은 22.4%입니다."
}
```

### Error Response
- 400 INVALID_PARAM (store_id/start/end 누락)
- 400 INVALID_PARAM (날짜 포맷 오류)
- 500 INTERNAL_ERROR

---

# 7. Error Response Format (공통)

```json
{
  "error": true,
  "message": "Invalid request parameter",
  "code": "INVALID_PARAM"
}
```

---

# End of 02_api_routes.md
