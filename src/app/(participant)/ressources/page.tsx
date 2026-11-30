import type { Metadata } from "next";
import { Suspense } from "react";
import { EnteteRessources } from "@/components/ressources/entete-ressources";
import { ListeRessources, ListeRessourcesChargement } from "@/components/ressources/liste-ressources";

export const metadata: Metadata = { title: "Ressources" };

export default function Page({ searchParams }: PageProps<"/ressources">) {
  return (
    <div className="page-douce flex flex-col gap-5">
      <EnteteRessources />
      {/* Les données de la personne et les paramètres de l'adresse sont lus à chaque requête : sous <Suspense>. */}
      <Suspense fallback={<ListeRessourcesChargement />}>
        <Contenu searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/ressources">["searchParams"] }) {
  const parametres = await searchParams;
  return <ListeRessources erreurFichier={parametres.erreur === "fichier"} />;
}
