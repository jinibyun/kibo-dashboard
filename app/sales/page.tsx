"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { SalesSummary } from "@/components/dashboard/SalesSummary";
import { DailySalesForm } from "@/components/forms/DailySalesForm";
import { AiWidget } from "@/components/dashboard/AiWidget";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useWorkflow } from "@/contexts/workflow-context";
import { useSalesSummaryData } from "@/hooks/useSalesSummaryData";
import { mapStoreIdToApiStoreId } from "@/store/useStore";
import { formatCurrency } from "@/lib/utils";
import type { UiSalesRow } from "@/lib/types/ui";

function rowTotal(row: UiSalesRow) {
  return (
    row.instorePayment +
    row.cardPayment +
    row.cashPayment +
    row.uberEats +
    row.doorDash +
    row.cashAndCarry
  );
}

export default function SalesPage() {
  const { openDataEntry, selectedStore, dateRange, refreshKey } = useWorkflow();
  const apiStoreId = mapStoreIdToApiStoreId(selectedStore);

  const { rows, isLoading } = useSalesSummaryData({
    apiStoreId,
    start: dateRange.start,
    end: dateRange.end,
    refreshKey,
  });

  const sorted = useMemo(
    () => [...rows].sort((a, b) => b.date.localeCompare(a.date)),
    [rows]
  );

  const [page, setPage] = useState(1);
  const PER_PAGE = 20;
  const totalPages = Math.max(1, Math.ceil(sorted.length / PER_PAGE));
  const pageRows = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <PageContainer>
      <div className="space-y-8 pb-24">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">매출 관리</h1>
            <p className="text-muted-foreground">지점별 매출 현황 및 일별 상세 내역</p>
          </div>
          <Button onClick={openDataEntry}>
            <Plus className="mr-2 h-4 w-4" />
            일일 매출 입력
          </Button>
        </div>

        {/* Reuse dashboard SalesSummary */}
        <SalesSummary />

        {/* Detailed records table */}
        <Card>
          <CardHeader>
            <CardTitle>일별 매출 내역</CardTitle>
            <CardDescription>
              조회 기간 내 전체 {sorted.length}건 · 최신 순
            </CardDescription>
          </CardHeader>
          <CardContent className="px-0 pb-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>날짜</TableHead>
                    <TableHead className="text-right">카드</TableHead>
                    <TableHead className="text-right">현금</TableHead>
                    <TableHead className="text-right">Uber Eats</TableHead>
                    <TableHead className="text-right">Door Dash</TableHead>
                    <TableHead className="text-right">C&amp;C</TableHead>
                    <TableHead className="text-right font-semibold">합계</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        데이터를 불러오는 중입니다…
                      </TableCell>
                    </TableRow>
                  ) : pageRows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        조회된 데이터가 없습니다.
                      </TableCell>
                    </TableRow>
                  ) : (
                    pageRows.map((row) => (
                      <TableRow key={row.id}>
                        <TableCell className="font-medium">{row.date}</TableCell>
                        <TableCell className="text-right">{formatCurrency(row.cardPayment)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(row.cashPayment)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(row.uberEats)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(row.doorDash)}</TableCell>
                        <TableCell className="text-right">{formatCurrency(row.cashAndCarry)}</TableCell>
                        <TableCell className="text-right font-semibold">
                          {formatCurrency(rowTotal(row))}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, sorted.length)} / {sorted.length}건
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    이전
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    다음
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <DailySalesForm />
      <AiWidget />
    </PageContainer>
  );
}
