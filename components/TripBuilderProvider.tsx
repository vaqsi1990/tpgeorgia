"use client";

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

export type TripBuilderItemType = "tour" | "excursion" | "transfer" | "experience";

export type TripBuilderItem = {
  id: string;
  type: TripBuilderItemType;
  title: string;
  href: string;
  priceFrom: number;
  baseCurrency: BaseCurrency;
  subtitle?: string;
  meta?: string;
};

type StoredTripState = {
  items: TripBuilderItem[];
  travelers: number;
};

const STORAGE_KEY = "tpgeorgia-trip-builder";
const CHANGE_EVENT = "tpgeorgia-trip-builder-change";
const URL_EVENT = "tpgeorgia-trip-builder-url";
const SERVER_SNAPSHOT: StoredTripState = { items: [], travelers: 2 };
const EMPTY_SHARED: TripBuilderItem[] = [];

let cachedRaw: string | null = "__UNINITIALIZED__";
let cachedState: StoredTripState = SERVER_SNAPSHOT;
let cachedSearch: string = "__UNINITIALIZED__";
let cachedShared: TripBuilderItem[] = EMPTY_SHARED;
let dismissedShareParam: string | null = null;

function clampTravelers(n: unknown): number {
  const num = typeof n === "number" ? n : Number(n);
  if (!Number.isFinite(num)) return 2;
  return Math.min(20, Math.max(1, Math.round(num)));
}

function isValidItem(item: unknown): item is TripBuilderItem {
  if (!item || typeof item !== "object") return false;
  const record = item as Record<string, unknown>;
  const type = record.type;
  if (
    type !== "tour" &&
    type !== "excursion" &&
    type !== "transfer" &&
    type !== "experience"
  ) {
    return false;
  }
  return (
    typeof record.id === "string" &&
    record.id.trim().length > 0 &&
    typeof record.title === "string" &&
    record.title.trim().length > 0 &&
    typeof record.href === "string" &&
    record.href.startsWith("/") &&
    typeof record.priceFrom === "number" &&
    Number.isFinite(record.priceFrom) &&
    record.priceFrom >= 0 &&
    (record.baseCurrency === "GEL" || record.baseCurrency === "EUR")
  );
}

function readStateFromStorage(): StoredTripState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedState;
    cachedRaw = raw;
    if (!raw) {
      cachedState = SERVER_SNAPSHOT;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<StoredTripState>;
    const items = Array.isArray(parsed.items)
      ? parsed.items.filter(isValidItem).slice(0, 15)
      : [];
    cachedState = {
      items,
      travelers: clampTravelers(parsed.travelers),
    };
    return cachedState;
  } catch {
    return cachedState;
  }
}

function writeStateToStorage(next: StoredTripState) {
  try {
    const normalized: StoredTripState = {
      items: next.items.slice(0, 15),
      travelers: clampTravelers(next.travelers),
    };
    const serialized = JSON.stringify(normalized);
    cachedRaw = serialized;
    cachedState = normalized;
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

function getStorageSnapshot(): StoredTripState {
  return readStateFromStorage();
}

function getServerStorageSnapshot(): StoredTripState {
  return SERVER_SNAPSHOT;
}

function decodeSharedTrip(encoded: string): TripBuilderItem[] {
  try {
    const base64 = encoded.replaceAll("-", "+").replaceAll("_", "/");
    const padLength = (4 - (base64.length % 4)) % 4;
    const padded = base64 + "=".repeat(padLength);
    const binary = window.atob(padded);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_SHARED;
    const valid = parsed.filter(isValidItem).slice(0, 12);
    return valid.length > 0 ? valid : EMPTY_SHARED;
  } catch {
    return EMPTY_SHARED;
  }
}

function subscribeUrl(callback: () => void): () => void {
  window.addEventListener("popstate", callback);
  window.addEventListener(URL_EVENT, callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener(URL_EVENT, callback);
  };
}

function getSharedSnapshot(): TripBuilderItem[] {
  const search = window.location.search;
  const cacheKey = `${search}|${dismissedShareParam ?? ""}`;
  if (cacheKey === cachedSearch) return cachedShared;
  cachedSearch = cacheKey;
  if (!search) {
    cachedShared = EMPTY_SHARED;
    return cachedShared;
  }
  const param = new URLSearchParams(search).get("trip");
  if (!param || param === dismissedShareParam) {
    cachedShared = EMPTY_SHARED;
    return cachedShared;
  }
  cachedShared = decodeSharedTrip(param);
  return cachedShared;
}

function getServerSharedSnapshot(): TripBuilderItem[] {
  return EMPTY_SHARED;
}

type TripBuilderContextValue = {
  items: TripBuilderItem[];
  travelers: number;
  setTravelers: (count: number) => void;
  addItem: (item: TripBuilderItem) => void;
  removeItem: (type: TripBuilderItemType, id: string) => void;
  toggleItem: (item: TripBuilderItem) => void;
  hasItem: (type: TripBuilderItemType, id: string) => boolean;
  clearItems: () => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  buildShareUrl: () => string;
  sharedItems: TripBuilderItem[];
  importSharedTrip: () => void;
  dismissSharedTrip: () => void;
};

const TripBuilderContext = createContext<TripBuilderContextValue>({
  items: [],
  travelers: 2,
  setTravelers: () => {},
  addItem: () => {},
  removeItem: () => {},
  toggleItem: () => {},
  hasItem: () => false,
  clearItems: () => {},
  isOpen: false,
  setIsOpen: () => {},
  buildShareUrl: () => "",
  sharedItems: [],
  importSharedTrip: () => {},
  dismissSharedTrip: () => {},
});

export function TripBuilderProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    subscribeStorage,
    getStorageSnapshot,
    getServerStorageSnapshot,
  );
  const sharedItems = useSyncExternalStore(
    subscribeUrl,
    getSharedSnapshot,
    getServerSharedSnapshot,
  );
  const [isOpen, setIsOpen] = useState(false);

  const setTravelers = useCallback((count: number) => {
    const current = readStateFromStorage();
    writeStateToStorage({
      ...current,
      travelers: clampTravelers(count),
    });
  }, []);

  const addItem = useCallback((item: TripBuilderItem) => {
    const current = readStateFromStorage();
    const exists = current.items.some(
      (entry) => entry.type === item.type && entry.id === item.id,
    );
    const nextItems = exists
      ? current.items.map((entry) =>
          entry.type === item.type && entry.id === item.id ? item : entry,
        )
      : [...current.items, item];
    writeStateToStorage({ ...current, items: nextItems });
  }, []);

  const removeItem = useCallback((type: TripBuilderItemType, id: string) => {
    const current = readStateFromStorage();
    writeStateToStorage({
      ...current,
      items: current.items.filter(
        (entry) => !(entry.type === type && entry.id === id),
      ),
    });
  }, []);

  const toggleItem = useCallback((item: TripBuilderItem) => {
    const current = readStateFromStorage();
    const exists = current.items.some(
      (entry) => entry.type === item.type && entry.id === item.id,
    );
    const nextItems = exists
      ? current.items.filter(
          (entry) => !(entry.type === item.type && entry.id === item.id),
        )
      : [...current.items, item];
    writeStateToStorage({ ...current, items: nextItems });
  }, []);

  const hasItem = useCallback(
    (type: TripBuilderItemType, id: string) =>
      state.items.some((entry) => entry.type === type && entry.id === id),
    [state.items],
  );

  const clearItems = useCallback(() => {
    const current = readStateFromStorage();
    writeStateToStorage({ ...current, items: [] });
  }, []);

  const buildShareUrl = useCallback(() => {
    if (typeof window === "undefined") return "";
    const json = JSON.stringify(state.items);
    const bytes = new TextEncoder().encode(json);
    let binary = "";
    for (const byte of bytes) {
      binary += String.fromCharCode(byte);
    }
    const base64url = window
      .btoa(binary)
      .replaceAll("+", "-")
      .replaceAll("/", "_")
      .replaceAll("=", "");
    const url = new URL(window.location.href);
    url.searchParams.set("trip", base64url);
    return url.toString();
  }, [state.items]);

  const dismissSharedTrip = useCallback(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    const currentParam = url.searchParams.get("trip");
    if (currentParam) {
      dismissedShareParam = currentParam;
      url.searchParams.delete("trip");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      window.dispatchEvent(new Event(URL_EVENT));
    }
  }, []);

  const importSharedTrip = useCallback(() => {
    if (sharedItems.length === 0) return;
    const current = readStateFromStorage();
    const merged = [...current.items];
    for (const item of sharedItems) {
      if (!merged.some((existing) => existing.type === item.type && existing.id === item.id)) {
        merged.push(item);
      }
    }
    writeStateToStorage({ ...current, items: merged });
    dismissSharedTrip();
    setIsOpen(true);
  }, [sharedItems, dismissSharedTrip]);

  const value = useMemo<TripBuilderContextValue>(
    () => ({
      items: state.items,
      travelers: state.travelers,
      setTravelers,
      addItem,
      removeItem,
      toggleItem,
      hasItem,
      clearItems,
      isOpen,
      setIsOpen,
      buildShareUrl,
      sharedItems,
      importSharedTrip,
      dismissSharedTrip,
    }),
    [
      state.items,
      state.travelers,
      setTravelers,
      addItem,
      removeItem,
      toggleItem,
      hasItem,
      clearItems,
      isOpen,
      buildShareUrl,
      sharedItems,
      importSharedTrip,
      dismissSharedTrip,
    ],
  );

  return (
    <TripBuilderContext.Provider value={value}>
      {children}
    </TripBuilderContext.Provider>
  );
}

export function useTripBuilder(): TripBuilderContextValue {
  return useContext(TripBuilderContext);
}
