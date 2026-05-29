"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";
import { ko } from "date-fns/locale";
import { CalendarIcon, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { createSales } from "@/lib/api/sales";
import { useWorkflow } from "@/contexts/workflow-context";
import { STORES, mapStoreIdToApiStoreId, type StoreId } from "@/store/useStore";
import { cn } from "@/lib/utils";
import { useState } from "react";

const formSchema = z.object({
  date: z.date({
    required_error: "날짜를 선택해주세요.",
  }),
  storeId: z.string({
    required_error: "지점을 선택해주세요.",
  }),
  cardSales: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
  cashSales: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
  uberEatsSales: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
  doorDashSales: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
  cashAndCarrySales: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
  tips: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
  actualClosingCash: z.coerce
    .number()
    .min(0, "0 이상의 값을 입력해주세요.")
    .default(0),
});

type FormData = z.infer<typeof formSchema>;

export function DailySalesForm() {
  const { isDataEntryOpen, closeDataEntry, selectedStore, triggerRefresh } = useWorkflow();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      date: new Date(),
      storeId: "",
      cardSales: 0,
      cashSales: 0,
      uberEatsSales: 0,
      doorDashSales: 0,
      cashAndCarrySales: 0,
      tips: 0,
      actualClosingCash: 0,
    },
  });

  const onSubmit = (data: FormData) => {
    const submit = async () => {
      setSubmitError(null);
      const apiStoreId = mapStoreIdToApiStoreId(data.storeId as StoreId);
      if (!apiStoreId) {
        form.setError("storeId", {
          type: "manual",
          message: "유효한 지점을 선택해주세요.",
        });
        return;
      }

      try {
        await createSales({
          store_id: apiStoreId,
          date: format(data.date, "yyyy-MM-dd"),
          instore_payment: 0,
          card_payment: data.cardSales,
          card_tip: data.tips,
          cash_payment: data.cashSales,
          uber_eats: data.uberEatsSales,
          door_dash: data.doorDashSales,
          cash_and_carry: data.cashAndCarrySales,
          actual_closing_cash: data.actualClosingCash,
        });

        triggerRefresh();
        closeDataEntry();
        form.reset();
      } catch (err) {
        setSubmitError(
          err instanceof Error ? err.message : "매출 저장에 실패했습니다."
        );
      }
    };

    void submit();
  };

  const watchedValues = form.watch();
  const totalSales =
    (watchedValues.cardSales || 0) +
    (watchedValues.cashSales || 0) +
    (watchedValues.uberEatsSales || 0) +
    (watchedValues.doorDashSales || 0) +
    (watchedValues.cashAndCarrySales || 0);

  return (
    <Sheet open={isDataEntryOpen} onOpenChange={closeDataEntry}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <CalendarIcon className="h-5 w-5 text-primary" />
            일일 매출 입력
          </SheetTitle>
          <SheetDescription>
            오늘의 매출 데이터를 입력해주세요. 모든 금액은 원(₩) 단위입니다.
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="space-y-6 mt-6"
          >
            {/* Date & Store Selection */}
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>기준일</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP", { locale: ko })
                            ) : (
                              <span>날짜 선택</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date > new Date() || date < new Date("2020-01-01")
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="storeId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>지점</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                        defaultValue={field.value || (selectedStore === "all" ? "" : selectedStore)}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="지점 선택" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {STORES.filter((s) => s.id !== "all").map((store) => (
                          <SelectItem key={store.id} value={store.id}>
                            {store.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Sales Inputs */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                결제 수단별 매출
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="cardSales"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>카드 결제</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cashSales"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>현금 결제</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="uberEatsSales"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Uber Eats</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="doorDashSales"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Door Dash</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cashAndCarrySales"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cash & Carry</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="tips"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>팁</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="0"
                          {...field}
                          className="text-right"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Actual Closing Cash */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                마감 현금
              </h3>

              <FormField
                control={form.control}
                name="actualClosingCash"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>실제 마감 현금</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        className="text-right"
                      />
                    </FormControl>
                    <FormDescription>
                      금고에 집계된 실제 현금 금액을 입력하세요.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Total Summary */}
            <div className="rounded-lg bg-muted p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">총 매출</span>
                <span className="text-xl font-bold text-primary">
                  {new Intl.NumberFormat("ko-KR", {
                    style: "currency",
                    currency: "KRW",
                    maximumFractionDigits: 0,
                  }).format(totalSales)}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => {
                  closeDataEntry();
                  form.reset();
                }}
              >
                <X className="mr-2 h-4 w-4" />
                취소
              </Button>
              <Button type="submit" className="flex-1">
                <Save className="mr-2 h-4 w-4" />
                저장
              </Button>
            </div>
            {submitError && <p className="text-sm text-red-600">{submitError}</p>}
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
