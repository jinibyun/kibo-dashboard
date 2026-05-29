"use client";

import { useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  CreditCard,
  Banknote,
  Store,
  Truck,
  ShoppingBag,
} from "lucide-react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useWorkflow } from "@/contexts/workflow-context";
import { useSalesSummaryData } from "@/hooks/useSalesSummaryData";
import { cn } from "@/lib/utils";
import { mapStoreIdToApiStoreId } from "@/store/useStore";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SalesCardProps {
  title: string;
  value: number;
  previousValue: number;
  icon: React.ReactNode;
  isGross: boolean;
}

function SalesCard({ title, value, previousValue, icon, isGross }: SalesCardProps) {
  const displayValue = isGross ? value : value * 0.85;
  const displayPrevious = isGross ? previousValue : previousValue * 0.85;
  const change =
    displayPrevious === 0
      ? 0
      : ((displayValue - displayPrevious) / displayPrevious) * 100;
  const isPositive = change >= 0;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("ko-KR", {
      style: "currency",
      currency: "KRW",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{formatCurrency(displayValue)}</div>
        <div className="flex items-center gap-1 mt-1">
          {isPositive ? (
            <TrendingUp className="h-4 w-4 text-green-600" />
          ) : (
            <TrendingDown className="h-4 w-4 text-red-600" />
          )}
          <span
            className={cn(
              "text-xs font-medium",
              isPositive ? "text-green-600" : "text-red-600"
            )}
          >
            {isPositive ? "+" : ""}
            {change.toFixed(1)}%
          </span>
          <span className="text-xs text-muted-foreground">vs 전일</span>
        </div>
      </CardContent>
    </Card>
  );
}

export function SalesSummary() {
  const {
    salesDisplayMode,
    toggleSalesDisplayMode,
    selectedStore,
    dateRange,
    refreshKey,
  } = useWorkflow();
  const isGross = salesDisplayMode === "gross";

  const {
    rows,
    aggregates,
    trend,
    isLoading,
    error,
  } = useSalesSummaryData({
    apiStoreId: mapStoreIdToApiStoreId(selectedStore),
    start: dateRange.start,
    end: dateRange.end,
    refreshKey,
  });

  const periodTotals = useMemo(() => {
    const sorted = [...rows].sort((a, b) => a.date.localeCompare(b.date));

    const totalForSlice = (slice: typeof sorted) =>
      slice.reduce(
        (sum, row) =>
          sum +
          row.instorePayment +
          row.cardPayment +
          row.cashPayment +
          row.uberEats +
          row.doorDash +
          row.cashAndCarry,
        0
      );

    const dailyCurrent = totalForSlice(sorted.slice(-1));
    const dailyPrevious = totalForSlice(sorted.slice(-2, -1));
    const weeklyCurrent = totalForSlice(sorted.slice(-7));
    const weeklyPrevious = totalForSlice(sorted.slice(-14, -7));
    const monthlyCurrent = aggregates.current.total;
    const monthlyPrevious = aggregates.previous.total;

    return {
      dailyCurrent,
      dailyPrevious,
      weeklyCurrent,
      weeklyPrevious,
      monthlyCurrent,
      monthlyPrevious,
    };
  }, [rows, aggregates]);

  const chartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          callbacks: {
            label: (context: { raw: unknown }) => {
              const value = context.raw as number;
              return new Intl.NumberFormat("ko-KR", {
                style: "currency",
                currency: "KRW",
                maximumFractionDigits: 0,
              }).format(isGross ? value : value * 0.85);
            },
          },
        },
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            callback: (value: number | string) => {
              const numValue = typeof value === "string" ? parseFloat(value) : value;
              return `${(numValue / 1000000).toFixed(1)}M`;
            },
          },
        },
      },
    }),
    [isGross]
  );

  const lineChartData = {
    labels: trend.length > 0 ? trend.map((point) => point.label) : ["-"],
    datasets: [
      {
        label: "매출",
        data: trend.length > 0 ? trend.map((point) => point.value) : [0],
        borderColor: "oklch(0.55 0.18 145)",
        backgroundColor: "oklch(0.55 0.18 145 / 0.1)",
        fill: true,
        tension: 0.4,
        pointBackgroundColor: "oklch(0.55 0.18 145)",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const salesBreakdown = [
    {
      title: "매장 방문",
      value: aggregates.current.instore,
      icon: <Store className="h-4 w-4 text-primary" />,
    },
    {
      title: "카드 결제",
      value: aggregates.current.card,
      icon: <CreditCard className="h-4 w-4 text-blue-500" />,
    },
    {
      title: "현금 결제",
      value: aggregates.current.cash,
      icon: <Banknote className="h-4 w-4 text-green-600" />,
    },
    {
      title: "Uber Eats",
      value: aggregates.current.uberEats,
      icon: <Truck className="h-4 w-4 text-orange-500" />,
    },
    {
      title: "Door Dash",
      value: aggregates.current.doorDash,
      icon: <Truck className="h-4 w-4 text-red-500" />,
    },
    {
      title: "Cash & Carry",
      value: aggregates.current.cashAndCarry,
      icon: <ShoppingBag className="h-4 w-4 text-purple-500" />,
    },
  ];

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">매출 요약</h2>
          <p className="text-muted-foreground">오늘의 매출 현황을 확인하세요</p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="sales-mode" className="text-sm">
            총매출
          </Label>
          <Switch
            id="sales-mode"
            checked={!isGross}
            onCheckedChange={toggleSalesDisplayMode}
          />
          <Label htmlFor="sales-mode" className="text-sm">
            순매출
          </Label>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SalesCard
          title="일 매출"
          value={periodTotals.dailyCurrent}
          previousValue={periodTotals.dailyPrevious || periodTotals.dailyCurrent}
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          isGross={isGross}
        />
        <SalesCard
          title="주간 매출"
          value={periodTotals.weeklyCurrent}
          previousValue={periodTotals.weeklyPrevious || periodTotals.weeklyCurrent}
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          isGross={isGross}
        />
        <SalesCard
          title="월간 매출"
          value={periodTotals.monthlyCurrent}
          previousValue={periodTotals.monthlyPrevious || periodTotals.monthlyCurrent}
          icon={<TrendingUp className="h-4 w-4 text-primary" />}
          isGross={isGross}
        />
      </div>

      {isLoading && (
        <p className="text-sm text-muted-foreground">매출 데이터를 불러오는 중입니다...</p>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Chart and Breakdown */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>주간 매출 추이</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <Line data={lineChartData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>결제 수단별 매출</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {salesBreakdown.map((item) => {
                const displayValue = isGross ? item.value : item.value * 0.85;
                const percentage =
                  aggregates.current.total === 0
                    ? 0
                    : (item.value / aggregates.current.total) * 100;

                return (
                  <div key={item.title} className="flex items-center gap-4">
                    <div className="flex items-center gap-2 w-28">
                      {item.icon}
                      <span className="text-sm font-medium">{item.title}</span>
                    </div>
                    <div className="flex-1">
                      <div className="h-2 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full bg-primary rounded-full transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                    <span className="text-sm font-medium w-24 text-right">
                      {new Intl.NumberFormat("ko-KR", {
                        style: "currency",
                        currency: "KRW",
                        maximumFractionDigits: 0,
                      }).format(displayValue)}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
