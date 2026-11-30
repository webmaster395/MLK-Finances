import { EnteteRessources } from "@/components/ressources/entete-ressources";
import { ListeRessourcesChargement } from "@/components/ressources/liste-ressources";

export default function Loading() {
  return (
    <div className="page-douce flex flex-col gap-5">
      <EnteteRessources />
      <ListeRessourcesChargement />
    </div>
  );
}
