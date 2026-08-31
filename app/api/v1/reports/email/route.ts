import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

interface ReportEmailPayload {
  to: string;
  storeName: string;
  period: string;         // e.g. "2026-07-01 ~ 2026-07-31"
  kpis: {
    totalSales: number;
    avgDaily: number;
    cashDifference: number;
  };
  salesBreakdown: Array<{ label: string; value: number }>;
  dailyCashFlow: Array<{ date: string; expected: number; actual: number; diff: number }>;
  holidayUpcoming?: { name: string; date: string; daysUntil: number };
}

function formatCAD(n: number) {
  return n.toLocaleString("en-CA", {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: 2,
  });
}

function buildHtml(p: ReportEmailPayload): string {
  const breakdownRows = p.salesBreakdown
    .map(
      (row) =>
        `<tr>
          <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;">${row.label}</td>
          <td style="padding:6px 12px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;">${formatCAD(row.value)}</td>
        </tr>`
    )
    .join("");

  const cashRows = p.dailyCashFlow
    .slice(0, 14)
    .map((row) => {
      const color = row.diff < 0 ? "#dc2626" : "#16a34a";
      return `<tr>
        <td style="padding:5px 10px;border-bottom:1px solid #e5e7eb;font-size:12px;">${row.date}</td>
        <td style="padding:5px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-size:12px;">${formatCAD(row.expected)}</td>
        <td style="padding:5px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-size:12px;">${formatCAD(row.actual)}</td>
        <td style="padding:5px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-size:12px;color:${color};font-weight:600;">
          ${row.diff >= 0 ? "+" : ""}${formatCAD(row.diff)}
        </td>
      </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="ko">
<head><meta charset="UTF-8" /><title>Kibo Sushi 매출 리포트</title></head>
<body style="margin:0;padding:0;background:#f9fafb;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:680px;margin:32px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 1px 4px rgba(0,0,0,.08);">

    <!-- Header -->
    <div style="background:#16a34a;padding:28px 32px;">
      <div style="display:flex;align-items:center;gap:12px;">
        <div style="width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.2);display:flex;align-items:center;justify-content:center;">
          <span style="color:#fff;font-weight:700;font-size:18px;">K</span>
        </div>
        <div>
          <p style="margin:0;color:#fff;font-size:20px;font-weight:700;">Kibo Sushi 매출 리포트</p>
          <p style="margin:4px 0 0;color:rgba(255,255,255,.8);font-size:13px;">${p.storeName} · ${p.period}</p>
        </div>
      </div>
    </div>

    <!-- KPI Summary -->
    <div style="padding:24px 32px;">
      <h2 style="margin:0 0 16px;font-size:15px;font-weight:700;color:#111827;">핵심 지표 요약</h2>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;">
        <div style="background:#f3fdf5;border:1px solid #bbf7d0;border-radius:8px;padding:14px;">
          <p style="margin:0;font-size:11px;color:#6b7280;">총 매출</p>
          <p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#15803d;">${formatCAD(p.kpis.totalSales)}</p>
        </div>
        <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:14px;">
          <p style="margin:0;font-size:11px;color:#6b7280;">일평균 매출</p>
          <p style="margin:4px 0 0;font-size:18px;font-weight:700;color:#0369a1;">${formatCAD(p.kpis.avgDaily)}</p>
        </div>
        <div style="background:${p.kpis.cashDifference < 0 ? "#fef2f2" : "#f0fdf4"};border:1px solid ${p.kpis.cashDifference < 0 ? "#fecaca" : "#bbf7d0"};border-radius:8px;padding:14px;">
          <p style="margin:0;font-size:11px;color:#6b7280;">현금 차액</p>
          <p style="margin:4px 0 0;font-size:18px;font-weight:700;color:${p.kpis.cashDifference < 0 ? "#dc2626" : "#16a34a"};">
            ${p.kpis.cashDifference >= 0 ? "+" : ""}${formatCAD(p.kpis.cashDifference)}
          </p>
        </div>
      </div>
    </div>

    <!-- Sales Breakdown -->
    <div style="padding:0 32px 24px;">
      <h2 style="margin:0 0 12px;font-size:15px;font-weight:700;color:#111827;">결제 수단별 매출</h2>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#f9fafb;">
            <th style="padding:8px 12px;text-align:left;font-size:12px;color:#6b7280;font-weight:600;">항목</th>
            <th style="padding:8px 12px;text-align:right;font-size:12px;color:#6b7280;font-weight:600;">금액</th>
          </tr>
        </thead>
        <tbody>${breakdownRows}</tbody>
      </table>
    </div>

    <!-- Cash Flow -->
    <div style="padding:0 32px 24px;">
      <h2 style="margin:0 0 12px;font-size:15px;font-weight:700;color:#111827;">일별 현금 흐름 (최근 14일)</h2>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e5e7eb;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#f9fafb;">
            <th style="padding:6px 10px;text-align:left;font-size:11px;color:#6b7280;font-weight:600;">날짜</th>
            <th style="padding:6px 10px;text-align:right;font-size:11px;color:#6b7280;font-weight:600;">예상</th>
            <th style="padding:6px 10px;text-align:right;font-size:11px;color:#6b7280;font-weight:600;">실제</th>
            <th style="padding:6px 10px;text-align:right;font-size:11px;color:#6b7280;font-weight:600;">차액</th>
          </tr>
        </thead>
        <tbody>${cashRows}</tbody>
      </table>
    </div>

    ${p.holidayUpcoming ? `
    <!-- Upcoming Holiday -->
    <div style="padding:0 32px 24px;">
      <div style="background:#f3fdf5;border:1px solid #bbf7d0;border-radius:8px;padding:16px;">
        <p style="margin:0;font-size:12px;color:#6b7280;">다가오는 홀리데이</p>
        <p style="margin:4px 0 0;font-size:16px;font-weight:700;color:#15803d;">${p.holidayUpcoming.name}</p>
        <p style="margin:2px 0 0;font-size:13px;color:#6b7280;">${p.holidayUpcoming.date} (${p.holidayUpcoming.daysUntil}일 후)</p>
      </div>
    </div>` : ""}

    <!-- Footer -->
    <div style="padding:20px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;">
      <p style="margin:0;font-size:12px;color:#9ca3af;text-align:center;">
        Kibo Dashboard · 자동 생성 리포트 · ${new Date().toLocaleDateString("ko-KR")}
      </p>
    </div>
  </div>
</body>
</html>`;
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "RESEND_API_KEY 환경변수가 설정되지 않았습니다." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as ReportEmailPayload;

    if (!body.to || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.to)) {
      return NextResponse.json({ error: "유효하지 않은 이메일 주소입니다." }, { status: 400 });
    }

    const resend = new Resend(apiKey);
    const html = buildHtml(body);

    const { error } = await resend.emails.send({
      from: "Kibo Dashboard <onboarding@resend.dev>",
      to: body.to,
      subject: `Kibo Sushi 매출 리포트 · ${body.period}`,
      html,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: `${body.to}으로 리포트를 전송했습니다.` });
  } catch (err) {
    console.error("POST /api/v1/reports/email failed", err);
    return NextResponse.json({ error: "서버 오류가 발생했습니다." }, { status: 500 });
  }
}
