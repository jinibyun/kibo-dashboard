# 🎨 Kibo Dashboard 프론트엔드 UI/UX 아키텍처 및 구현 지시서

본 문서는 Kibo Sushi 2개 지점의 통합 관리를 위한 'Kibo Dashboard'의 프론트엔드 및 UI/UX 구현을 위한 상세 지시서입니다. 프론트엔드 개발자는 아래의 레이아웃 구조, 컴포넌트 스펙, 상태 관리 및 테마 지침을 엄격하게 준수하여 구현해야 합니다.

---

## 1. 프론트엔드 기술 스택 및 디자인 시스템 (Tech Stack & Theme)

* **코어 프레임워크:** React (Next.js 권장)
* **글로벌 상태 관리:** Zustand (또는 Redux Toolkit) - 지점(Store) 선택 상태 관리에 최적화
* **UI 라이브러리 및 컴포넌트:** **ShadCN UI** (Tailwind CSS 기반)
* **데이터 테이블:** ShadCN DataTable (**TanStack Table** 기반)
* **폼(Form) 관리:** **ShadCN Form** (React Hook Form + Zod 조합으로 Light validation 적용)
* **데이터 시각화 (차트):** **Chart.js** + **`react-chartjs-2`**
* **디자인 테마 및 컬러:** * **기본 테마:** ShadCN Light/Dark 모드 완벽 지원.
    * **포인트 컬러:** Kibo Sushi 브랜드 컬러인 **Green 톤**을 Primary/Accent 컬러로 적용 (예: Tailwind 클래스 `primary`, 버튼, 차트 라인 포인트 컬러 등에 사용). 배경과 텍스트는 가독성을 위해 Black/White/Gray 계열 유지.
    * **벤치마킹:** Square (직관적인 매출 뷰), Shopify (깔끔한 데이터 시각화), Google Analytics (명확한 기간 비교 레이아웃).

---
# 03_frontend_ui.md
# Kibo Dashboard — Frontend UI/UX Spec (Reverse-Synced from Current Source)

본 문서는 현재 실제 프론트엔드 코드 기준으로 동기화된 UI 명세서다.
기준 파일: app/page.tsx, app/layout.tsx, components/**/*, hooks/**/*, contexts/workflow-context.tsx, store/useStore.ts

---

## 1. 기술 스택 (현재 코드 기준)

- Framework: Next.js App Router
- Language: TypeScript
- Styling/UI: Tailwind CSS + shadcn/ui 계열 컴포넌트
- State:
    - Zustand (store/useStore.ts)
    - React Context (contexts/workflow-context.tsx)
- Data Fetching: 커스텀 hooks + fetch wrapper(lib/api/*)
- Chart/Visualization: Recharts 기반 ChartContainer 사용

---

## 2. 페이지 구조

### 실제 페이지 라우트
- /(루트 대시보드 단일 페이지)

### 실제 레이아웃 구조
- app/layout.tsx:
    - ThemeProvider 적용
    - WorkflowProvider 적용
    - SidebarProvider 적용
    - AppSidebar + Header + 본문 콘텐츠 구조

- app/page.tsx:
    - SalesSummary
    - CashFlowAnalysis
    - HolidayComparison
    - AiWidget
    - DailySalesForm

---

## 3. 컴포넌트 트리 (현재 코드)

```
RootLayout
 ├─ ThemeProvider
 ├─ WorkflowProvider
 ├─ SidebarProvider
 └─ layout shell
        ├─ AppSidebar
        │  ├─ 매장/기간 요약 텍스트
        │  ├─ Menu items (Dashboard, Sales Entry, Holiday Comparison, AI Insights)
        │  └─ Theme toggle button
        ├─ Header
        │  ├─ SidebarTrigger
        │  ├─ StoreSelector
        │  ├─ DateRange 표시 + Prev/Next + DatePicker
        │  └─ Refresh button
        └─ children
             └─ DashboardPage (/)
                    ├─ SalesSummary
                    ├─ CashFlowAnalysis
                    ├─ HolidayComparison
                    ├─ AiWidget
                    └─ DailySalesForm
```

---

## 4. 주요 화면 상세

### 4.1 AppSidebar

기능:
- 현재 선택된 매장/기간 상태 요약 표시
- 메뉴 UI 제공 (현재는 내비게이션 링크가 아닌 정적 메뉴 표현)
- 테마 전환 버튼(light/dark)

주의:
- 메뉴 항목은 UI 요소이며 별도 페이지 라우팅 동작은 구현되어 있지 않다.

### 4.2 Header

기능:
- StoreSelector로 activeStoreId 변경
- 날짜 범위 이동(이전/다음)
- DatePicker로 날짜 선택
- Refresh 버튼으로 workflow refreshSignal 증가

표시:
- 선택된 기간 문자열(예: Jan 1, 2026 - Jan 31, 2026)

### 4.3 SalesSummary

데이터:
- hooks/useSalesSummary.ts 사용
- 선택 store/dateRange 기반으로 /api/v1/sales 호출 후 집계

카드:
- Total Sales
- Average Daily
- Transactions
- Card Ratio

상태:
- loading, error, empty 처리

### 4.4 CashFlowAnalysis

데이터:
- hooks/useCashFlowSummary.ts
- /api/v1/cash-flow/summary 호출

표시:
- Expected Cash, Actual Cash, Difference, Difference Rate, Previous Period
- daily_breakdown 기반 Area Chart

상태:
- loading, error, empty 처리

### 4.5 HolidayComparison

데이터:
- hooks/useHolidayComparison.ts
- /api/v1/holidays/upcoming
- /api/v1/holidays/:event_master_id/history?years=2

표시:
- Upcoming Holiday 카드
- 과거 이벤트 매출 비교 테이블 (Year/Date/In-store/Card/Total)
- 연도별 총매출 Bar Chart

상태:
- loading, error, no data 처리

### 4.6 AiWidget

데이터:
- hooks/useAiInsight.ts
- /api/v1/ai/analyze

동작:
- Analyze 버튼 클릭 시 요청
- insight 문자열 렌더링

상태:
- idle, loading, success, error

### 4.7 DailySalesForm

입력:
- date
- instore_payment
- card_payment
- card_tip
- cash_payment
- uber_eats
- door_dash
- cash_and_carry
- actual_closing_cash

동작:
- store는 workflow activeStoreId 사용
- submit 시 /api/v1/sales POST
- 성공 시 success 메시지, reset, refresh 트리거
- 실패 시 error 메시지 표시

---

## 5. 상태관리 설계 (현재 코드)

### 5.1 Zustand Store (store/useStore.ts)

persisted keys:
- activeStoreId
- theme (light | dark)
- sidebarCollapsed

actions:
- setActiveStore
- setTheme
- toggleSidebar

### 5.2 Workflow Context (contexts/workflow-context.tsx)

state:
- dateRange { from, to }
- refreshSignal

actions:
- setDateRange
- moveDateRange(days)
- triggerRefresh

역할:
- 데이터 재조회 트리거와 기간 변경 흐름을 공통 관리

---

## 6. API 연동 맵 (현재 구현)

- StoreSelector / useStores -> GET /api/v1/stores
- useSalesSummary -> GET /api/v1/sales?store_id=&start=&end=
- useCashFlowSummary -> GET /api/v1/cash-flow/summary?store_id=
- useHolidayComparison ->
    - GET /api/v1/holidays/upcoming
    - GET /api/v1/holidays/:event_master_id/history?years=2
- DailySalesForm -> POST /api/v1/sales
- useAiInsight / AiWidget -> POST /api/v1/ai/analyze

---

## 7. 반응형/레이아웃 특성

- 메인 컨텐츠는 카드 중심 레이아웃이며 큰 화면에서 2~4열 grid 사용
- Sidebar는 SidebarProvider를 통해 토글 가능
- Header/폼/차트 컴포넌트는 작은 화면에서 세로 스택 중심으로 동작

---

## 8. 접근성/UX 현재 상태

- shadcn/ui 기반 form field/label/button 패턴 사용
- 로딩 및 에러 상태를 카드/문구로 명시
- 주요 액션 버튼(Refresh, Analyze, Submit)에 비동기 상태 반영

---

## 9. 현재 코드 기준 비고

- 페이지 라우트는 현재 루트 대시보드 1개 중심으로 운영됨
- 사이드바 메뉴 항목은 정보성 UI이며 별도 상세 페이지는 구현되지 않음
- 문서의 확장 아이디어 항목(audit modal, bulk upload 등)은 현재 코드에 구현되어 있지 않음

---

# End of 03_frontend_ui.md