import { obtenirPersonne } from "@/lib/auth/personne";

/** Sur ordinateur, le salut remonte au niveau des boutons du haut (largeur limitée pour ne pas les recouvrir). */
const CADRE = "w-fit max-w-full md:-mt-[3.875rem] md:max-w-[calc(100%-20rem)]";
const TITRE = "titre-simple text-[1.625rem] sm:text-[2rem] [overflow-wrap:anywhere]";

/** Titre de l'accueil : le salut, le prénom en couleur. Lit la session de la personne : sous <Suspense>. */
export async function Salutation() {
  const personne = await obtenirPersonne();

  return (
    <div className={CADRE}>
      <h1 className={TITRE}>
        Bonjour, <span className="text-accent">{personne.prenom || personne.email}</span>
      </h1>
    </div>
  );
}

export function SalutationChargement() {
  return (
    <div className={CADRE}>
      <div aria-hidden className="h-9 w-56 max-w-full rounded-md bg-black/10 motion-safe:animate-pulse" />
    </div>
  );
}
