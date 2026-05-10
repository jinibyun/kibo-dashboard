"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, Loader2, X, FileText, TrendingUp, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useWorkflow } from "@/contexts/workflow-context";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const quickActions = [
  {
    label: "이번 주 분석 리포트",
    prompt: "이번 주 매출 분석 리포트를 생성해주세요.",
    icon: FileText,
  },
  {
    label: "매출 추세 분석",
    prompt: "최근 한 달간 매출 추세를 분석해주세요.",
    icon: TrendingUp,
  },
  {
    label: "이상 징후 감지",
    prompt: "최근 매출 데이터에서 이상 징후가 있는지 확인해주세요.",
    icon: AlertTriangle,
  },
];

// Mock AI responses
const mockAIResponses: Record<string, string> = {
  "이번 주 매출 분석 리포트를 생성해주세요.": `📊 **이번 주 매출 분석 리포트**

**기간:** 2024년 5월 1일 ~ 5월 7일

**총 매출:** ₩15,400,000
- 전주 대비: **+7.3%** 증가

**주요 인사이트:**
1. 💰 **최고 매출일:** 토요일 (₩3,200,000)
2. 📈 **성장 채널:** Uber Eats (+12.5%)
3. 💳 **결제 비율:** 카드 62% / 현금 18% / 배달앱 20%

**권장 사항:**
- 주말 피크 타임에 인력 추가 배치 검토
- 배달앱 프로모션 지속 권장`,

  "최근 한 달간 매출 추세를 분석해주세요.": `📈 **월간 매출 추세 분석**

**분석 기간:** 최근 30일

**전체 트렌드:** 상승세 📈
- 월 초 대비 월 말 매출 **+15.2%** 증가

**주차별 성과:**
- 1주차: ₩14,200,000
- 2주차: ₩14,800,000 (+4.2%)
- 3주차: ₩15,100,000 (+2.0%)
- 4주차: ₩15,400,000 (+2.0%)

**성장 요인:**
- 신메뉴 출시 효과
- 배달앱 리뷰 점수 상승 (4.2 → 4.5)`,

  "최근 매출 데이터에서 이상 징후가 있는지 확인해주세요.": `⚠️ **이상 징후 감지 리포트**

**감지된 항목: 2건**

1. **현금 차액 발생** 🔴
   - 일자: 5월 3일
   - 예상: ₩450,000 / 실제: ₩430,000
   - 차액: -₩20,000 (-4.4%)
   
2. **비정상 매출 패턴** 🟡
   - 일자: 5월 5일 (월요일)
   - 평소 월요일 대비 **+35%** 높은 매출
   - 원인 확인 필요 (특별 이벤트?)

**권장 조치:**
- 5월 3일 현금 마감 기록 재확인
- 5월 5일 특이사항 매니저 확인`,
};

export function AiWidget() {
  const { isAiWidgetOpen, closeAiWidget } = useWorkflow();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (prompt?: string) => {
    const messageContent = prompt || input;
    if (!messageContent.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageContent,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse =
        mockAIResponses[messageContent] ||
        `죄송합니다. "${messageContent}"에 대한 분석을 수행하고 있습니다. 잠시 후 다시 시도해주세요.`;

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: aiResponse,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  return (
    <Sheet open={isAiWidgetOpen} onOpenChange={closeAiWidget}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b">
          <SheetTitle className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
              <Bot className="h-5 w-5 text-primary-foreground" />
            </div>
            AI 매출 분석 비서
          </SheetTitle>
          <SheetDescription>
            매출 데이터 분석 및 인사이트를 제공합니다.
          </SheetDescription>
        </SheetHeader>

        <ScrollArea className="flex-1 px-6 py-4">
          {messages.length === 0 ? (
            <div className="space-y-4">
              <div className="text-center py-8">
                <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">무엇을 도와드릴까요?</h3>
                <p className="text-sm text-muted-foreground">
                  아래 빠른 실행 버튼을 클릭하거나 질문을 입력하세요.
                </p>
              </div>

              <div className="space-y-2">
                {quickActions.map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    className="w-full justify-start h-auto py-3"
                    onClick={() => handleSend(action.prompt)}
                  >
                    <action.icon className="h-4 w-4 mr-3 text-primary" />
                    <span>{action.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <Card
                    className={cn(
                      "max-w-[85%]",
                      message.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <CardContent className="p-3">
                      <div
                        className={cn(
                          "text-sm whitespace-pre-wrap",
                          message.role === "assistant" && "prose prose-sm dark:prose-invert"
                        )}
                      >
                        {message.content}
                      </div>
                      <p
                        className={cn(
                          "text-xs mt-2 opacity-70",
                          message.role === "user"
                            ? "text-primary-foreground"
                            : "text-muted-foreground"
                        )}
                      >
                        {message.timestamp.toLocaleTimeString("ko-KR", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </CardContent>
                  </Card>
                </div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <Card className="bg-muted">
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span className="text-sm">분석 중...</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="border-t px-6 py-4">
          <div className="flex gap-2">
            <Input
              placeholder="질문을 입력하세요..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isLoading}
            />
            <Button
              size="icon"
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
