import { create } from "zustand";
import { persist } from "zustand/middleware";

export type StoreId = "all" | "store1" | "store2";

export interface Store {
  id: StoreId;
  name: string;
  location: string;
}

export const STORES: Store[] = [
  { id: "all", name: "전체 지점", location: "All Locations" },
  { id: "store1", name: "Kibo Sushi 1호점", location: "Downtown" },
  { id: "store2", name: "Kibo Sushi 2호점", location: "Uptown" },
];

interface GlobalState {
  selectedStoreId: StoreId;
  theme: "light" | "dark";
  sidebarCollapsed: boolean;
}

interface GlobalActions {
  setSelectedStore: (storeId: StoreId) => void;
  toggleTheme: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

type GlobalStore = GlobalState & GlobalActions;

export const useStore = create<GlobalStore>()(
  persist(
    (set) => ({
      selectedStoreId: "all",
      theme: "light",
      sidebarCollapsed: false,

      setSelectedStore: (storeId) => set({ selectedStoreId: storeId }),

      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),

      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
    }),
    {
      name: "kibo-dashboard-storage",
      partialize: (state) => ({
        selectedStoreId: state.selectedStoreId,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
    }
  )
);

export const getStoreById = (id: StoreId): Store | undefined => {
  return STORES.find((store) => store.id === id);
};
