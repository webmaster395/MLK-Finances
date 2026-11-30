import type { Metadata } from "next";
import { Suspense } from "react";
import { ChargementPage } from "@/components/admin/chargement";
import { GestionMessages } from "@/components/admin/messages";

export const metadata: Metadata = { title: "Messages — Administration" };

export default function Page() {
  return (
    <div className="page-douce flex flex-col gap-5">
      <Suspense fallback={<ChargementPage />}>
        <GestionMessages />
      </Suspense>
    </div>
  );
}
