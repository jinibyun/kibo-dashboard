"use client";

import { Plus, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageContainer } from "@/components/layout/PageContainer";
import { SalesSummary } from "@/components/dashboard/SalesSummary";
import { CashFlowAnalysis } from "@/components/dashboard/CashFlowAnalysis";
import { HolidayComparison } from "@/components/dashboard/HolidayComparison";
import { DailySalesForm } from "@/components/forms/DailySalesForm";
import { AiWidget } from "@/components/dashboard/AiWidget";
import { useWorkflow } from "@/contexts/workflow-context";

export default function DashboardPage() {
  const { openDataEntry, openAiWidget } = useWorkflow();

  return (
    <PageContainer>
      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
        <Button
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg md:hidden"
          onClick={openAiWidget}
        >
          <Bot className="h-6 w-6" />
          <span className="sr-only">AI 분석 비서</span>
        </Button>
        <Button
          size="lg"
          className="h-14 w-14 rounded-full shadow-lg"
          onClick={openDataEntry}
        >
          <Plus className="h-6 w-6" />
          <span className="sr-only">일일 매출 입력</span>
        </Button>
      </div>

      {/* Dashboard Content */}
      <div className="space-y-8 pb-24">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">대시보드 업데이트</h1>
            <p className="text-muted-foreground">
              Kibo Sushi 매출 현황을 한눈에 확인하세요
            </p>
          </div>
          <Button onClick={openDataEntry} className="sm:w-auto">
            <Plus className="mr-2 h-4 w-4" />
            일일 매출 입력
          </Button>
        </div>

        {/* Sales Summary Section */}
        <SalesSummary />

        {/* Cash Flow Analysis Section */}
        <CashFlowAnalysis />

        {/* Holiday Comparison Section */}
        <HolidayComparison />
      </div>

      {/* Drawers / Sheets */}
      <DailySalesForm />
      <AiWidget />
    </PageContainer>
  );
}
