"use client";

import { useContext, useState } from "react";
import { Quote } from "lucide-react";
import { Avatar } from "@/components/profil/avatar";
import { ContexteFiltreSession } from "./filtre-session";
import { TexteRepliable } from "./texte-repliable";

export type CarteGalerie = {
  id: string;
  nom: string;
  texte: string;
  initiales: string;
  photoUrl: string | null;
  /** « mardi 24 novembre 2026 » */
  date: string;
  /** Identifiant de la session (ou « general »), pour filtrer */
  groupeCle: string;
  /** « Session 2 » ou « En général » */
  groupeCourt: string;
};

const PAR_PAS = 9;

/**
 * Témoignages validés, filtrés par la liste déroulante des sessions : 9 cartes puis « Voir plus ».
 * Les données arrivent déjà lues par le serveur.
 */
export function GalerieTemoignages({ temoignages }: { temoignages: CarteGalerie[] }) {
  const choisi = useContext(ContexteFiltreSession);
  const filtres = choisi === "tous" ? temoignages : temoignages.filter((t) => t.groupeCle === choisi);
  // La clé change avec le filtre : on repart des 9 premières cartes
  return <Cartes key={choisi} temoignages={filtres} />;
}

function Cartes({ temoignages }: { temoignages: CarteGalerie[] }) {
  const [visibles, setVisibles] = useState(PAR_PAS);

  return (
    <div className="flex flex-col gap-4">
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {temoignages.slice(0, visibles).map((t) => (
          <li key={t.id} className="min-w-0">
            <article className="accueil-carte flex h-full flex-col gap-3 p-5 sm:p-6">
              <Quote aria-hidden className="size-6 text-accent" strokeWidth={1.75} />
              <p className="mt-2 text-sm text-doux first-letter:uppercase">{t.groupeCourt}</p>
              <div className="flex-1">
                <TexteRepliable texte={t.texte} />
              </div>
              <footer className="flex items-center gap-3 border-t border-black/10 pt-4">
                <Avatar photoUrl={t.photoUrl} initiales={t.initiales} taille="size-10" texteTaille="text-xs" />
                <span className="min-w-0">
                  <cite className="block text-sm font-semibold not-italic leading-snug text-noir [overflow-wrap:anywhere]">{t.nom}</cite>
                  <span className="block text-xs text-doux">{t.date}</span>
                </span>
              </footer>
            </article>
          </li>
        ))}
      </ul>

      {temoignages.length > visibles ? (
        <button type="button" onClick={() => setVisibles((v) => v + PAR_PAS)} className="bouton-contour w-full justify-center sm:w-fit sm:self-center">
          Voir plus ({temoignages.length - visibles} de plus)
        </button>
      ) : null}
    </div>
  );
}
