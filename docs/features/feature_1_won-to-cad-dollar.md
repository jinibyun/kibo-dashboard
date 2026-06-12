# [Feature #1] Won to CAD dollar

---
> 🤖 **Cursor Agent 작업 지시서 (System Prompt)**
> 너는 에이전시의 수석 개발자다. 주어진 마스터 문서(@01_db_schema.md, @02_api_routes.md, @03_frontend_ui.md)는 시스템 뼈대 파악을 위해 반드시 읽되, 절대 직접 수정하지 마라.
> 
> **[작업 3단계 프로세스 - 엄수할 것]**
> 1. **작업 중**: 이 Feature MD의 요구사항과 마스터 MD(참조용)를 보고 코드를 짠다. 스택은 [Next.js + Tailwind + Neon/Supabase Auth]로 고정한다.
> 2. **작업 완료 직후**: 마스터 문서는 건드리지 말고, 이 Feature MD 하단 [반영된 최종 스펙]에 변경된 스펙만 요약 기록해라.
> 3. **다음 작업 시작 전 (역동기화 준비)**: 개발자가 별도의 '역동기화 프롬프트'를 내리기 전까지 마스터 문서는 현재 상태를 유지한다.
---

## 1. 요구사항 명세 (Issue Content)
지금 웹사이트의 기본 currency 가 WON 으로 맞춰져 있는데, 이것을 CAD 로 바꿔 
예를 들어 25.43 CAD 이런형식으로

## 2. 반영된 최종 스펙 (AI 작업 결과물)
<!-- 코드 작업이 끝나면 변경된 스펙(DB/API/UI)을 여기에 요약해. -->

### 변경 범위
- DB: 변경 없음
- API: `app/api/v1/ai/analyze/route.ts` — insight 문자열 내 금액 포맷을 `ko-KR` / `KRW`에서 `en-CA` + `CAD` suffix로 변경
- UI: 아래 컴포넌트 전체 통일

### 공통 유틸 추가
- `lib/utils.ts`에 `formatCurrency(amount: number): string` 추가
	- 출력 포맷: `12,345.67 CAD` (en-CA locale, 소수점 2자리 고정)

### 수정 파일
| 파일 | 변경 내용 |
|---|---|
| `lib/utils.ts` | `formatCurrency` 함수 신규 추가 |
| `components/dashboard/CashFlowAnalysis.tsx` | 로컬 `formatCurrency` 제거 → `lib/utils` 임포트로 교체 |
| `components/dashboard/HolidayComparison.tsx` | 로컬 `formatCurrency` 제거 → `lib/utils` 임포트로 교체 |
| `components/dashboard/SalesSummary.tsx` | 로컬 함수 + 3곳 인라인 `Intl.NumberFormat` 전부 → `lib/utils.formatCurrency`로 교체 |
| `components/forms/DailySalesForm.tsx` | 총 매출 표시 `Intl.NumberFormat` 교체, 설명 문구 `원(₩)` → `CAD` |
| `app/api/v1/ai/analyze/route.ts` | insight 금액 `toLocaleString("ko-KR")` → `en-CA` + `CAD` suffix |

---
### ⚠️ 개발자 전용: 역동기화 프롬프트 템플릿 (복사해서 사용)
아래 프롬프트를 복사하여 새 채팅창에 입력하고 마스터 문서를 최신화하세요.
```text
@01_db_schema.md @02_api_routes.md @03_frontend_ui.md @(현재 작업한 코드 폴더/파일들)
현재 구현된 실제 소스 코드를 정답으로 간주하고, 변경된 사항을 바탕으로 마스터 MD 파일 3개를 최신화(덮어쓰기)해. 코드는 절대 수정하지 마.
```
