"use client";

import { useRef, useState } from "react";
import {
  UploadCloud,
  RotateCcw,
  CloudCog,
  HardDriveUpload,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import Papa from "papaparse";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// ─── Constants ────────────────────────────────────────────────────────────────

type UploadState = "idle" | "selected" | "uploading" | "done" | "error";

// salesRecordsNew 스키마와 1:1 매핑되는 필수/선택 컬럼 목록
const REQUIRED_COLS: { key: string; label: string }[] = [
  { key: "sale_date", label: "날짜" },
  { key: "gross_sale", label: "총매출" },
  { key: "card_without_tips", label: "카드(팁제외)" },
  { key: "paid_out", label: "지불" },
  { key: "card_with_tips", label: "카드(팁포함)" },
  { key: "cash_sale_incl_gross", label: "현금매출" },
  { key: "ubereats", label: "Uber Eats" },
  { key: "doordash", label: "Door Dash" },
  { key: "cash_and_carry", label: "Cash & Carry" },
  { key: "total_sale", label: "합계매출" },
  { key: "cash_expenses", label: "현금지출" },
  { key: "cash_left", label: "남은현금" },
  { key: "actual_cash", label: "실제현금" },
  { key: "total_cash", label: "총현금" },
  { key: "balance", label: "밸런스" },
  { key: "ubereats_commission_rate", label: "우버이츠수수료율" },
  { key: "ubereats_commission", label: "우버이츠수수료" },
  { key: "doordash_commission_rate", label: "도어대시수수료율" },
  { key: "doordash_commission", label: "도어대시수수료" },
  { key: "total_commissions", label: "총수수료" },
  { key: "total_sale_after_commission", label: "수수료차감매출" },
  { key: "weekly_total_sales", label: "주간합계" },
  { key: "weekly_cash_total", label: "주간현금합계" },
  { key: "weekly_sales_after_commission", label: "주간수수료차감" },
];

const OPTIONAL_COLS = [
  { key: "store_id", label: "지점ID (없으면 1)" },
  { key: "day_of_week", label: "요일 (없으면 자동계산)" },
];

// 미리보기 테이블에 표시할 컬럼 (대표 8개)
const PREVIEW_COLS = [
  "sale_date",
  "gross_sale",
  "card_with_tips",
  "cash_sale_incl_gross",
  "ubereats",
  "doordash",
  "total_sale",
  "actual_cash",
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtNum(val: string | undefined) {
  const n = parseFloat((val ?? "").replace(/,/g, ""));
  if (isNaN(n)) return val ?? "-";
  return n.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DataLoadPage() {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [selectedFile, setSelectedFile] = useState<{ name: string; size: string } | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [previewRows, setPreviewRows] = useState<Record<string, string>[]>([]);
  const [missingCols, setMissingCols] = useState<string[]>([]);
  const [schemaOpen, setSchemaOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const progressValue =
    uploadState === "uploading" ? 60 : uploadState === "done" ? 100 : 0;

  function selectFile(file: File) {
    if (!file.name.endsWith(".csv")) {
      setErrorMessage("CSV 파일만 업로드할 수 있습니다.");
      return;
    }

    setRawFile(file);
    setSelectedFile({ name: file.name, size: formatBytes(file.size) });
    setErrorMessage(null);
    setSuccessMessage(null);
    setMissingCols([]);

    // 클라이언트 사이드 CSV 파싱 — 미리보기 + 컬럼 검증
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const result = Papa.parse<Record<string, string>>(text, {
        header: true,
        skipEmptyLines: true,
      });

      const rows = result.data;
      setPreviewRows(rows.slice(0, 5));

      if (rows.length > 0) {
        const headers = Object.keys(rows[0]);
        const missing = REQUIRED_COLS.filter((c) => !headers.includes(c.key)).map((c) => c.key);
        setMissingCols(missing);
        setUploadState(missing.length === 0 ? "selected" : "error");
        if (missing.length > 0) {
          setErrorMessage(`필수 컬럼 누락: ${missing.join(", ")}`);
        }
      }
    };
    reader.readAsText(file);
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) selectFile(file);
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) selectFile(file);
  }

  function handleReset() {
    setUploadState("idle");
    setSelectedFile(null);
    setRawFile(null);
    setErrorMessage(null);
    setSuccessMessage(null);
    setPreviewRows([]);
    setMissingCols([]);
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleUpload() {
    if (!rawFile || uploadState !== "selected") return;

    setUploadState("uploading");
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", rawFile);

      const response = await fetch("/api/v1/data_load/sales", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        setUploadState("done");
        setSuccessMessage(data.message);
      } else {
        setUploadState("error");
        setErrorMessage(data.error ?? "업로드 중 오류가 발생했습니다.");
      }
    } catch {
      setUploadState("error");
      setErrorMessage("업로드 중 오류가 발생했습니다.");
    }
  }

  const hasPreview = previewRows.length > 0;
  const isValidCsv = uploadState === "selected" || uploadState === "done";

  return (
    <PageContainer>
      <div className="space-y-8 pb-16">
        {/* ── Header ─────────────────────────────────────────────────── */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">데이터 로드</h1>
          <p className="text-muted-foreground mt-1">
            Google Drive 자동 파이프라인 또는 수동 CSV 업로드로 매출 데이터를 동기화합니다.
          </p>
        </div>

        {/* ── n8n 자동화 파이프라인 설명 ─────────────────────────────── */}
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-2">
              <CloudCog className="h-5 w-5 text-primary" />
              <CardTitle className="text-base">자동화 파이프라인 (n8n)</CardTitle>
              <Badge variant="secondary" className="ml-auto text-xs">자동 실행 중</Badge>
            </div>
            <CardDescription>
              Google Drive에 CSV 파일이 업로드되면 n8n이 자동으로 감지하여 NeonDB의{" "}
              <code className="text-xs bg-muted px-1 py-0.5 rounded">sales_records_new</code>{" "}
              테이블에 적재합니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {[
                "Google Drive (CSV)",
                "→",
                "n8n Webhook",
                "→",
                "파싱 & 검증",
                "→",
                "NeonDB · sales_records_new",
              ].map((step, i) => (
                step === "→" ? (
                  <span key={i} className="text-muted-foreground">{step}</span>
                ) : (
                  <span key={i} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2.5 py-1 font-medium">
                    {i === 0 && <HardDriveUpload className="h-3.5 w-3.5 text-primary" />}
                    {i === 6 && <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />}
                    {step}
                  </span>
                )
              ))}
            </div>
          </CardContent>
        </Card>

        {/* ── CSV 스키마 가이드 (토글) ──────────────────────────────── */}
        <Card>
          <button
            className="w-full text-left"
            onClick={() => setSchemaOpen((v) => !v)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">CSV 컬럼 스키마</CardTitle>
                {schemaOpen
                  ? <ChevronUp className="h-4 w-4 text-muted-foreground" />
                  : <ChevronDown className="h-4 w-4 text-muted-foreground" />
                }
              </div>
              <CardDescription>
                수동 업로드 CSV는 아래 컬럼을 포함해야 합니다 (n8n과 동일 구조).
              </CardDescription>
            </CardHeader>
          </button>

          {schemaOpen && (
            <CardContent className="pt-0">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    필수 컬럼 ({REQUIRED_COLS.length}개)
                  </p>
                  <div className="space-y-1">
                    {REQUIRED_COLS.map((c) => (
                      <div key={c.key} className="flex items-center gap-2 text-xs">
                        <code className="bg-muted px-1.5 py-0.5 rounded font-mono flex-1">
                          {c.key}
                        </code>
                        <span className="text-muted-foreground">{c.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                    선택 컬럼
                  </p>
                  <div className="space-y-1">
                    {OPTIONAL_COLS.map((c) => (
                      <div key={c.key} className="flex items-center gap-2 text-xs">
                        <code className="bg-muted px-1.5 py-0.5 rounded font-mono flex-1">
                          {c.key}
                        </code>
                        <span className="text-muted-foreground">{c.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          )}
        </Card>

        {/* ── 수동 업로드 — Drop Zone ──────────────────────────────── */}
        <div>
          <p className="text-sm font-semibold mb-3">수동 업로드</p>
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-14 cursor-pointer transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/30 hover:border-primary/60 hover:bg-muted/40"
            }`}
          >
            <UploadCloud className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm text-muted-foreground text-center">
              클릭하거나 CSV 파일을 드래그하여 업로드하세요
              <br />
              <span className="text-xs">(위 스키마와 동일한 컬럼 구조 필요)</span>
            </p>
            <input
              ref={inputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileInput}
            />
          </div>
        </div>

        {/* ── 파일 선택 후: 진행 상태 + 업로드 버튼 ─────────────────── */}
        {uploadState !== "idle" && selectedFile && (
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium truncate max-w-xs">{selectedFile.name}</span>
                <span className="text-muted-foreground">{selectedFile.size}</span>
              </div>

              {(uploadState === "uploading" || uploadState === "done") && (
                <div className="space-y-1">
                  <Progress value={progressValue} className="h-2" />
                  <p className="text-xs text-muted-foreground text-right">
                    {uploadState === "done" ? "완료" : `${progressValue}%`}
                  </p>
                </div>
              )}

              {/* 컬럼 검증 실패 */}
              {missingCols.length > 0 && (
                <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3">
                  <p className="text-sm font-medium text-destructive mb-1">컬럼 검증 실패</p>
                  <p className="text-xs text-destructive/80">
                    누락된 필수 컬럼: {missingCols.join(", ")}
                  </p>
                </div>
              )}

              {successMessage && (
                <div className="rounded-md bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-900 p-3">
                  <p className="text-sm font-medium text-green-700 dark:text-green-300">
                    {successMessage}
                  </p>
                </div>
              )}

              {errorMessage && missingCols.length === 0 && (
                <p className="text-sm text-destructive font-medium">{errorMessage}</p>
              )}

              <div className="flex items-center gap-3">
                <Button
                  onClick={handleUpload}
                  disabled={uploadState !== "selected"}
                >
                  {uploadState === "uploading" ? "업로드 중…" : "DB에 적재 (Sync)"}
                </Button>
                <Button variant="outline" size="sm" onClick={handleReset}>
                  <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                  초기화
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── 실제 CSV 데이터 미리보기 ─────────────────────────────── */}
        {hasPreview && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">
                데이터 미리보기
                <span className="ml-2 text-xs font-normal text-muted-foreground">
                  (상위 5행 · 대표 컬럼)
                </span>
              </p>
              {isValidCsv && (
                <Badge variant="outline" className="text-green-600 border-green-400 text-xs">
                  스키마 검증 통과
                </Badge>
              )}
            </div>

            <div className="rounded-lg border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    {PREVIEW_COLS.map((col) => (
                      <TableHead key={col} className="whitespace-nowrap text-xs">
                        {col}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {previewRows.map((row, i) => (
                    <TableRow key={i}>
                      {PREVIEW_COLS.map((col) => (
                        <TableCell key={col} className="text-xs whitespace-nowrap">
                          {col === "sale_date"
                            ? (row[col] ?? "-")
                            : fmtNum(row[col])}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  );
}
