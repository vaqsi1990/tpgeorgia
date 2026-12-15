"use client";

import CompareToursBar from "@/components/CompareToursBar";
import CompareToursModal from "@/components/CompareToursModal";
import QuickChatWidget from "@/components/QuickChatWidget";
import TripBuilderDrawer from "@/components/TripBuilderDrawer";
import { usePathname } from "@/i18n/navigation";

export default function FloatingWidgets() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  if (isAdmin) return null;

  return (
    <>
      <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-2.5 sm:bottom-5 sm:right-5">
        <QuickChatWidget />
        <TripBuilderDrawer />
      </div>
      <CompareToursBar />
      <CompareToursModal />
    </>
  );
}
