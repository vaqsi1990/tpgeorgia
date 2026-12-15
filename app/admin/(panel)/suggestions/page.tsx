import StoredSuggestionList from "@/components/admin/StoredSuggestionList";
import { listAdminSuggestions } from "@/lib/suggestion-db";

export const dynamic = "force-dynamic";

export default async function AdminSuggestionsPage() {
  const suggestions = await listAdminSuggestions();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-afacad text-3xl font-semibold">შემოთავაზებები</h1>
        <p className="mt-1 text-[16px] text-black md:text-[18px]">
          მომხმარებლების მიერ შემოთავაზებული ახალი ტურებისა და ექსკურსიების იდეები.
        </p>
      </div>

      <StoredSuggestionList initialSuggestions={suggestions} />
    </div>
  );
}
