"use client";

import React, { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { StoreId } from "@/store/useStore";

export interface SalesEntry {
  id: string;
  date: string;
  storeId: StoreId;
  instore: number;
  card: number;
  cash: number;
  uberEats: number;
  doorDash: number;
  cashAndCarry: number;
  tips: number;
  actualClosingCash: number;
  grossTotal: number;
  netTotal: number;
}

export interface WorkflowState {
  selectedStore: StoreId;
  isDataEntryOpen: boolean;
  isAiWidgetOpen: boolean;
  salesDisplayMode: "gross" | "net";
  dateRange: {
    start: Date;
    end: Date;
  };
  isLoading: boolean;
  refreshKey: number;
}

interface WorkflowContextType extends WorkflowState {
  setSelectedStore: (store: StoreId) => void;
  openDataEntry: () => void;
  closeDataEntry: () => void;
  openAiWidget: () => void;
  closeAiWidget: () => void;
  toggleSalesDisplayMode: () => void;
  setDateRange: (start: Date, end: Date) => void;
  setIsLoading: (loading: boolean) => void;
  triggerRefresh: () => void;
}

const WorkflowContext = createContext<WorkflowContextType | undefined>(undefined);

const getDefaultDateRange = () => {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - 30);
  return { start, end };
};

export function WorkflowProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WorkflowState>({
    selectedStore: "all",
    isDataEntryOpen: false,
    isAiWidgetOpen: false,
    salesDisplayMode: "gross",
    dateRange: getDefaultDateRange(),
    isLoading: false,
    refreshKey: 0,
  });

  const setSelectedStore = useCallback((store: StoreId) => {
    setState((prev) => ({ ...prev, selectedStore: store }));
  }, []);

  const openDataEntry = useCallback(() => {
    setState((prev) => ({ ...prev, isDataEntryOpen: true }));
  }, []);

  const closeDataEntry = useCallback(() => {
    setState((prev) => ({ ...prev, isDataEntryOpen: false }));
  }, []);

  const openAiWidget = useCallback(() => {
    setState((prev) => ({ ...prev, isAiWidgetOpen: true }));
  }, []);

  const closeAiWidget = useCallback(() => {
    setState((prev) => ({ ...prev, isAiWidgetOpen: false }));
  }, []);

  const toggleSalesDisplayMode = useCallback(() => {
    setState((prev) => ({
      ...prev,
      salesDisplayMode: prev.salesDisplayMode === "gross" ? "net" : "gross",
    }));
  }, []);

  const setDateRange = useCallback((start: Date, end: Date) => {
    setState((prev) => ({ ...prev, dateRange: { start, end } }));
  }, []);

  const setIsLoading = useCallback((loading: boolean) => {
    setState((prev) => ({ ...prev, isLoading: loading }));
  }, []);

  const triggerRefresh = useCallback(() => {
    setState((prev) => ({ ...prev, refreshKey: prev.refreshKey + 1 }));
  }, []);

  return (
    <WorkflowContext.Provider
      value={{
        ...state,
        setSelectedStore,
        openDataEntry,
        closeDataEntry,
        openAiWidget,
        closeAiWidget,
        toggleSalesDisplayMode,
        setDateRange,
        setIsLoading,
        triggerRefresh,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}

export function useWorkflow() {
  const context = useContext(WorkflowContext);
  if (context === undefined) {
    throw new Error("useWorkflow must be used within a WorkflowProvider");
  }
  return context;
}
