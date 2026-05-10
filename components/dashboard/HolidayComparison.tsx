"use client";

import { useMemo, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  flexRender,
  type ColumnDef,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowUpDown, Calendar, TrendingUp, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface HolidaySalesData {
  id: string;
  holiday: string;
  date2024: string;
  date2023: string;
  date2022: string;
  sales2024: number;
  sales2023: number;
  sales2022: number;
  avgGrowth: number;
}

// Mock holiday sales data
const mockHolidayData: HolidaySalesData[] = [
  {
    id: "1",
    holiday: "신정",
    date2024: "01/01",
    date2023: "01/01",
    date2022: "01/01",
    sales2024: 4500000,
    sales2023: 4200000,
    sales2022: 3800000,
    avgGrowth: 8.9,
  },
  {
    id: "2",
    holiday: "설날",
    date2024: "02/10",
    date2023: "01/22",
    date2022: "02/01",
    sales2024: 6200000,
    sales2023: 5800000,
    sales2022: 5400000,
    avgGrowth: 7.1,
  },
  {
    id: "3",
    holiday: "발렌타인데이",
    date2024: "02/14",
    date2023: "02/14",
    date2022: "02/14",
    sales2024: 3800000,
    sales2023: 3500000,
    sales2022: 3100000,
    avgGrowth: 10.7,
  },
  {
    id: "4",
    holiday: "어버이날",
    date2024: "05/08",
    date2023: "05/08",
    date2022: "05/08",
    sales2024: 5100000,
    sales2023: 4700000,
    sales2022: 4200000,
    avgGrowth: 10.2,
  },
  {
    id: "5",
    holiday: "크리스마스",
    date2024: "12/25",
    date2023: "12/25",
    date2022: "12/25",
    sales2024: 7800000,
    sales2023: 7200000,
    sales2022: 6500000,
    avgGrowth: 9.5,
  },
];

const upcomingHoliday = {
  name: "어버이날",
  date: "2024-05-08",
  daysUntil: 5,
  predictedSales: 5300000,
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function HolidayComparison() {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns = useMemo<ColumnDef<HolidaySalesData>[]>(
    () => [
      {
        accessorKey: "holiday",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold hover:bg-transparent"
          >
            홀리데이
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="font-medium">{row.getValue("holiday")}</span>
          </div>
        ),
      },
      {
        accessorKey: "sales2024",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold hover:bg-transparent"
          >
            2024
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => formatCurrency(row.getValue("sales2024")),
      },
      {
        accessorKey: "sales2023",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold hover:bg-transparent"
          >
            2023
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => formatCurrency(row.getValue("sales2023")),
      },
      {
        accessorKey: "sales2022",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold hover:bg-transparent"
          >
            2022
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => formatCurrency(row.getValue("sales2022")),
      },
      {
        accessorKey: "avgGrowth",
        header: ({ column }) => (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
            className="h-auto p-0 font-semibold hover:bg-transparent"
          >
            평균 성장률
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }) => {
          const value = row.getValue("avgGrowth") as number;
          const isPositive = value >= 0;
          return (
            <div
              className={cn(
                "flex items-center gap-1",
                isPositive ? "text-green-600" : "text-red-600"
              )}
            >
              {isPositive ? (
                <TrendingUp className="h-4 w-4" />
              ) : (
                <TrendingDown className="h-4 w-4" />
              )}
              <span className="font-medium">
                {isPositive ? "+" : ""}
                {value.toFixed(1)}%
              </span>
            </div>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: mockHolidayData,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    onSortingChange: setSorting,
    state: {
      sorting,
    },
  });

  const chartData = {
    labels: mockHolidayData.map((d) => d.holiday),
    datasets: [
      {
        label: "2024",
        data: mockHolidayData.map((d) => d.sales2024),
        backgroundColor: "oklch(0.55 0.18 145)",
        borderRadius: 4,
      },
      {
        label: "2023",
        data: mockHolidayData.map((d) => d.sales2023),
        backgroundColor: "oklch(0.65 0.15 150)",
        borderRadius: 4,
      },
      {
        label: "2022",
        data: mockHolidayData.map((d) => d.sales2022),
        backgroundColor: "oklch(0.45 0.12 160)",
        borderRadius: 4,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
      },
      tooltip: {
        callbacks: {
          label: (context: { dataset: { label?: string }; raw: unknown }) => {
            const label = context.dataset.label || "";
            const value = context.raw as number;
            return `${label}: ${formatCurrency(value)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          callback: (value: number | string) => {
            const numValue = typeof value === "string" ? parseFloat(value) : value;
            return `${(numValue / 1000000).toFixed(0)}M`;
          },
        },
      },
    },
  };

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">홀리데이 매출 분석</h2>
        <p className="text-muted-foreground">
          연도별 홀리데이 매출 비교 및 예측
        </p>
      </div>

      {/* Upcoming Holiday Alert */}
      <Card className="border-primary/50 bg-primary/5">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">다가오는 홀리데이</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-2xl font-bold">{upcomingHoliday.name}</p>
              <p className="text-muted-foreground">
                {upcomingHoliday.date} ({upcomingHoliday.daysUntil}일 후)
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">예상 매출</p>
              <p className="text-2xl font-bold text-primary">
                {formatCurrency(upcomingHoliday.predictedSales)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      <Card>
        <CardHeader>
          <CardTitle>연도별 홀리데이 매출 비교</CardTitle>
          <CardDescription>최근 3년간 홀리데이별 매출 현황</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[350px]">
            <Bar data={chartData} options={chartOptions} />
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>상세 데이터</CardTitle>
          <CardDescription>
            컬럼 헤더를 클릭하여 정렬할 수 있습니다
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext()
                            )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows?.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext()
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columns.length}
                      className="h-24 text-center"
                    >
                      데이터가 없습니다.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
