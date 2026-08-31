"use client";

import { useMemo, useRef, useState } from "react";
import {
  Download,
  Mail,
  TrendingUp,
  CreditCard,
  Banknote,
  Truck,
  ShoppingBag,
  Calendar,
  AlertTriangle,
  CheckCircle,
  X,
  Loader2,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";
import { PageContainer } from "@/components/layout/PageContainer";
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
import { useCashFlowSummary } from "@/hooks/useCashFlowSummary";
import { useHolidayComparison } from "@/hooks/useHolidayComparison";
import { mapStoreIdToApiStoreId, STORES } from "@/store/useStore";
import { formatCurrency, cn } from "@/lib/utils";
import type { UiSalesRow } from "@/lib/types/ui";

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, BarElement,
  Title, Tooltip, Legend, Filler
);

// ─── Helpers ──────────────────────────────────────────────────────────────────

function toYmd(d: Date) {
  return d.toISOString().split("T")[0];
}

function rowTotal(row: UiSalesRow) {
  return row.cardPayment + row.cashPayment + row.uberEats + row.doorDash + row.cashAndCarry;
}

function defaultRange() {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 29);
  return { start: toYmd(start), end: toYmd(end) };
}

// ─── Email Modal ───────────────────────────────────────────────────────────────

interface EmailModalProps {
  onClose: () => void;
  onSend: (email: string) => Promise<void>;
  sending: boolean;
  result: string | null;
}

function EmailModal({ onClose, onSend, sending, result }: EmailModalProps) {
  const [email, setEmail] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card border border-border rounded-xl shadow-xl p-6 w-full max-w-md mx-4 z-10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-semibold">이메일로 리포트 전송</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              리포트 요약을 HTML 이메일로 전송합니다
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-4 w-4" />
          </button>
        </div>

        {result ? (
          <div className={cn(
            "rounded-lg p-4 text-sm",
            result.startsWith("✅")
              ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-900"
              : "bg-destructive/10 text-destructive border border-destructive/20"
          )}>
            {result}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium block mb-1.5">수신 이메일</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                disabled={sending}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={onClose} disabled={sending}>
                취소
              </Button>
              <Button
                size="sm"
                onClick={() => onSend(email)}
                disabled={!email.trim() || sending}
              >
                {sending ? "전송 중…" : "전송"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ReportsPage() {
  const range = defaultRange();
  const [startDate, setStartDate] = useState(range.start);
  const [endDate, setEndDate] = useState(range.end);
  const [emailOpen, setEmailOpen] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailResult, setEmailResult] = useState<string | null>(null);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);

  const { selectedStore, refreshKey } = useWorkflow();
  const apiStoreId = mapStoreIdToApiStoreId(selectedStore);
  const storeName =
    STORES.find((s) => s.id === selectedStore)?.name ?? "전체 지점";

  const startDateObj = useMemo(() => new Date(startDate + "T00:00:00"), [startDate]);
  const endDateObj = useMemo(() => new Date(endDate + "T23:59:59"), [endDate]);

  const { rows, aggregates, trend, isLoading: salesLoading } = useSalesSummaryData({
    apiStoreId,
    start: startDateObj,
    end: endDateObj,
    refreshKey,
  });

  const { data: cashFlow, isLoading: cashLoading } = useCashFlowSummary(apiStoreId, refreshKey);
  const { rows: holidayRows, upcoming, isLoading: holidayLoading } = useHolidayComparison(refreshKey, apiStoreId);

  const isLoading = salesLoading || cashLoading || holidayLoading;

  // ── Derived KPIs ──────────────────────────────────────────────────────────

  const kpis = useMemo(() => {
    const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));
    const totals = sorted.map((r) => ({ date: r.date, total: rowTotal(r) }));
    const totalSales = totals.reduce((s, r) => s + r.total, 0);
    const days = totals.length || 1;
    const avgDaily = totalSales / days;
    const peak = totals.reduce((best, r) => (r.total > best.total ? r : best), totals[0] ?? { date: "-", total: 0 });
    const trough = totals.reduce((worst, r) => (r.total < worst.total ? r : worst), totals[0] ?? { date: "-", total: 0 });
    return { totalSales, avgDaily, days, peak, trough };
  }, [rows]);

  const salesBreakdown = [
    { label: "카드 결제", value: aggregates.current.card, icon: CreditCard, color: "text-blue-500" },
    { label: "현금 결제", value: aggregates.current.cash, icon: Banknote, color: "text-green-600" },
    { label: "Uber Eats", value: aggregates.current.uberEats, icon: Truck, color: "text-orange-500" },
    { label: "Door Dash", value: aggregates.current.doorDash, icon: Truck, color: "text-red-500" },
    { label: "Cash & Carry", value: aggregates.current.cashAndCarry, icon: ShoppingBag, color: "text-purple-500" },
  ];

  const totalBreakdown = salesBreakdown.reduce((s, r) => s + r.value, 0) || 1;

  const dailyRows = useMemo(
    () => [...rows].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30),
    [rows]
  );

  // Chart data
  const trendChart = {
    labels: trend.map((p) => p.label),
    datasets: [{
      label: "매출",
      data: trend.map((p) => p.value),
      borderColor: "#16a34a",
      backgroundColor: "rgba(22,163,74,0.1)",
      fill: true, tension: 0.4,
      pointRadius: 4, pointHoverRadius: 6,
      pointBackgroundColor: "#16a34a",
      pointBorderColor: "#fff", pointBorderWidth: 2,
    }],
  };

  const breakdownChart = {
    labels: salesBreakdown.map((r) => r.label),
    datasets: [{
      data: salesBreakdown.map((r) => r.value),
      backgroundColor: ["#16a34a", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6"],
      borderRadius: 4,
    }],
  };

  const holidayChart = {
    labels: holidayRows.map((r) => r.holiday),
    datasets: [
      { label: "2024", data: holidayRows.map((r) => r.sales2024), backgroundColor: "#16a34a", borderRadius: 4 },
      { label: "2023", data: holidayRows.map((r) => r.sales2023), backgroundColor: "#4ade80", borderRadius: 4 },
      { label: "2022", data: holidayRows.map((r) => r.sales2022), backgroundColor: "#15803d", borderRadius: 4 },
    ],
  };

  const chartBaseOpts = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  };

  // ── PDF 다운로드 ──────────────────────────────────────────────────────────

  async function handleDownloadPdf() {
    if (!reportRef.current || pdfGenerating) return;
    setPdfGenerating(true);
    try {
      const [{ toPng }, { default: jsPDF }] = await Promise.all([
        import("html-to-image"),
        import("jspdf"),
      ]);

      const el = reportRef.current;

      // html-to-image: CSS 색상을 파싱하지 않아 oklch/lab 오류 없음
      const dataUrl = await toPng(el, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
        filter: (node) => {
          // 숨겨진 no-print 요소 제외
          if (node instanceof HTMLElement) {
            return !node.classList.contains("no-print");
          }
          return true;
        },
      });

      const img = new Image();
      img.src = dataUrl;
      await new Promise<void>((resolve) => { img.onload = () => resolve(); });

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const margin = 12; // 상하좌우 여백 (mm)
      const imgW = pageW - margin * 2;
      const imgH = (img.naturalHeight * imgW) / img.naturalWidth;
      const contentH = pageH - margin * 2; // 한 페이지에 들어갈 이미지 높이

      // 여러 페이지로 분할
      let yOffset = 0;
      while (yOffset < imgH) {
        if (yOffset > 0) pdf.addPage();
        pdf.addImage(dataUrl, "PNG", margin, margin - yOffset, imgW, imgH);
        yOffset += contentH;
      }

      // 파일명: 20260123-20260304.pdf
      const from = startDate.replace(/-/g, "");
      const to = endDate.replace(/-/g, "");
      pdf.save(`${from}-${to}.pdf`);
    } catch (err) {
      console.error("PDF 생성 실패", err);
    } finally {
      setPdfGenerating(false);
    }
  }

  // ── Email send ───────────────────────────────────────────────────────────

  async function handleSendEmail(email: string) {
    setEmailSending(true);
    try {
      const dailyCashFlow = (cashFlow?.daily_breakdown ?? []).map((d) => ({
        date: d.date,
        expected: d.expected,
        actual: d.actual,
        diff: d.actual - d.expected,
      }));

      const res = await fetch("/api/v1/reports/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: email,
          storeName,
          period: `${startDate} ~ ${endDate}`,
          kpis: {
            totalSales: kpis.totalSales,
            avgDaily: kpis.avgDaily,
            cashDifference: cashFlow?.difference ?? 0,
          },
          salesBreakdown: salesBreakdown.map((r) => ({ label: r.label, value: r.value })),
          dailyCashFlow,
          holidayUpcoming: upcoming
            ? { name: upcoming.name, date: upcoming.date, daysUntil: upcoming.daysUntil }
            : undefined,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEmailResult(`✅ ${data.message}`);
      } else {
        setEmailResult(`❌ ${data.error}`);
      }
    } catch {
      setEmailResult("❌ 네트워크 오류가 발생했습니다.");
    } finally {
      setEmailSending(false);
    }
  }

  function openEmailModal() {
    setEmailResult(null);
    setEmailOpen(true);
  }

  const cashDiff = cashFlow?.difference ?? 0;
  const isNegCash = cashDiff < 0;
  const period = `${startDate} ~ ${endDate}`;

  return (
    <PageContainer>
      {/* ── Control bar (no-print) ────────────────────────────────────── */}
      <div className="no-print space-y-6 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">리포트</h1>
            <p className="text-muted-foreground">기간별 매출 종합 분석 리포트</p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleDownloadPdf}
              disabled={isLoading || pdfGenerating}
            >
              {pdfGenerating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              {pdfGenerating ? "생성 중…" : "PDF 다운로드"}
            </Button>
            <Button onClick={openEmailModal} disabled={isLoading}>
              <Mail className="mr-2 h-4 w-4" />
              이메일 전송
            </Button>
          </div>
        </div>

        {/* Date range picker */}
        <Card>
          <CardContent className="pt-4 pb-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium whitespace-nowrap">기간 선택</label>
                <input
                  type="date"
                  value={startDate}
                  max={endDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-muted-foreground text-sm">~</span>
                <input
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {[
                  { label: "이번 주", days: 6 },
                  { label: "이번 달", days: 29 },
                  { label: "3개월", days: 89 },
                  { label: "6개월", days: 179 },
                ].map(({ label, days }) => (
                  <button
                    key={label}
                    onClick={() => {
                      const e = new Date(); const s = new Date();
                      s.setDate(s.getDate() - days);
                      setStartDate(toYmd(s)); setEndDate(toYmd(e));
                    }}
                    className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {isLoading && (
          <p className="text-sm text-muted-foreground">데이터를 불러오는 중입니다…</p>
        )}
      </div>

      {/* ── Report Content (printable) ────────────────────────────────── */}
      <div ref={reportRef} className="space-y-10 pb-24">

        {/* ── Print header (only on print) ── */}
        <div className="hidden print:block border-b border-border pb-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold">K</span>
            </div>
            <div>
              <p className="text-xl font-bold">Kibo Sushi 매출 리포트</p>
              <p className="text-sm text-muted-foreground">{storeName} · {period} · 생성일: {new Date().toLocaleDateString("ko-KR")}</p>
            </div>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════════ */}
        {/* 1. 핵심 KPI 요약                                           */}
        {/* ════════════════════════════════════════════════════════════ */}
        <section className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">핵심 지표 요약</h2>
            <p className="text-muted-foreground text-sm">{storeName} · {period}</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "총 매출",
                value: formatCurrency(kpis.totalSales),
                sub: `${kpis.days}일 합계`,
                color: "text-primary",
                icon: <TrendingUp className="h-4 w-4 text-primary" />,
              },
              {
                label: "일평균 매출",
                value: formatCurrency(kpis.avgDaily),
                sub: `영업일 기준`,
                color: "text-blue-600",
                icon: <TrendingUp className="h-4 w-4 text-blue-500" />,
              },
              {
                label: "최고 매출일",
                value: formatCurrency(kpis.peak?.total ?? 0),
                sub: kpis.peak?.date ?? "-",
                color: "text-green-600",
                icon: <TrendingUp className="h-4 w-4 text-green-500" />,
              },
              {
                label: "현금 차액",
                value: `${cashDiff >= 0 ? "+" : ""}${formatCurrency(cashDiff)}`,
                sub: isNegCash ? "부족" : "초과",
                color: isNegCash ? "text-red-600" : "text-green-600",
                icon: isNegCash
                  ? <AlertTriangle className="h-4 w-4 text-red-500" />
                  : <CheckCircle className="h-4 w-4 text-green-500" />,
              },
            ].map((kpi) => (
              <Card key={kpi.label}>
                <CardHeader className="flex flex-row items-center justify-between pb-2 pt-4">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{kpi.label}</CardTitle>
                  {kpi.icon}
                </CardHeader>
                <CardContent className="pb-4">
                  <p className={cn("text-2xl font-bold", kpi.color)}>{kpi.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{kpi.sub}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* ════════════════════════════════════════════════════════════ */}
        {/* 2. 매출 요약                                                */}
        {/* ════════════════════════════════════════════════════════════ */}
        <section className="space-y-6 print-break">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">매출 요약</h2>
            <p className="text-muted-foreground text-sm">결제 수단별 매출 분석 및 추이</p>
          </div>

          {/* 결제수단별 */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>결제 수단별 매출</CardTitle>
                <CardDescription>기간 내 합계</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {salesBreakdown.map((item) => {
                  const Icon = item.icon;
                  const pct = (item.value / totalBreakdown) * 100;
                  return (
                    <div key={item.label} className="flex items-center gap-3">
                      <div className="flex items-center gap-2 w-32">
                        <Icon className={cn("h-4 w-4", item.color)} />
                        <span className="text-sm font-medium">{item.label}</span>
                      </div>
                      <div className="flex-1">
                        <div className="h-2 rounded-full bg-muted overflow-hidden">
                          <div className="h-full bg-primary rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                      <div className="text-right w-28">
                        <p className="text-sm font-semibold">{formatCurrency(item.value)}</p>
                        <p className="text-xs text-muted-foreground">{pct.toFixed(1)}%</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>매출 구성 비율</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[220px]">
                  <Bar
                    data={breakdownChart}
                    options={{
                      ...chartBaseOpts,
                      plugins: { legend: { display: false } },
                      scales: {
                        y: {
                          ticks: {
                            callback: (v) => `${((v as number) / 1000).toFixed(0)}K`,
                          },
                        },
                      },
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 주간 추이 */}
          <Card>
            <CardHeader>
              <CardTitle>주간 매출 추이</CardTitle>
              <CardDescription>최근 7일</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <Line
                  data={trendChart}
                  options={{
                    responsive: true, maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        callbacks: { label: (ctx) => formatCurrency(ctx.raw as number) },
                      },
                    },
                    scales: {
                      y: { ticks: { callback: (v) => `${((v as number) / 1000).toFixed(0)}K` } },
                    },
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* 일별 상세 */}
          <Card>
            <CardHeader>
              <CardTitle>일별 매출 내역</CardTitle>
              <CardDescription>최근 {dailyRows.length}일 · 최신순</CardDescription>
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
                    {dailyRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="h-16 text-center text-muted-foreground">
                          데이터가 없습니다
                        </TableCell>
                      </TableRow>
                    ) : (
                      dailyRows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="font-medium">{row.date}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.cardPayment)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.cashPayment)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.uberEats)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.doorDash)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.cashAndCarry)}</TableCell>
                          <TableCell className="text-right font-semibold">{formatCurrency(rowTotal(row))}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ════════════════════════════════════════════════════════════ */}
        {/* 3. 현금 유입 분석                                          */}
        {/* ════════════════════════════════════════════════════════════ */}
        <section className="space-y-6 print-break">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">현금 유입 분석</h2>
            <p className="text-muted-foreground text-sm">직전 14일간 예상 vs 실제 현금 비교</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "예상 현금", value: cashFlow?.expected_cash ?? 0, sub: "현금 결제 매출 기준" },
              { label: "실제 마감 현금", value: cashFlow?.actual_cash ?? 0, sub: "실제 금고 집계" },
              {
                label: "차액",
                value: cashDiff,
                sub: isNegCash ? "부족" : "초과",
                highlight: true,
              },
              {
                label: "차액 비율",
                value: null,
                sub: `${cashFlow?.difference_rate ?? 0}%`,
                rate: true,
              },
            ].map((card) => (
              <Card
                key={card.label}
                className={cn(
                  card.highlight && isNegCash && "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950",
                  card.highlight && !isNegCash && "border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950"
                )}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{card.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  {card.rate ? (
                    <p className="text-2xl font-bold">{card.sub}</p>
                  ) : (
                    <>
                      <p className={cn(
                        "text-2xl font-bold",
                        card.highlight && (isNegCash ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400")
                      )}>
                        {card.value !== null && card.value >= 0 && card.highlight ? "+" : ""}
                        {card.value !== null ? formatCurrency(card.value) : ""}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">{card.sub}</p>
                    </>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* 일별 현금 흐름 테이블 */}
          <Card>
            <CardHeader>
              <CardTitle>일별 현금 흐름</CardTitle>
              <CardDescription>14일간 예상 vs 실제 상세</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>날짜</TableHead>
                      <TableHead className="text-right">예상 현금</TableHead>
                      <TableHead className="text-right">실제 현금</TableHead>
                      <TableHead className="text-right">차액</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(cashFlow?.daily_breakdown ?? []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                          데이터가 없습니다
                        </TableCell>
                      </TableRow>
                    ) : (
                      [...(cashFlow?.daily_breakdown ?? [])].reverse().map((day) => {
                        const diff = day.actual - day.expected;
                        return (
                          <TableRow key={day.date}>
                            <TableCell className="font-medium">{day.date}</TableCell>
                            <TableCell className="text-right">{formatCurrency(day.expected)}</TableCell>
                            <TableCell className="text-right">{formatCurrency(day.actual)}</TableCell>
                            <TableCell className={cn(
                              "text-right font-medium",
                              diff < 0 ? "text-red-600" : "text-green-600"
                            )}>
                              {diff >= 0 ? "+" : ""}{formatCurrency(diff)}
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* ════════════════════════════════════════════════════════════ */}
        {/* 4. 홀리데이 분석                                           */}
        {/* ════════════════════════════════════════════════════════════ */}
        <section className="space-y-6 print-break">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">홀리데이 매출 분석</h2>
            <p className="text-muted-foreground text-sm">연도별 홀리데이 매출 비교 및 예측</p>
          </div>

          {/* 다가오는 홀리데이 */}
          {upcoming && (
            <Card className="border-primary/40 bg-primary/5">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base">다가오는 홀리데이</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div>
                    <p className="text-2xl font-bold">{upcoming.name}</p>
                    <p className="text-muted-foreground">{upcoming.date} ({upcoming.daysUntil}일 후)</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">전년 실적 기준 예상 매출</p>
                    <p className="text-2xl font-bold text-primary">
                      {formatCurrency(upcoming.predictedSales)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* 차트 + 테이블 */}
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>연도별 홀리데이 매출 비교</CardTitle>
                <CardDescription>최근 3년</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[280px]">
                  <Bar
                    data={holidayChart}
                    options={{
                      responsive: true, maintainAspectRatio: false,
                      plugins: { legend: { position: "top" } },
                      scales: { y: { beginAtZero: true, ticks: { callback: (v) => `${((v as number) / 1000).toFixed(0)}K` } } },
                    }}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>홀리데이 상세 데이터</CardTitle>
              </CardHeader>
              <CardContent className="px-0 pb-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>홀리데이</TableHead>
                      <TableHead className="text-right">2024</TableHead>
                      <TableHead className="text-right">2023</TableHead>
                      <TableHead className="text-right">평균 성장률</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {holidayRows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="h-16 text-center text-muted-foreground">
                          데이터가 없습니다
                        </TableCell>
                      </TableRow>
                    ) : (
                      holidayRows.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell className="font-medium">{row.holiday}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.sales2024)}</TableCell>
                          <TableCell className="text-right">{formatCurrency(row.sales2023)}</TableCell>
                          <TableCell className={cn(
                            "text-right font-medium",
                            row.avgGrowth >= 0 ? "text-green-600" : "text-red-600"
                          )}>
                            {row.avgGrowth >= 0 ? "+" : ""}{row.avgGrowth.toFixed(1)}%
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Report footer */}
        <div className="border-t border-border pt-6 text-center">
          <p className="text-xs text-muted-foreground">
            Kibo Dashboard · {storeName} · {period} ·{" "}
            생성일: {new Date().toLocaleDateString("ko-KR")}
          </p>
        </div>
      </div>

      {/* ── Email Modal ───────────────────────────────────────────────── */}
      {emailOpen && (
        <EmailModal
          onClose={() => setEmailOpen(false)}
          onSend={handleSendEmail}
          sending={emailSending}
          result={emailResult}
        />
      )}
    </PageContainer>
  );
}
