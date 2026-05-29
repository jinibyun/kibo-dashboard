import { NextRequest, NextResponse } from "next/server";
import type {
  ApiAnalyzeRequest,
  ApiAnalyzeResponse,
  ApiErrorResponse,
} from "@/lib/types/api";

function errorResponse(message: string, code: string, status = 400) {
  const payload: ApiErrorResponse = {
    error: true,
    message,
    code,
  };
  return NextResponse.json(payload, { status });
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as ApiAnalyzeRequest;

  if (!body.start || !body.end) {
    return errorResponse("start and end are required", "INVALID_PARAM");
  }

  const insight: ApiAnalyzeResponse = {
    insight:
      "이번 기간 매출은 직전 동일 기간 대비 완만한 상승세입니다. 배달앱 매출 비중이 증가했고, 현금 차액은 관리 가능한 수준입니다.",
  };

  return NextResponse.json(insight);
}
