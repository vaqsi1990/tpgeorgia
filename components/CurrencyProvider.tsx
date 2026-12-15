"use client";

import {
  DISPLAY_CURRENCIES,
  type DisplayCurrency,
} from "@/lib/currency";
import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "tpgeorgia-currency";
const CHANGE_EVENT = "tpgeorgia-currency-change";

type CurrencyContextValue = {
  currency: DisplayCurrency;
  setCurrency: (next: DisplayCurrency) => void;
};

const CurrencyContext = createContext<CurrencyContextValue>({
  currency: "NATIVE",
  setCurrency: () => {},
});

function isDisplayCurrency(value: string | null): value is DisplayCurrency {
  return (
    value !== null &&
    (DISPLAY_CURRENCIES as readonly string[]).includes(value)
  );
}

function subscribe(callback: () => void): () => void {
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

function getSnapshot(): DisplayCurrency {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isDisplayCurrency(raw) ? raw : "NATIVE";
  } catch {
    return "NATIVE";
  }
}

function getServerSnapshot(): DisplayCurrency {
  return "NATIVE";
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const currency = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setCurrency = useCallback((next: DisplayCurrency) => {
    try {
      if (next === "NATIVE") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, next);
      }
      window.dispatchEvent(new Event(CHANGE_EVENT));
    } catch {
      // Ignore storage errors in restricted environments.
    }
  }, []);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency(): CurrencyContextValue {
  return useContext(CurrencyContext);
}
