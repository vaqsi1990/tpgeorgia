import AdminShell from "@/components/admin/AdminShell";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }

  const pendingBookingsCount = await prisma.booking.count({
    where: { status: "pending" },
  });

  return (
    <AdminShell pendingBookingsCount={pendingBookingsCount}>
      {children}
    </AdminShell>
  );
}
