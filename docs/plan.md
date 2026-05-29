## Plan: Frontend-API-DB Stitching 4단계

문서 3종(DB/API/UI)과 현재 코드 상태를 기준으로, 하드코딩 UI를 API 기반 상태로 점진 전환한다. 우선 공통 타입 계층을 먼저 세우고, Next App Router 임시 Mock API를 API 스펙 형태로 맞춘 뒤, 컴포넌트를 Store 선택 및 기간 상태와 연동해 순차 바인딩한다. 핵심은 기존 레이아웃/UX를 깨지 않고 데이터 소스만 교체하는 것이다.

**Steps**
1. Phase 1: 타입/계약 정렬 (선행 필수)
2. 공통 타입 레이어 추가: API DTO(snake_case), UI 모델(camelCase), 도메인 계산 타입을 분리한다. *후속 모든 단계의 의존성*
3. 매핑 유틸 추가: API 응답 → UI 모델, 폼 값 → API 요청 변환 규칙을 중앙화한다. *depends on 2*
4. Store 식별자 전략 확정: 현재 store1/store2 문자열과 API의 numeric store_id를 연결하는 매핑 테이블을 정의한다. *depends on 2*
5. Phase 2: 임시 Mock API 라우트 구축 (병렬 가능)
6. /api/v1/stores, /api/v1/sales(GET/POST), /api/v1/cash-flow/summary, /api/v1/holidays/upcoming, /api/v1/holidays/[event_master_id]/history, /api/v1/ai/analyze를 App Router route handler로 구성한다. *depends on 2, parallel with 7*
7. API 공통 에러 포맷과 쿼리 파라미터 계약(store_id/start/end/years) 일관성 적용. *depends on 2, parallel with 6*
8. Phase 3: 클라이언트 데이터 계층 구성
9. API 클라이언트 함수군(도메인별 모듈) 구성: stores, sales, cash-flow, holidays, ai. *depends on 6,7*
10. 데이터 훅(useStores, useSalesSummaryData, useCashFlowSummary, useHolidayComparison, useAiAnalyzeMutation) 구성으로 컴포넌트에서 fetch 로직 분리. *depends on 9*
11. 요청 상태(loading/error/empty) 표준 렌더링 패턴 적용. *depends on 10*
12. Phase 4: UI 바인딩 순서와 로직 (리스크 낮은 순서)
13. StoreSelector 바인딩: stores API 조회 결과로 선택 목록 치환, 선택 시 전역 상태 갱신 후 연쇄 재조회 트리거. *depends on 10*
14. DailySalesForm 바인딩: POST /sales 연결, 성공 시 Sheet 닫기 + 폼 reset + 대시보드 데이터 무효화/재조회. *depends on 10*
15. SalesSummary 바인딩: 기간(start/end) + 지점(store_id) 기반으로 집계/차트/결제수단 Breakdown 데이터 치환. Gross/Net 토글은 UI 계산 유지. *depends on 13,14*
16. CashFlowAnalysis 바인딩: GET /cash-flow/summary 결과로 카드/리스트 치환, 전기 대비 증감 계산은 서버 응답 필드 우선 사용. *depends on 13*
17. HolidayComparison 바인딩: upcoming 조회 후 event_master_id로 history 조회하여 Table/Bar 차트 동기 렌더링. *depends on 13*
18. AiWidget 바인딩: POST /ai/analyze에 store_id + 기간 컨텍스트 전달, 응답 텍스트를 채팅 메시지로 렌더링. *depends on 13*
19. Phase 5: 검증 및 경계 확인
20. 컴포넌트별 스냅샷/수동 검증(지점 변경, 기간 변경, 입력 저장 후 재조회, 에러 메시지)을 수행한다.
21. Mock API와 실제 API 전환 지점을 환경변수 기반으로 분리해 후속 단계 확장성 확보.

**Relevant files**
- c:/jini/git/ai/kibo-dashboard/components/dashboard/SalesSummary.tsx (수정) — mockSalesData/차트 데이터 치환, store/date 의존 조회 연결
- c:/jini/git/ai/kibo-dashboard/components/dashboard/CashFlowAnalysis.tsx (수정) — mockCashFlowData 치환
- c:/jini/git/ai/kibo-dashboard/components/dashboard/HolidayComparison.tsx (수정) — mockHolidayData + upcomingHoliday 치환
- c:/jini/git/ai/kibo-dashboard/components/dashboard/AiWidget.tsx (수정) — mockAIResponses 및 setTimeout 제거, API 응답 처리
- c:/jini/git/ai/kibo-dashboard/components/dashboard/StoreSelector.tsx (수정) — STORES 하드코딩 대신 API stores 데이터 사용
- c:/jini/git/ai/kibo-dashboard/components/forms/DailySalesForm.tsx (수정) — onSubmit TODO를 POST /sales로 연결
- c:/jini/git/ai/kibo-dashboard/store/useStore.ts (수정) — API store_id와 UI store key 매핑 필드 추가
- c:/jini/git/ai/kibo-dashboard/contexts/workflow-context.tsx (수정) — date/store 기반 데이터 재조회 트리거와 로딩 상태 정리
- c:/jini/git/ai/kibo-dashboard/app/page.tsx (검토/소폭수정) — 초기 로딩/에러 표시 위치 정리
- c:/jini/git/ai/kibo-dashboard/lib/types/api.ts (신규) — API 요청/응답 DTO
- c:/jini/git/ai/kibo-dashboard/lib/types/domain.ts (신규) — 내부 계산용 타입
- c:/jini/git/ai/kibo-dashboard/lib/types/ui.ts (신규) — 컴포넌트 소비 타입
- c:/jini/git/ai/kibo-dashboard/lib/types/mappers.ts (신규) — snake_case↔camelCase 변환
- c:/jini/git/ai/kibo-dashboard/lib/api/client.ts (신규) — fetch wrapper + 에러 처리
- c:/jini/git/ai/kibo-dashboard/lib/api/stores.ts (신규)
- c:/jini/git/ai/kibo-dashboard/lib/api/sales.ts (신규)
- c:/jini/git/ai/kibo-dashboard/lib/api/cash-flow.ts (신규)
- c:/jini/git/ai/kibo-dashboard/lib/api/holidays.ts (신규)
- c:/jini/git/ai/kibo-dashboard/lib/api/ai.ts (신규)
- c:/jini/git/ai/kibo-dashboard/hooks/useStores.ts (신규)
- c:/jini/git/ai/kibo-dashboard/hooks/useSalesSummaryData.ts (신규)
- c:/jini/git/ai/kibo-dashboard/hooks/useCashFlowSummary.ts (신규)
- c:/jini/git/ai/kibo-dashboard/hooks/useHolidayComparison.ts (신규)
- c:/jini/git/ai/kibo-dashboard/hooks/useAiAnalyze.ts (신규)
- c:/jini/git/ai/kibo-dashboard/app/api/v1/stores/route.ts (신규)
- c:/jini/git/ai/kibo-dashboard/app/api/v1/sales/route.ts (신규)
- c:/jini/git/ai/kibo-dashboard/app/api/v1/cash-flow/summary/route.ts (신규)
- c:/jini/git/ai/kibo-dashboard/app/api/v1/holidays/upcoming/route.ts (신규)
- c:/jini/git/ai/kibo-dashboard/app/api/v1/holidays/[event_master_id]/history/route.ts (신규)
- c:/jini/git/ai/kibo-dashboard/app/api/v1/ai/analyze/route.ts (신규)

**Verification**
1. Store 변경 검증: Header selector 변경 시 Sales/CashFlow/Holiday 카드가 같은 store_id 기준으로 동시에 갱신되는지 확인
2. 기간 변경 검증: dateRange 변경 시 SalesSummary 차트/카드가 start/end 파라미터 반영 결과로 갱신되는지 확인
3. 입력 저장 검증: DailySalesForm 제출 후 POST 성공 응답 수신, drawer 닫힘, 대시보드 재조회가 발생하는지 확인
4. Holiday 흐름 검증: upcoming 호출 성공 후 event_master_id 기반 history 호출이 이어지고 테이블 정렬이 유지되는지 확인
5. AI 흐름 검증: AiWidget에서 quick action 실행 시 로딩 상태 후 insight 텍스트가 서버 응답으로 표시되는지 확인
6. 에러 처리 검증: 각 API를 강제로 실패시켜 공통 에러 UI/메시지(문서의 error format 기반)가 노출되는지 확인

**Decisions**
- 포함 범위: 프론트엔드 UI와 API/DB 계약 스티칭을 위한 타입/Mock API/바인딩 순서 정의
- 제외 범위: 인증, 관리자 초대, bulk-upload, 감사로그 상세 화면 구현
- 데이터 계약 원칙: API는 snake_case 유지, 프론트 내부 모델은 camelCase로 통일
- 단계 전략: 컴포넌트별 동시 변경 대신 데이터 소스 전환을 1개 영역씩 진행하여 회귀 리스크 축소

**Further Considerations**
1. SalesSummary 집계 소스 결정: 기존 /sales에서 클라이언트 집계 vs 임시 /sales-summary 집계 엔드포인트 사용. 권장: 초기엔 /sales-summary로 단순화 후 실제 백엔드 구조에 맞춰 통합
2. 전역 상태 단일화: store 선택을 Zustand 단일 소스로 둘지, workflow-context와 이중 유지할지. 권장: 선택값은 Zustand 단일 소스, UI 열림 상태만 Context 유지
3. 데이터 패칭 라이브러리: 네이티브 fetch+custom hook vs SWR 도입. 권장: Stitching 단계는 fetch+custom hook으로 의존성 최소화