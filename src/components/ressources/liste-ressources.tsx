import { lireRessources } from "@/lib/donnees/ressources";
import { lireSeances } from "@/lib/donnees/sessions";
import { BibliothequeRessources } from "./bibliotheque-ressources";

/** Documents des sessions de la personne, rangés par session. Lit ses données : à placer sous <Suspense>. */
export async function ListeRessources({ erreurFichier }: { erreurFichier?: boolean }) {
  const [seances, ressources] = await Promise.all([lireSeances(), lireRessources()]);

  return (
    <BibliothequeRessources
      // « Session 1 — Faire le point » devient « Faire le point » : le numéro est déjà écrit au-dessus
      sessions={seances.map((s, i) => ({ id: s.id, numero: i + 1, titre: s.titre.replace(/^Session \d+\s*[—–-]\s*/i, "") }))}
      elements={ressources.map((r) => ({ id: r.id, titre: r.titre, type: r.type, url: r.url, sessionId: r.session.id }))}
      erreurFichier={Boolean(erreurFichier)}
    />
  );
}

/** Squelette pendant le chargement : la recherche et une grille de cartes en gris. */
export function ListeRessourcesChargement() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">Chargement des ressources…</span>
      <div className="h-12 w-full rounded-full bg-black/10 motion-safe:animate-pulse sm:w-80 sm:self-end" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="h-48 rounded-[1.5rem] bg-black/10 motion-safe:animate-pulse" />
        ))}
      </div>
    </div>
  );
}
