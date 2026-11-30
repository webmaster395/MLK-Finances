import type { Metadata } from "next";
import { Suspense } from "react";
import { CalendrierChargement } from "@/components/sessions/calendrier-chargement";
import { EnteteSessions } from "@/components/sessions/entete-sessions";
import { VueSessions } from "@/components/sessions/vue-sessions";

export const metadata: Metadata = { title: "Sessions" };

export default function Page({ searchParams }: PageProps<"/sessions">) {
  return (
    <div className="page-douce flex flex-col gap-5">
      {/* La page lit les données de la personne et l'adresse : sous <Suspense>. */}
      <Suspense
        fallback={
          <>
            <EnteteSessions />
            <CalendrierChargement />
          </>
        }
      >
        <VueSessions searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
