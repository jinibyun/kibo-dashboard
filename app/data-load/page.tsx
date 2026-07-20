"use client";

import { useRef, useState } from "react";
import { UploadCloud, RotateCcw } from "lucide-react";
import { PageContainer } from "@/components/layout/PageContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type UploadState = "idle" | "selected" | "uploading" | "done" | "error";

interface SelectedFile {
  name: string;
  size: string;
}

const DUMMY_ROWS = [
  { date: "2025-06-01", storeId: 1, instorePayment: 1200000, cardPayment: 850000, uberEats: 320000, doorDash: 150000 },
  { date: "2025-06-02", storeId: 1, instorePayment: 980000,  cardPayment: 760000, uberEats: 210000, doorDash: 95000  },
  { date: "2025-06-03", storeId: 2, instorePayment: 1450000, cardPayment: 1100000, uberEats: 480000, doorDash: 200000 },
  { date: "2025-06-04", storeId: 2, instorePayment: 870000,  cardPayment: 640000, uberEats: 175000, doorDash: 80000  },
  { date: "2025-06-05", storeId: 1, instorePayment: 1320000, cardPayment: 990000, uberEats: 390000, doorDash: 170000 },
];

function formatCurrency(value: number) {
  return value.toLocaleString("ko-KR") + " CAD";
}

export default function DataLoadPage() {
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function formatBytes(bytes: number) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function selectFile(file: File) {
    if (!file.name.endsWith(".csv")) return;
    setRawFile(file);
    setSelectedFile({ name: file.name, size: formatBytes(file.size) });
    setErrorMessage(null);
    setSuccessMessage(null);
    setUploadState("selected");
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
    if (inputRef.current) inputRef.current.value = "";
  }

  async function handleUpload() {
    if (!rawFile) return;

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

  const progressValue =
    uploadState === "uploading" ? 50
    : uploadState === "done" ? 100
    : 0;

  return (
    <PageContainer>
      <div className="space-y-8 pb-16">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">데이터 로드 센터</h1>
          <p className="text-muted-foreground mt-1">
            영업 실적 CSV 파일을 업로드하여 데이터베이스에 동기화하세요.
          </p>
        </div>

        {/* Drop Zone */}
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed px-6 py-16 cursor-pointer transition-colors ${
            isDragging
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/30 hover:border-primary/60 hover:bg-muted/40"
          }`}
        >
          <UploadCloud className="h-12 w-12 text-muted-foreground" />
          <p className="text-sm text-muted-foreground text-center">
            클릭하거나 파일을 이곳으로 드래그하여 업로드하세요
            <br />
            <span className="text-xs">(CSV 파일만 지원)</span>
          </p>
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleFileInput}
          />
        </div>

        {/* File Info + Progress + Sync Button */}
        {uploadState !== "idle" && selectedFile && (
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium truncate max-w-xs">{selectedFile.name}</span>
                <span className="text-muted-foreground">{selectedFile.size}</span>
              </div>

              <div className="space-y-1">
                <Progress value={progressValue} className="h-2" />
                <p className="text-xs text-muted-foreground text-right">
                  {uploadState === "done" ? "완료" : `${progressValue}%`}
                </p>
              </div>

              {successMessage && (
                <p className="text-sm text-green-600 font-medium">{successMessage}</p>
              )}

              {errorMessage && (
                <p className="text-sm text-destructive font-medium">{errorMessage}</p>
              )}

              <Button
                onClick={handleUpload}
                disabled={uploadState !== "selected"}
                className="w-full sm:w-auto"
              >
                {uploadState === "uploading" ? "업로드 중..." : "DB에 최종 적재 (Sync to Database)"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Data Preview Table */}
        {(uploadState === "selected" || uploadState === "uploading" || uploadState === "done" || uploadState === "error") && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">데이터 미리보기</p>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                초기화
              </Button>
            </div>

            <div className="rounded-lg border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>날짜</TableHead>
                    <TableHead>지점 ID</TableHead>
                    <TableHead className="text-right">매장결제</TableHead>
                    <TableHead className="text-right">카드결제</TableHead>
                    <TableHead className="text-right">우버이츠</TableHead>
                    <TableHead className="text-right">도어대시</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {DUMMY_ROWS.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell>{row.date}</TableCell>
                      <TableCell>{row.storeId}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.instorePayment)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.cardPayment)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.uberEats)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.doorDash)}</TableCell>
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
