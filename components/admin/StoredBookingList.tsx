"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import type { BookingRecord, BookingStatus } from "@/lib/booking-types";
import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

const statusLabels: Record<BookingStatus, string> = {
  pending: "მოლოდინში",
  confirmed: "დადასტურებული",
  cancelled: "გაუქმებული",
};

type StatusFilter = "all" | BookingStatus;

/** Fixed en-GB parts - ka-GE dateStyle can differ between Node and browsers. */
function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: GEORGIA_IANA_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

function formatBookingEnd(booking: BookingRecord): string | null {
  if (!booking.endDate || !booking.endTime) {
    return null;
  }

  const [year, month, day] = booking.endDate.split("-").map(Number);
  const formatted = new Intl.DateTimeFormat("en-GB", {
    timeZone: GEORGIA_IANA_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(Date.UTC(year, month - 1, day, 8, 0, 0)));

  return `${formatted}, ${booking.endTime}`;
}

export default function StoredBookingList({
  initialBookings,
}: {
  initialBookings: BookingRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [bookings, setBookings] = useState(initialBookings);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [sendingReviewId, setSendingReviewId] = useState<string | null>(null);
  const [sendingReminderId, setSendingReminderId] = useState<string | null>(
    null,
  );

  const counts = useMemo(
    () => ({
      all: bookings.length,
      pending: bookings.filter((b) => b.status === "pending").length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
    }),
    [bookings],
  );

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (statusFilter !== "all" && booking.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        booking.name.toLowerCase().includes(q) ||
        booking.phone.toLowerCase().includes(q) ||
        booking.email.toLowerCase().includes(q) ||
        booking.id.toLowerCase().includes(q) ||
        booking.itemTitle.toLowerCase().includes(q)
      );
    });
  }, [bookings, query, statusFilter]);

  async function handleStatusChange(id: string, status: BookingStatus) {
    if (status === "cancelled") {
      const ok = await confirm({
        title: "ჯავშნის გაუქმება",
        message: `ნამდვილად გსურთ ჯავშნის № ${id} გაუქმება? კლიენტს გაეგზავნება შეტყობინება.`,
        confirmLabel: "გაუქმება",
        danger: true,
      });
      if (!ok) return;
    }

    setUpdatingId(id);
    try {
      const response = await fetch(
        `/api/admin/bookings/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "სტატუსის განახლება ვერ მოხერხდა.");
      }

      setBookings((prev) =>
        prev.map((booking) => (booking.id === id ? data.booking : booking)),
      );
      if (data.emailSent === false && data.emailWarning) {
        toast.info(
          `სტატუსი განახლდა, მაგრამ ელფოსტა ვერ გაიგზავნა: ${data.emailWarning}`,
        );
      } else {
        toast.success(`სტატუსი შეიცვალა: ${statusLabels[status]}`);
      }
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "სტატუსის განახლება ვერ მოხერხდა.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleSendReviewRequest(id: string) {
    const ok = await confirm({
      title: "რევიუს წერილი",
      message: "გსურთ კლიენტს რევიუს ბმულის ელფოსტის გაგზავნა?",
      confirmLabel: "გაგზავნა",
    });
    if (!ok) return;

    setSendingReviewId(id);
    try {
      const response = await fetch(
        `/api/admin/bookings/${encodeURIComponent(id)}/review-request`,
        { method: "POST" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "წერილის გაგზავნა ვერ მოხერხდა.");
      }

      if (data.booking) {
        setBookings((prev) =>
          prev.map((booking) => (booking.id === id ? data.booking : booking)),
        );
      }

      toast.success("რევიუს წერილი გაიგზავნა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წერილის გაგზავნა ვერ მოხერხდა.",
      );
    } finally {
      setSendingReviewId(null);
    }
  }

  async function handleSendReminder(id: string) {
    const ok = await confirm({
      title: "შეხსენების წერილი",
      message: "გსურთ კლიენტს შეხსენების ელფოსტის გაგზავნა?",
      confirmLabel: "გაგზავნა",
    });
    if (!ok) return;

    setSendingReminderId(id);
    try {
      const response = await fetch(
        `/api/admin/bookings/${encodeURIComponent(id)}/reminder`,
        { method: "POST" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error ?? "წერილის გაგზავნა ვერ მოხერხდა.");
      }

      if (data.booking) {
        setBookings((prev) =>
          prev.map((booking) => (booking.id === id ? data.booking : booking)),
        );
      }

      toast.success("შეხსენების წერილი გაიგზავნა.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "წერილის გაგზავნა ვერ მოხერხდა.",
      );
    } finally {
      setSendingReminderId(null);
    }
  }

  if (bookings.length === 0) {
    return (
      <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
        ჯავშნები ჯერ არ არის.
      </p>
    );
  }

  const tabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "ყველა", count: counts.all },
    { key: "pending", label: "მოლოდინში", count: counts.pending },
    { key: "confirmed", label: "დადასტურებული", count: counts.confirmed },
    { key: "cancelled", label: "გაუქმებული", count: counts.cancelled },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[14px] font-medium transition-colors md:text-[15px] ${
                  active
                    ? "bg-[#DC2626] text-white"
                    : "border border-black/10 bg-white text-black hover:bg-black/5"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[12px] font-semibold leading-none ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-black/8 text-black/70"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/45"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ძებნა სახელით, ტელეფონით, №-ით ან ტურით..."
            className="w-full rounded-xl border border-black/15 bg-white py-2 pr-3 pl-9 text-[14px] text-black outline-none transition-colors focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
          />
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <p className="rounded-2xl border border-black/10 bg-white px-6 py-10 text-center text-[15px] text-black/65">
          ამ ფილტრით ჯავშნები ვერ მოიძებნა.
        </p>
      ) : (
        <ul className="space-y-4">
          {filteredBookings.map((booking) => {
            const endLabel = formatBookingEnd(booking);
            const whatsappDigits = booking.phone.replace(/\D/g, "");
            const hasMessage = booking.message.trim().length > 0;
            const isBusy = updatingId === booking.id;

            return (
              <li
                key={booking.id}
                className="rounded-2xl border border-black/10 bg-white p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[#DC2626]/10 px-3 py-1 text-[14px] font-semibold tracking-wide text-[#DC2626]">
                        {booking.bookingType === "tour" ? "ტური" : "ექსკურსია"}
                      </span>
                      <span
                        className={`rounded-full px-3 py-1 text-[14px] font-semibold ${
                          booking.status === "confirmed"
                            ? "bg-green-100 text-green-800"
                            : booking.status === "cancelled"
                              ? "bg-red-100 text-red-800"
                              : "bg-amber-100 text-amber-900"
                        }`}
                      >
                        {statusLabels[booking.status]}
                      </span>
                      <span className="rounded-full bg-[#0f4f4f]/10 px-3 py-1 font-mono text-[14px] font-semibold tracking-wider text-[#0f4f4f]">
                        № {booking.id}
                      </span>
                      <span className="text-[14px] text-black/55 md:text-[15px]">
                        {formatDate(booking.createdAt)}
                      </span>
                    </div>

                    <div>
                      <p className="font-afacad text-xl font-semibold text-black">
                        {booking.itemTitle}
                      </p>
                      <p className="text-[14px] text-black/60 md:text-[15px]">
                        ID: {booking.itemId}
                      </p>
                    </div>

                    <dl className="grid gap-2.5 text-[15px] sm:grid-cols-2 md:text-[16px]">
                      <div>
                        <dt className="text-black/60">სახელი</dt>
                        <dd className="font-medium text-black">{booking.name}</dd>
                      </div>
                      <div>
                        <dt className="text-black/60">ტელეფონი</dt>
                        <dd className="flex flex-wrap items-center gap-3">
                          <a
                            href={`tel:${booking.phone}`}
                            className="font-medium text-[#0f4f4f] hover:underline"
                          >
                            {booking.phone}
                          </a>
                          {whatsappDigits ? (
                            <a
                              href={`https://wa.me/${whatsappDigits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg border border-green-200 bg-green-50 px-2.5 py-0.5 text-[13px] font-medium text-green-800 hover:bg-green-100"
                            >
                              WhatsApp
                            </a>
                          ) : null}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-black/60">ელფოსტა</dt>
                        <dd>
                          <a
                            href={`mailto:${booking.email}`}
                            className="font-medium text-[#0f4f4f] hover:underline"
                          >
                            {booking.email}
                          </a>
                        </dd>
                      </div>
                      {booking.preferredDate ? (
                        <div>
                          <dt className="text-black/60">თარიღი</dt>
                          <dd className="font-medium text-black">
                            {booking.preferredDate}
                          </dd>
                        </div>
                      ) : null}
                      {endLabel ? (
                        <div>
                          <dt className="text-black/60">დასრულება</dt>
                          <dd className="font-medium text-black">{endLabel}</dd>
                        </div>
                      ) : null}
                      {booking.peopleCount ? (
                        <div>
                          <dt className="text-black/60">ადამიანები</dt>
                          <dd className="font-medium text-black">
                            {booking.peopleCount}
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    {hasMessage ? (
                      <div className="rounded-xl border border-black/8 bg-black/[0.02] px-4 py-3">
                        <p className="mb-1 text-[13px] font-semibold uppercase tracking-wide text-black/50">
                          შეტყობინება
                        </p>
                        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-black md:text-[16px]">
                          {booking.message}
                        </p>
                      </div>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-col gap-2.5 lg:w-56">
                    {booking.status === "pending" ? (
                      <div className="flex flex-col gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(booking.id, "confirmed")
                          }
                          className="w-full rounded-xl bg-green-700 px-4 py-2.5 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          {isBusy ? "ინახება..." : "დადასტურება"}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(booking.id, "cancelled")
                          }
                          className="w-full rounded-xl border border-red-200 bg-white px-4 py-2 text-[14px] font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
                        >
                          გაუქმება
                        </button>
                      </div>
                    ) : booking.status === "confirmed" ? (
                      <div className="flex flex-wrap gap-2 lg:flex-col">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(booking.id, "cancelled")
                          }
                          className="rounded-xl border border-red-200 bg-white px-4 py-2 text-[14px] font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60"
                        >
                          გაუქმება
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(booking.id, "pending")
                          }
                          className="rounded-xl border border-black/15 bg-white px-4 py-2 text-[14px] font-medium text-black/75 transition-colors hover:bg-black/5 disabled:opacity-60"
                        >
                          მოლოდინში დაბრუნება
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap gap-2 lg:flex-col">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(booking.id, "confirmed")
                          }
                          className="rounded-xl bg-green-700 px-4 py-2 text-[14px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60"
                        >
                          აღდგენა (დადასტურება)
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleStatusChange(booking.id, "pending")
                          }
                          className="rounded-xl border border-black/15 bg-white px-4 py-2 text-[14px] font-medium text-black/75 transition-colors hover:bg-black/5 disabled:opacity-60"
                        >
                          მოლოდინში გადატანა
                        </button>
                      </div>
                    )}

                    {booking.hasReview ? (
                      <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 text-center text-[14px] font-medium text-green-800">
                        რევიუ მიღებულია
                      </p>
                    ) : booking.status === "confirmed" ? (
                      <button
                        type="button"
                        disabled={sendingReviewId === booking.id || isBusy}
                        onClick={() => handleSendReviewRequest(booking.id)}
                        className="rounded-xl border border-[#DC2626] bg-[#DC2626] px-4 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {sendingReviewId === booking.id
                          ? "იგზავნება..."
                          : booking.reviewRequestedAt
                            ? "რევიუს წერილი თავიდან"
                            : "რევიუს წერილი"}
                      </button>
                    ) : null}

                    {booking.reminderSentAt ? (
                      <p className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-center text-[14px] font-medium text-blue-900">
                        შეხსენება გაგზავნილია
                      </p>
                    ) : booking.status === "confirmed" &&
                      booking.preferredDate ? (
                      <button
                        type="button"
                        disabled={sendingReminderId === booking.id || isBusy}
                        onClick={() => handleSendReminder(booking.id)}
                        className="rounded-xl border border-[#DC2626] bg-[#DC2626] px-4 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-[#b91c1c] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {sendingReminderId === booking.id
                          ? "იგზავნება..."
                          : "შეხსენება"}
                      </button>
                    ) : null}

                    {booking.reminderSentAt ? (
                      <p className="text-center text-[13px] text-black/55">
                        შეხსენება: {formatDate(booking.reminderSentAt)}
                      </p>
                    ) : null}

                    {booking.reviewRequestedAt && !booking.hasReview ? (
                      <p className="text-center text-[13px] text-black/55">
                        გაგზავნილია: {formatDate(booking.reviewRequestedAt)}
                      </p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
