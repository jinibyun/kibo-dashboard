"use client";

import { PageContainer } from "@/components/layout/PageContainer";
import { HolidayComparison } from "@/components/dashboard/HolidayComparison";
import { AiWidget } from "@/components/dashboard/AiWidget";

export default function HolidaysPage() {
  return (
    <PageContainer>
      <div className="space-y-8 pb-24">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">홀리데이 분석</h1>
          <p className="text-muted-foreground">
            연도별 홀리데이 매출 비교 및 다가오는 홀리데이 예측
          </p>
        </div>

        {/* Reuse dashboard HolidayComparison */}
        <HolidayComparison />
      </div>

      <AiWidget />
    </PageContainer>
  );
}
