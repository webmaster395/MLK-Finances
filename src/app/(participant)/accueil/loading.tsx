import { CadreAccueil } from "@/components/accueil/cadre-accueil";
import { JourneeAccueilChargement } from "@/components/accueil/journee-accueil";
import { MessageEquipeChargement } from "@/components/accueil/message-equipe";
import { SalutationChargement } from "@/components/accueil/salutation";
import { TravailAFaireChargement } from "@/components/accueil/travail-a-faire";

/** Squelette de l'accueil : les mêmes blocs que la page, en gris. */
export default function Loading() {
  return (
    <CadreAccueil
      salutation={<SalutationChargement />}
      session={<JourneeAccueilChargement />}
      aCote={
        <>
          <MessageEquipeChargement />
          <TravailAFaireChargement />
        </>
      }
    />
  );
}
