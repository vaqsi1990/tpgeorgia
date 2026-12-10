import PendingBookingsInbox from "@/components/admin/PendingBookingsInbox";
import { AdminCreateLink } from "@/components/admin/StoredTourList";
import { listBlogPosts } from "@/lib/blog-db";
import { listBookings } from "@/lib/booking-db";
import { listExcursions, listTours } from "@/lib/catalog-db";
import { listPlaces } from "@/lib/places-db";
import { listReviews } from "@/lib/review-db";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [tours, excursions, bookings, places, blogPosts, reviews] =
    await Promise.all([
      listTours(),
      listExcursions(),
      listBookings(),
      listPlaces(),
      listBlogPosts(),
      listReviews(),
    ]);

  const pendingBookingsList = bookings.filter((b) => b.status === "pending");
  const publishedReviewsCount = reviews.filter((r) => r.published).length;
  const hiddenReviewsCount = reviews.length - publishedReviewsCount;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-afacad text-3xl font-semibold">ადმინის პანელი</h1>
          <p className="mt-1 text-[16px] text-black/75 md:text-[18px]">
            შექმენი და მართეთ ადგილები, ტურები, ექსკურსიები, ბლოგი, ჯავშნები და რევიუები.
          </p>
        </div>
        <Link
          href="/admin/analytics"
          className="inline-flex shrink-0 items-center justify-center rounded-xl border border-black/15 bg-white px-4 py-2.5 text-[15px] font-medium text-black transition-colors hover:bg-black/5 md:text-[16px]"
        >
          ანალიტიკა →
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-black/70 md:text-[16px]">
              ჯავშნები
            </p>
            <p className="font-afacad mt-1 text-3xl font-semibold">
              {bookings.length}
            </p>
            {pendingBookingsList.length > 0 ? (
              <p className="mt-1 text-[15px] font-medium text-amber-700 md:text-[16px]">
                {pendingBookingsList.length} მოლოდინში
              </p>
            ) : (
              <p className="mt-1 text-[14px] text-green-700">
                ყველა დამუშავებულია
              </p>
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/admin/bookings"
              className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
            >
              ყველას ნახვა
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-black/70 md:text-[16px]">
              რევიუები
            </p>
            <p className="font-afacad mt-1 text-3xl font-semibold">
              {reviews.length}
            </p>
            <p className="mt-1 text-[14px] text-black/60 md:text-[15px]">
              {publishedReviewsCount} გამოქვეყნებული · {hiddenReviewsCount} დამალული
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/admin/reviews"
              className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
            >
              ყველას ნახვა
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-black/70 md:text-[16px]">
              ტურები
            </p>
            <p className="font-afacad mt-1 text-3xl font-semibold">
              {tours.length}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminCreateLink href="/admin/tours/new">ახალი ტური</AdminCreateLink>
            <Link
              href="/admin/tours"
              className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
            >
              ყველას ნახვა
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-black/70 md:text-[16px]">
              ექსკურსიები
            </p>
            <p className="font-afacad mt-1 text-3xl font-semibold">
              {excursions.length}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminCreateLink href="/admin/excursions/new">
              ახალი ექსკურსია
            </AdminCreateLink>
            <Link
              href="/admin/excursions"
              className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
            >
              ყველას ნახვა
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-black/70 md:text-[16px]">
              ადგილები
            </p>
            <p className="font-afacad mt-1 text-3xl font-semibold">
              {places.length}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminCreateLink href="/admin/places/new">
              ახალი ადგილი
            </AdminCreateLink>
            <Link
              href="/admin/places"
              className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
            >
              ყველას ნახვა
            </Link>
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-5">
          <div>
            <p className="text-[15px] font-semibold uppercase tracking-wide text-black/70 md:text-[16px]">
              ბლოგი
            </p>
            <p className="font-afacad mt-1 text-3xl font-semibold">
              {blogPosts.length}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminCreateLink href="/admin/blog/new">
              ახალი ჩანაწერი
            </AdminCreateLink>
            <Link
              href="/admin/blog"
              className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
            >
              ყველას ნახვა
            </Link>
          </div>
        </div>
      </div>

      <PendingBookingsInbox initialBookings={pendingBookingsList.slice(0, 5)} />
    </div>
  );
}
