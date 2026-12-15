"use client";

import { AdminToastProvider } from "@/components/admin/AdminToast";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const nav = [
  { href: "/admin", label: "ადმინის პანელი" },
  { href: "/admin/analytics", label: "ანალიტიკა" },
  { href: "/admin/bookings", label: "ჯავშნები" },
  { href: "/admin/reviews", label: "რევიუები" },
  { href: "/admin/suggestions", label: "შეთავაზებები" },
  { href: "/admin/tours", label: "ტურები" },
  { href: "/admin/excursions", label: "ექსკურსიები" },
  { href: "/admin/blog", label: "ბლოგი" },
  { href: "/admin/places", label: "ადგილები" },
];

export default function AdminShell({
  children,
  pendingBookingsCount = 0,
}: {
  children: React.ReactNode;
  pendingBookingsCount?: number;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <AdminToastProvider>
      <div className="min-h-screen bg-[#f4faf8] text-black">
        <header className="border-b border-black/10 bg-white">
          <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="font-afacad text-xl font-semibold">
                Tour Provider Georgia ადმინის პანელი
              </p>
              <p className="text-[15px] text-black/70 md:text-[16px]">
                მართეთ ადგილები, ტურები, ექსკურსიები, ბლოგი, ჯავშნები და რევიუები
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/ka"
                className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
              >
                მთავარი გვერდი
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-black/15 px-4 py-2 text-[15px] font-medium transition-colors hover:bg-black/5 md:text-[16px]"
              >
                გამოსვლა
              </button>
            </div>
          </div>

          <nav className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 pb-3 sm:px-6">
            {nav.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              const showPendingBadge =
                item.href === "/admin/bookings" && pendingBookingsCount > 0;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors md:text-[16px] ${
                    active
                      ? "bg-[#DC2626] text-white"
                      : "text-black/75 hover:bg-black/5"
                  }`}
                >
                  <span>{item.label}</span>
                  {showPendingBadge ? (
                    <span
                      className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[12px] font-semibold leading-none ${
                        active
                          ? "bg-white text-[#DC2626]"
                          : "bg-[#DC2626] text-white"
                      }`}
                    >
                      {pendingBookingsCount}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
      </div>
    </AdminToastProvider>
  );
}
