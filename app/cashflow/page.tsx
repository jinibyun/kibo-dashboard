"use client";

import { PageContainer } from "@/components/layout/PageContainer";
import { CashFlowAnalysis } from "@/components/dashboard/CashFlowAnalysis";
import { DailySalesForm } from "@/components/forms/DailySalesForm";
import { AiWidget } from "@/components/dashboard/AiWidget";

export default function CashFlowPage() {
  return (
    <PageContainer>
      <div className="space-y-8 pb-24">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">현금 흐름</h1>
          <p className="text-muted-foreground">
            현금 결제 매출과 실제 마감 현금의 상세 분석
          </p>
        </div>

        {/* Reuse dashboard CashFlowAnalysis */}
        <CashFlowAnalysis />
      </div>

      <DailySalesForm />
      <AiWidget />
    </PageContainer>
  );
}
