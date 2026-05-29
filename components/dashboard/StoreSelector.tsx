"use client";

import { Check, ChevronDown, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useStore,
  STORES,
  type StoreId,
  mapApiStoreIdToStoreId,
} from "@/store/useStore";
import { useWorkflow } from "@/contexts/workflow-context";
import { useStores } from "@/hooks/useStores";
import { cn } from "@/lib/utils";

export function StoreSelector() {
  const { selectedStoreId, setSelectedStore } = useStore();
  const { setSelectedStore: setWorkflowStore } = useWorkflow();
  const { stores } = useStores();

  const dynamicStores = stores.map((store) => {
    const mappedId = mapApiStoreIdToStoreId(store.id);
    const fallback = STORES.find((s) => s.id === mappedId);

    return {
      id: mappedId,
      name: store.name,
      location: fallback?.location ?? "-",
      apiStoreId: store.id,
    };
  });

  const options = [
    STORES[0],
    ...(dynamicStores.length > 0 ? dynamicStores : STORES.slice(1)),
  ];

  const selectedStore = options.find((s) => s.id === selectedStoreId);

  const handleStoreSelect = (storeId: StoreId) => {
    setSelectedStore(storeId);
    setWorkflowStore(storeId);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="min-w-[200px] justify-between">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-primary" />
            <span>{selectedStore?.name || "지점 선택"}</span>
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-[200px]">
        {options.map((store) => (
          <DropdownMenuItem
            key={store.id}
            onClick={() => handleStoreSelect(store.id)}
            className={cn(
              "flex items-center justify-between cursor-pointer",
              selectedStoreId === store.id && "bg-accent"
            )}
          >
            <div className="flex flex-col">
              <span className="font-medium">{store.name}</span>
              <span className="text-xs text-muted-foreground">
                {store.location}
              </span>
            </div>
            {selectedStoreId === store.id && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
