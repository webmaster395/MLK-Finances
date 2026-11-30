import type { Metadata } from "next";
import { Suspense } from "react";
import { CadreAccueil } from "@/components/accueil/cadre-accueil";
import { JourneeAccueil, JourneeAccueilChargement } from "@/components/accueil/journee-accueil";
import { MessageEquipe, MessageEquipeChargement } from "@/components/accueil/message-equipe";
import { Salutation, SalutationChargement } from "@/components/accueil/salutation";
import { TravailAFaire, TravailAFaireChargement } from "@/components/accueil/travail-a-faire";

export const metadata: Metadata = { title: "Accueil" };

/**
 * Accueil : un grand salut, puis la prochaine session et, à côté, le message de l'équipe et ce qu'il faut préparer.
 * Chaque bloc lit ses propres données : chacun a son <Suspense>.
 */
export default function Page() {
  return (
    <CadreAccueil
      salutation={
        <Suspense fallback={<SalutationChargement />}>
          <Salutation />
        </Suspense>
      }
      session={
        <Suspense fallback={<JourneeAccueilChargement />}>
          <JourneeAccueil />
        </Suspense>
      }
      aCote={
        <>
          <Suspense fallback={<MessageEquipeChargement />}>
            <MessageEquipe />
          </Suspense>
          <Suspense fallback={<TravailAFaireChargement />}>
            <TravailAFaire />
          </Suspense>
        </>
      }
    />
  );
}
