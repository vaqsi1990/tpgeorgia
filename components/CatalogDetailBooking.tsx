"use client";

import BookingForm from "@/components/BookingForm";
import WhatsAppBookButton from "@/components/WhatsAppBookButton";
import type { TourBookingOption } from "@/data/tour-content";
import { useRouter } from "@/i18n/navigation";
import type { BaseCurrency } from "@/lib/currency";
import { useTranslations } from "next-intl";

type CatalogDetailBookingProps = {
  bookingType: "tour" | "excursion";
  itemId: string;
  itemTitle: string;
  backHref: string;
  bookingOptions?: TourBookingOption[];
  priceFrom?: number;
  baseCurrency?: BaseCurrency;
};

export default function CatalogDetailBooking({
  bookingType,
  itemId,
  itemTitle,
  backHref,
  bookingOptions,
  priceFrom,
  baseCurrency,
}: CatalogDetailBookingProps) {
  const t = useTranslations("Booking");
  const router = useRouter();

  return (
    <section className="overflow-hidden rounded-[1.75rem] border border-black/10 shadow-[0_12px_48px_rgba(15,79,79,0.1)]">
      <div className="bg-gradient-to-r from-[#DC2626] to-[#991B1B] px-6 py-5 sm:px-8 sm:py-6">
        <h1 className="font-afacad text-2xl font-semibold text-white sm:text-3xl">
          {t("bookButton")}
        </h1>
        <p className="mt-1 text-[16px] text-white/85 md:text-[20px]">
          {itemTitle}
        </p>
      </div>
      <div className="bg-white px-5 py-6 sm:px-8 sm:py-8">
        <div className="mb-6">
          <WhatsAppBookButton
            itemTitle={itemTitle}
            bookingType={bookingType}
          />
          <p className="mt-3 text-center text-[14px] text-black/50 md:text-[15px]">
            {t("whatsappOrForm")}
          </p>
        </div>
        <BookingForm
          bookingType={bookingType}
          itemId={itemId}
          itemTitle={itemTitle}
          bookingOptions={bookingOptions}
          priceFrom={priceFrom}
          baseCurrency={baseCurrency}
          onBack={() => router.push(backHref)}
        />
      </div>
    </section>
  );
}
