"use client";

import { useRef, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export type EntreeTemoignage = { id: string; recherche: string; resume: ReactNode; detail: ReactNode };

/** Les témoignages à gauche (avec une recherche), celui qui est choisi à droite. */
export function BoiteTemoignages({ entrees, plusieursPages }: { entrees: EntreeTemoignage[]; plusieursPages: boolean }) {
  const [recherche, setRecherche] = useState("");
  const [choisi, setChoisi] = useState("");
  const detail = useRef<HTMLDivElement>(null);

  const requete = recherche.trim().toLocaleLowerCase("fr-FR");
  const visibles = entrees.filter((e) => e.recherche.toLocaleLowerCase("fr-FR").includes(requete));
  const courant = visibles.find((e) => e.id === choisi) ?? visibles[0];
  const aide = plusieursPages ? "Rechercher sur cette page" : "Rechercher un témoignage";

  return (
    <div className="accueil-carte carte-bordee grid lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="border-b border-black/10 p-4 lg:border-b-0 lg:border-r">
        <input
          type="search"
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
          placeholder={aide}
          aria-label={aide}
          className="min-h-12 w-full rounded-2xl border border-black/15 bg-carte px-4 text-base text-noir placeholder:text-doux"
        />
        <p className="mt-2 text-sm text-doux" aria-live="polite">
          {visibles.length} témoignage{visibles.length > 1 ? "s" : ""}
        </p>
        <ul className="mt-3 flex flex-col gap-2">
          {visibles.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                onClick={() => {
                  setChoisi(e.id);
                  // Sur téléphone, le détail est sous la liste : on l'amène à l'écran
                  requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest" }));
                }}
                aria-current={e.id === courant?.id ? "true" : undefined}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left ${
                  e.id === courant?.id ? "border-accent/40 bg-accent/10" : "border-black/10 hover:bg-black/5"
                }`}
              >
                <span className="min-w-0 flex-1">{e.resume}</span>
                <span aria-hidden className="fleche-ouvrir">
                  <ChevronRight className="size-5" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div ref={detail} className="min-w-0 p-5 sm:p-8">
        {courant ? <div key={courant.id}>{courant.detail}</div> : <p className="text-doux">Aucun témoignage ne correspond.</p>}
      </div>
    </div>
  );
}
