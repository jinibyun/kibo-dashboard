"use client";

import { useState, useRef, useEffect } from "react";
import {
  Send,
  Bot,
  MapPin,
  Clock,
  Phone,
  UtensilsCrossed,
  Star,
  Info,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// ─── Constants ────────────────────────────────────────────────────────────────

const WEBHOOK_URL = "https://n8n.kbusiness.ca/webhook/kibochat";

const QUICK_PROMPTS = ["영업시간", "메뉴 추천", "위치/주소", "예약 문의", "주차 안내"];

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMessage {
  id: number;
  role: "user" | "bot";
  text: string;
  time: string;
  isError?: boolean;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function now() {
  return new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
}

function generateSessionId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// n8n responses can come in many shapes — normalize to string
function extractText(data: unknown): string {
  if (typeof data === "string") return data;
  if (Array.isArray(data) && data.length > 0) return extractText(data[0]);
  if (data !== null && typeof data === "object") {
    const obj = data as Record<string, unknown>;
    const value = obj.output ?? obj.response ?? obj.text ?? obj.message ?? obj.content;
    if (value !== undefined) return extractText(value);
  }
  return JSON.stringify(data);
}

function makeGreeting(): ChatMessage {
  return {
    id: 0,
    role: "bot",
    text: "안녕하세요! Kibo Sushi 안내 챗봇입니다 🍣\n영업시간, 메뉴, 위치, 예약 등 무엇이든 편하게 물어보세요.",
    time: now(),
  };
}

// ─── Static info ──────────────────────────────────────────────────────────────

const INFO_CARDS = [
  {
    icon: Clock,
    title: "영업 시간",
    lines: ["월~금  11:00 AM – 9:30 PM", "토  11:30 AM – 10:00 PM", "일  12:00 PM – 9:00 PM"],
  },
  {
    icon: MapPin,
    title: "위치",
    lines: ["Finch Ave W, North York", "Toronto, ON", "Finch West역 도보 5분"],
  },
  {
    icon: Phone,
    title: "연락처",
    lines: ["(416) 000-0000", "info@kibosushi.ca"],
  },
  {
    icon: Star,
    title: "추천 메뉴",
    lines: ["오마카세 세트", "Dragon Roll / Rainbow Roll", "런치 스페셜 ($12~)"],
  },
];

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [makeGreeting()]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const sessionId = useRef(generateSessionId());

  // Smooth-scroll to bottom when messages update or loading state toggles
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(text?: string) {
    const trimmed = (text ?? input).trim();
    if (!trimmed || isLoading) return;

    const userMsg: ChatMessage = {
      id: nextId.current++,
      role: "user",
      text: trimmed,
      time: now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionId.current,
          chatInput: trimmed,
        }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data: unknown = await res.json();
      const botText = extractText(data);

      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "bot", text: botText, time: now() },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId.current++,
          role: "bot",
          text: "죄송합니다, 현재 응답을 받지 못했습니다.\n잠시 후 다시 시도해 주세요.",
          time: now(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function resetChat() {
    setMessages([makeGreeting()]);
    nextId.current = 1;
    sessionId.current = generateSessionId();
    setInput("");
    inputRef.current?.focus();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  }

  const canSend = input.trim().length > 0 && !isLoading;

  return (
    <div className="min-h-screen bg-background flex flex-col">

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/60">
        <div className="flex h-16 items-center gap-3 px-6">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center shrink-0">
            <span className="text-primary-foreground font-bold text-sm">K</span>
          </div>
          <div>
            <p className="font-semibold text-base leading-tight">Kibo Sushi</p>
            <p className="text-xs text-muted-foreground leading-tight">Finch – Toronto, ON</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 dark:bg-green-900/40 px-2.5 py-0.5 text-xs font-medium text-green-700 dark:text-green-300">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
              영업 중
            </span>
          </div>
        </div>
      </header>

      {/* ── Main ──────────────────────────────────────────────────────── */}
      <main className="flex-1 p-4 md:p-8">
        <div className="mx-auto max-w-6xl grid grid-cols-1 md:grid-cols-[1fr_420px] gap-6 items-start">

          {/* ── Left: Restaurant info ───────────────────────────────────── */}
          <div className="space-y-6">

            {/* Hero */}
            <Card>
              <CardContent className="pt-6 pb-6">
                <div className="flex items-start gap-4">
                  <div className="h-14 w-14 rounded-xl bg-primary flex items-center justify-center shrink-0">
                    <UtensilsCrossed className="h-7 w-7 text-primary-foreground" />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold tracking-tight">Kibo Sushi</h1>
                    <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                      신선한 재료와 정성으로 만드는 일본 정통 스시 레스토랑.
                      <br />
                      Toronto Finch 지역에서 여러분을 기다립니다.
                    </p>
                    <div className="flex items-center gap-1 mt-2">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <Star
                          key={i}
                          className={cn(
                            "h-4 w-4",
                            i <= 4
                              ? "fill-amber-400 text-amber-400"
                              : "fill-amber-200 text-amber-200"
                          )}
                        />
                      ))}
                      <span className="text-xs text-muted-foreground ml-1">4.0 · Google 리뷰</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Info grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {INFO_CARDS.map(({ icon: Icon, title, lines }) => (
                <Card key={title}>
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                      <Icon className="h-4 w-4 text-primary" />
                      {title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4">
                    <ul className="space-y-0.5">
                      {lines.map((line) => (
                        <li key={line} className="text-sm text-muted-foreground">
                          {line}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Notice */}
            <Card className="border-dashed">
              <CardContent className="flex items-start gap-3 pt-4 pb-4">
                <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed">
                  표시된 정보는 참고용이며 실제 영업 상황에 따라 변경될 수 있습니다.
                  정확한 정보 확인은 전화 또는 오른쪽 챗봇을 이용해 주세요.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* ── Right: Chatbot ─────────────────────────────────────────── */}
          <div className="md:sticky md:top-24">
            <Card
              className="flex flex-col overflow-hidden border shadow-md"
              style={{ height: "620px" }}
            >
              {/* Chat header */}
              <div className="flex items-center justify-between border-b border-border px-4 py-3 shrink-0 bg-card">
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <Bot className="h-5 w-5 text-primary" />
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-card" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">Kibo 안내 챗봇</p>
                    <p className={cn("text-xs transition-colors", isLoading ? "text-primary" : "text-muted-foreground")}>
                      {isLoading ? "응답 중…" : "온라인"}
                    </p>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 text-muted-foreground hover:text-foreground"
                  title="대화 초기화"
                  onClick={resetChat}
                  disabled={isLoading}
                >
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>

              {/* ── Messages (scrollable) ── */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto px-4 py-5"
              >
                <div className="space-y-5">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        "flex flex-col gap-1",
                        msg.role === "user" ? "items-end" : "items-start"
                      )}
                    >
                      {/* Bot label */}
                      {msg.role === "bot" && (
                        <div className="flex items-center gap-1.5 mb-0.5 px-1">
                          <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                            {msg.isError
                              ? <AlertCircle className="h-3 w-3 text-destructive" />
                              : <Bot className="h-3 w-3 text-primary" />
                            }
                          </div>
                          <span className="text-[10px] font-medium text-muted-foreground">Kibo</span>
                        </div>
                      )}

                      {/* Bubble */}
                      <div
                        className={cn(
                          "max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words",
                          msg.role === "user"
                            ? "bg-primary text-primary-foreground rounded-tr-sm"
                            : msg.isError
                              ? "bg-destructive/10 text-destructive border border-destructive/20 rounded-tl-sm"
                              : "bg-muted text-foreground rounded-tl-sm"
                        )}
                      >
                        {msg.text}
                      </div>

                      {/* Timestamp */}
                      <span className="text-[10px] text-muted-foreground px-1">
                        {msg.time}
                      </span>
                    </div>
                  ))}

                  {/* Typing indicator */}
                  {isLoading && (
                    <div className="flex flex-col items-start gap-1">
                      <div className="flex items-center gap-1.5 mb-0.5 px-1">
                        <div className="h-5 w-5 rounded-full bg-primary/10 flex items-center justify-center">
                          <Bot className="h-3 w-3 text-primary" />
                        </div>
                        <span className="text-[10px] font-medium text-muted-foreground">Kibo</span>
                      </div>
                      <div className="bg-muted rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:-0.32s]" />
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce [animation-delay:-0.16s]" />
                        <span className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-bounce" />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* ── Quick prompts (horizontal, scrollbar hidden) ── */}
              <div className="border-t border-border bg-muted/30 px-3 py-2 flex gap-1.5 overflow-x-auto shrink-0 no-scrollbar">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    onClick={() => void sendMessage(q)}
                    disabled={isLoading}
                    className="shrink-0 rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    {q}
                  </button>
                ))}
              </div>

              {/* ── Input bar ── */}
              <div className="border-t border-border px-3 py-3 flex items-center gap-2 shrink-0 bg-card">
                <Input
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder={isLoading ? "응답을 기다리는 중…" : "궁금한 점을 입력하세요…"}
                  className="flex-1 text-sm h-9 bg-muted/40 border-transparent focus-visible:border-border focus-visible:bg-background transition-colors"
                  disabled={isLoading}
                  maxLength={500}
                  autoComplete="off"
                />
                <Button
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() => void sendMessage()}
                  disabled={!canSend}
                  aria-label="메시지 보내기"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────────────────── */}
      <footer className="border-t border-border py-4 px-6 text-center">
        <p className="text-xs text-muted-foreground">
          © 2025 Kibo Sushi · Finch Ave W, Toronto, ON ·{" "}
          <a href="tel:+14160000000" className="hover:text-foreground transition-colors">
            (416) 000-0000
          </a>
        </p>
      </footer>
    </div>
  );
}
