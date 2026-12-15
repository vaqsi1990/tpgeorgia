"use client";

import type { TourDestination } from "@/data/tour-destinations";
import type { BaseCurrency } from "@/lib/currency";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type CompareTourItem = {
  id: string;
  title: string;
  href: string;
  image: string;
  routeLabel: string;
  durationLabel: string;
  priceFrom: number;
  baseCurrency: BaseCurrency;
  minPeople: number;
  startTime?: string;
  destinations: TourDestination[];
  outline: string[];
  includes: string[];
};

const STORAGE_KEY = "tpgeorgia-compare-tours";
const CHANGE_EVENT = "tpgeorgia-compare-tours-change";
const MAX_COMPARE_ITEMS = 3;
const SERVER_ITEMS: CompareTourItem[] = [];

let cachedRaw: string | null = "__UNINITIALIZED__";
let cachedItems: CompareTourItem[] = SERVER_ITEMS;

function isValidCompareItem(value: unknown): value is CompareTourItem {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record.id === "string" &&
    record.id.trim().length > 0 &&
    typeof record.title === "string" &&
    record.title.trim().length > 0 &&
    typeof record.href === "string" &&
    typeof record.image === "string" &&
    typeof record.priceFrom === "number" &&
    (record.baseCurrency === "GEL" || record.baseCurrency === "EUR")
  );
}

function readItemsFromStorage(): CompareTourItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedItems;
    cachedRaw = raw;
    if (!raw) {
      cachedItems = SERVER_ITEMS;
      return cachedItems;
    }
    const parsed = JSON.parse(raw) as unknown;
    cachedItems = Array.isArray(parsed)
      ? parsed.filter(isValidCompareItem).slice(0, MAX_COMPARE_ITEMS)
      : SERVER_ITEMS;
    return cachedItems;
  } catch {
    return cachedItems;
  }
}

function writeItemsToStorage(items: CompareTourItem[]) {
  try {
    const sliced = items.slice(0, MAX_COMPARE_ITEMS);
    const serialized = JSON.stringify(sliced);
    cachedRaw = serialized;
    cachedItems = sliced;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage errors in restricted environments.
  }
}

function subscribeStorage(callback: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function getSnapshot(): CompareTourItem[] {
  return readItemsFromStorage();
}

function getServerSnapshot(): CompareTourItem[] {
  return SERVER_ITEMS;
}

type CompareToursContextValue = {
  items: CompareTourItem[];
  maxItems: number;
  toggleCompare: (item: CompareTourItem) => void;
  removeCompare: (id: string) => void;
  clearCompare: () => void;
  hasCompare: (id: string) => boolean;
  isModalOpen: boolean;
  setIsModalOpen: (open: boolean) => void;
};

const CompareToursContext = createContext<CompareToursContextValue>({
  items: [],
  maxItems: MAX_COMPARE_ITEMS,
  toggleCompare: () => {},
  removeCompare: () => {},
  clearCompare: () => {},
  hasCompare: () => false,
  isModalOpen: false,
  setIsModalOpen: () => {},
});

export function CompareToursProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(
    subscribeStorage,
    getSnapshot,
    getServerSnapshot,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toggleCompare = useCallback((item: CompareTourItem) => {
    const current = readItemsFromStorage();
    const exists = current.some((entry) => entry.id === item.id);
    if (exists) {
      writeItemsToStorage(current.filter((entry) => entry.id !== item.id));
      return;
    }
    if (current.length >= MAX_COMPARE_ITEMS) {
      // Replace the oldest entry so the user never hits a dead click.
      writeItemsToStorage([...current.slice(1), item]);
      return;
    }
    writeItemsToStorage([...current, item]);
  }, []);

  const removeCompare = useCallback((id: string) => {
    const current = readItemsFromStorage();
    writeItemsToStorage(current.filter((entry) => entry.id !== id));
  }, []);

  const clearCompare = useCallback(() => {
    writeItemsToStorage([]);
    setIsModalOpen(false);
  }, []);

  const hasCompare = useCallback(
    (id: string) => items.some((entry) => entry.id === id),
    [items],
  );

  const value = useMemo<CompareToursContextValue>(
    () => ({
      items,
      maxItems: MAX_COMPARE_ITEMS,
      toggleCompare,
      removeCompare,
      clearCompare,
      hasCompare,
      isModalOpen,
      setIsModalOpen,
    }),
    [
      items,
      toggleCompare,
      removeCompare,
      clearCompare,
      hasCompare,
      isModalOpen,
    ],
  );

  return (
    <CompareToursContext.Provider value={value}>
      {children}
    </CompareToursContext.Provider>
  );
}

export function useCompareTours(): CompareToursContextValue {
  return useContext(CompareToursContext);
}
