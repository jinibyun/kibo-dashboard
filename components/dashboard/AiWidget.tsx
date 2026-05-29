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
import { useAiAnalyze } from "@/hooks/useAiAnalyze";
import { mapStoreIdToApiStoreId } from "@/store/useStore";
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

export function AiWidget() {
  const { isAiWidgetOpen, closeAiWidget, selectedStore, dateRange } = useWorkflow();
  const { runAnalyze, isLoading, error } = useAiAnalyze();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");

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

    try {
      const apiStoreId = mapStoreIdToApiStoreId(selectedStore) ?? 1;
      const insight = await runAnalyze({
        storeId: apiStoreId,
        start: dateRange.start.toISOString().split("T")[0],
        end: dateRange.end.toISOString().split("T")[0],
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: insight,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "요청을 처리하지 못했습니다. 잠시 후 다시 시도해주세요.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    }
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
            <>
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
              {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
            </>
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
