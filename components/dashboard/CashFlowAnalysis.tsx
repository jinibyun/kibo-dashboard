"use client";

import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// Mock data for 14-day cash flow analysis
const mockCashFlowData = {
  expectedCash: 5670000,
  actualCash: 5520000,
  difference: -150000,
  previousPeriodDifference: -80000,
  dailyBreakdown: [
    { date: "05/01", expected: 420000, actual: 415000 },
    { date: "05/02", expected: 380000, actual: 390000 },
    { date: "05/03", expected: 450000, actual: 430000 },
    { date: "05/04", expected: 520000, actual: 505000 },
    { date: "05/05", expected: 610000, actual: 580000 },
    { date: "05/06", expected: 390000, actual: 385000 },
    { date: "05/07", expected: 400000, actual: 395000 },
    { date: "05/08", expected: 410000, actual: 400000 },
    { date: "05/09", expected: 370000, actual: 380000 },
    { date: "05/10", expected: 440000, actual: 425000 },
    { date: "05/11", expected: 500000, actual: 485000 },
    { date: "05/12", expected: 580000, actual: 560000 },
    { date: "05/13", expected: 380000, actual: 375000 },
    { date: "05/14", expected: 420000, actual: 395000 },
  ],
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function CashFlowAnalysis() {
  const { expectedCash, actualCash, difference, previousPeriodDifference, dailyBreakdown } =
    mockCashFlowData;

  const changeFromPrevious = difference - previousPeriodDifference;
  const changePercentage =
    previousPeriodDifference !== 0
      ? ((changeFromPrevious / Math.abs(previousPeriodDifference)) * 100).toFixed(1)
      : "0";

  const isImproved = changeFromPrevious > 0;
  const hasDifference = difference !== 0;
  const isNegative = difference < 0;

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">현금 유입 분석</h2>
        <p className="text-muted-foreground">
          직전 14일간 현금 결제 매출 대비 실제 마감 현금 분석
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              예상 현금
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(expectedCash)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              현금 결제 매출 기준
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              실제 마감 현금
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(actualCash)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              실제 금고 집계 기준
            </p>
          </CardContent>
        </Card>

        <Card className={cn(isNegative ? "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950" : "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950")}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              차액
              {hasDifference && (
                isNegative ? (
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                ) : (
                  <CheckCircle className="h-4 w-4 text-green-500" />
                )
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={cn(
              "text-2xl font-bold",
              isNegative ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"
            )}>
              {formatCurrency(difference)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {isNegative ? "부족" : "초과"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              전 기간 대비
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {isImproved ? (
                <TrendingUp className="h-5 w-5 text-green-600" />
              ) : (
                <TrendingDown className="h-5 w-5 text-red-600" />
              )}
              <span
                className={cn(
                  "text-2xl font-bold",
                  isImproved ? "text-green-600" : "text-red-600"
                )}
              >
                {isImproved ? "+" : ""}
                {changePercentage}%
              </span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {formatCurrency(changeFromPrevious)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Daily Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>일별 현금 흐름</CardTitle>
          <CardDescription>14일간 예상 vs 실제 현금 비교</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {dailyBreakdown.map((day) => {
              const diff = day.actual - day.expected;
              const isShort = diff < 0;

              return (
                <div
                  key={day.date}
                  className="flex items-center gap-4 py-2 border-b border-border last:border-0"
                >
                  <span className="text-sm font-medium w-16">{day.date}</span>
                  <div className="flex-1 grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">예상: </span>
                      <span className="font-medium">
                        {formatCurrency(day.expected)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">실제: </span>
                      <span className="font-medium">
                        {formatCurrency(day.actual)}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "font-medium",
                        isShort ? "text-red-600" : "text-green-600"
                      )}
                    >
                      {isShort ? "" : "+"}
                      {formatCurrency(diff)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
