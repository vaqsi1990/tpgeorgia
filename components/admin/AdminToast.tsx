"use client";

import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type ToastVariant = "success" | "error" | "info";

type ToastItem = {
  id: string;
  variant: ToastVariant;
  message: string;
};

type ConfirmOptions = {
  title?: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
};

type ConfirmRequest = ConfirmOptions & {
  resolve: (accepted: boolean) => void;
};

type AdminToastContextValue = {
  toast: {
    success: (message: string) => void;
    error: (message: string) => void;
    info: (message: string) => void;
  };
  confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const AdminToastContext = createContext<AdminToastContextValue | null>(null);

export function useAdminToast(): AdminToastContextValue {
  const ctx = useContext(AdminToastContext);
  if (!ctx) {
    throw new Error("useAdminToast must be used within AdminToastProvider.");
  }
  return ctx;
}

export function AdminToastProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmRequest | null>(
    null,
  );
  const timersRef = useRef<Map<string, ReturnType<typeof setTimeout>>>(
    new Map(),
  );

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (variant: ToastVariant, message: string) => {
      const id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, variant, message }]);
      const timer = setTimeout(() => {
        timersRef.current.delete(id);
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
      timersRef.current.set(id, timer);
    },
    [],
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers.values()) {
        clearTimeout(timer);
      }
      timers.clear();
    };
  }, []);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setConfirmRequest((prev) => {
        if (prev) {
          prev.resolve(false);
        }
        return { ...options, resolve };
      });
    });
  }, []);

  const closeConfirm = useCallback((accepted: boolean) => {
    setConfirmRequest((prev) => {
      if (prev) {
        prev.resolve(accepted);
      }
      return null;
    });
  }, []);

  useEffect(() => {
    if (!confirmRequest) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeConfirm(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmRequest, closeConfirm]);

  const value = useMemo<AdminToastContextValue>(
    () => ({
      toast: {
        success: (message: string) => pushToast("success", message),
        error: (message: string) => pushToast("error", message),
        info: (message: string) => pushToast("info", message),
      },
      confirm,
    }),
    [pushToast, confirm],
  );

  return (
    <AdminToastContext.Provider value={value}>
      {children}

      {toasts.length > 0 ? (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-[80] flex w-full max-w-sm flex-col gap-2 pl-4 sm:pl-0"
        >
          {toasts.map((item) => {
            const styles =
              item.variant === "success"
                ? "border-green-200 bg-green-50 text-green-900"
                : item.variant === "error"
                  ? "border-red-200 bg-red-50 text-red-900"
                  : "border-black/15 bg-white text-black";
            const Icon =
              item.variant === "success"
                ? CheckCircle2
                : item.variant === "error"
                  ? AlertCircle
                  : Info;

            return (
              <div
                key={item.id}
                role="status"
                className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${styles}`}
              >
                <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
                <p className="min-w-0 flex-1 text-[15px] font-medium leading-snug">
                  {item.message}
                </p>
                <button
                  type="button"
                  onClick={() => dismissToast(item.id)}
                  aria-label="დახურვა"
                  className="rounded-lg p-1 opacity-70 transition-opacity hover:opacity-100"
                >
                  <X className="size-4" aria-hidden />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}

      {confirmRequest ? (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4"
          onClick={() => closeConfirm(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-confirm-title"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-black/10 bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2
              id="admin-confirm-title"
              className="font-afacad text-xl font-semibold text-black"
            >
              {confirmRequest.title ?? "დადასტურება"}
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-black/80 md:text-[16px]">
              {confirmRequest.message}
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => closeConfirm(false)}
                className="rounded-xl border border-black/15 bg-white px-4 py-2 text-[15px] font-medium text-black transition-colors hover:bg-black/5"
              >
                {confirmRequest.cancelLabel ?? "გაუქმება"}
              </button>
              <button
                type="button"
                onClick={() => closeConfirm(true)}
                className={`rounded-xl px-4 py-2 text-[15px] font-medium text-white transition-opacity hover:opacity-90 ${
                  confirmRequest.danger ? "bg-[#DC2626]" : "bg-[#0f4f4f]"
                }`}
              >
                {confirmRequest.confirmLabel ?? "დადასტურება"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </AdminToastContext.Provider>
  );
}
