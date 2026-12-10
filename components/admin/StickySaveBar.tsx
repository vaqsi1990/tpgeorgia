"use client";

import Link from "next/link";
import { useEffect } from "react";

export function useUnsavedChangesWarning(isDirty: boolean) {
  useEffect(() => {
    if (!isDirty) return;

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isDirty]);
}

type StickySaveBarProps = {
  saving: boolean;
  isDirty: boolean;
  submitLabel: string;
  cancelHref: string;
  error?: string;
};

export default function StickySaveBar({
  saving,
  isDirty,
  submitLabel,
  cancelHref,
  error,
}: StickySaveBarProps) {
  return (
    <div className="sticky bottom-3 z-30 space-y-2 rounded-2xl border border-black/15 bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
      {error ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-red-700">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {isDirty ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-[13px] font-medium text-amber-900">
              <span className="size-1.5 rounded-full bg-amber-600" aria-hidden />
              შეუნახავი ცვლილებები
            </span>
          ) : (
            <span className="text-[14px] text-black/50">ცვლილებები შენახულია</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={cancelHref}
            className="rounded-xl border border-black/15 bg-white px-5 py-2 text-[15px] font-medium text-black transition-colors hover:bg-black/5"
          >
            გაუქმება
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-[#DC2626] px-6 py-2 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
