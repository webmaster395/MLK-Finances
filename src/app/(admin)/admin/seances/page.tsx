import type { Metadata } from "next";
import { Suspense } from "react";
import { ChargementListe } from "@/components/admin/chargement";
import { ListeSeances } from "@/components/admin/seances";

export const metadata: Metadata = { title: "Sessions — Administration" };

export default function Page() {
  return (
    <div className="page-douce flex flex-col gap-5">
      <Suspense fallback={<ChargementListe />}>
        <ListeSeances />
      </Suspense>
    </div>
  );
}
