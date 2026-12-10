"use client";

import { useAdminToast } from "@/components/admin/AdminToast";
import type { BookingRecord, BookingStatus } from "@/lib/booking-types";
import { GEORGIA_IANA_TIME_ZONE } from "@/lib/georgia-time";
import { CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

function formatShortDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: GEORGIA_IANA_TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export default function PendingBookingsInbox({
  initialBookings,
}: {
  initialBookings: BookingRecord[];
}) {
  const router = useRouter();
  const { toast, confirm } = useAdminToast();
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  async function handleStatusUpdate(id: string, status: BookingStatus) {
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

      setBookings((prev) => prev.filter((item) => item.id !== id));

      if (data.emailSent === false && data.emailWarning) {
        toast.info(
          `სტატუსი განახლდა, მაგრამ ელფოსტა ვერ გაიგზავნა: ${data.emailWarning}`,
        );
      } else {
        toast.success(
          status === "confirmed"
            ? `ჯავშანი № ${id} დადასტურდა.`
            : `ჯავშანი № ${id} გაუქმდა.`,
        );
      }

      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "სტატუსის განახლება ვერ მოხერხდა.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-black/10 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/8 pb-4">
        <div>
          <h2 className="font-afacad text-2xl font-semibold text-black">
            მოლოდინში მყოფი ჯავშნები
          </h2>
          <p className="mt-0.5 text-[14px] text-black/60 md:text-[15px]">
            ბოლო შემოსული მოთხოვნები სწრაფი დადასტურებისთვის
          </p>
        </div>
        <Link
          href="/admin/bookings"
          className="rounded-xl border border-black/15 px-4 py-2 text-[14px] font-medium text-black transition-colors hover:bg-black/5 md:text-[15px]"
        >
          ყველა ჯავშანი →
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
          <CheckCircle2 className="size-8 text-green-600" aria-hidden />
          <p className="text-[16px] font-medium text-black/80">
            ყველა ჯავშანი დამუშავებულია.
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-black/8">
          {bookings.map((booking) => {
            const whatsappDigits = booking.phone.replace(/\D/g, "");
            const isBusy = updatingId === booking.id;

            return (
              <li
                key={booking.id}
                className="flex flex-col gap-4 py-4 lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#0f4f4f]/10 px-2.5 py-0.5 font-mono text-[13px] font-semibold text-[#0f4f4f]">
                      № {booking.id}
                    </span>
                    <span className="rounded-full bg-[#DC2626]/10 px-2.5 py-0.5 text-[13px] font-semibold text-[#DC2626]">
                      {booking.bookingType === "tour" ? "ტური" : "ექსკურსია"}
                    </span>
                    <span className="text-[13px] text-black/50">
                      {formatShortDate(booking.createdAt)}
                    </span>
                  </div>

                  <p className="font-afacad text-lg font-semibold text-black">
                    {booking.itemTitle}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-black/80 md:text-[15px]">
                    <span className="font-medium text-black">{booking.name}</span>
                    <a
                      href={`tel:${booking.phone}`}
                      className="text-[#0f4f4f] hover:underline"
                    >
                      {booking.phone}
                    </a>
                    {whatsappDigits ? (
                      <a
                        href={`https://wa.me/${whatsappDigits}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-green-700 hover:underline"
                      >
                        WhatsApp
                      </a>
                    ) : null}
                    {booking.preferredDate ? (
                      <span>თარიღი: {booking.preferredDate}</span>
                    ) : null}
                    {booking.peopleCount ? (
                      <span>{booking.peopleCount} ადამიანი</span>
                    ) : null}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusUpdate(booking.id, "confirmed")}
                    className="rounded-xl bg-green-700 px-4 py-2 text-[14px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-60 md:text-[15px]"
                  >
                    {isBusy ? "ინახება..." : "დადასტურება"}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleStatusUpdate(booking.id, "cancelled")}
                    className="rounded-xl border border-red-200 bg-white px-4 py-2 text-[14px] font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-60 md:text-[15px]"
                  >
                    გაუქმება
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
