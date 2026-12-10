import AdminAnalyticsDashboard from "@/components/admin/AdminAnalyticsDashboard";
import { getAdminAnalytics } from "@/lib/admin-analytics";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const initialData = await getAdminAnalytics(30);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-afacad text-3xl font-semibold">ანალიტიკა</h1>
        <p className="mt-1 text-[16px] text-black/75 md:text-[18px]">
          საიტის ვიზიტორები, ნახვადი გვერდები და ჯავშნების კონვერსია.
        </p>
      </div>

      <AdminAnalyticsDashboard initialData={initialData} />
    </div>
  );
}
