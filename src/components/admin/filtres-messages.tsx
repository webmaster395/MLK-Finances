"use client";

import { useState, type ReactNode } from "react";

const FILTRES = [
  { cle: "tous", libelle: "Tous" },
  { cle: "publie", libelle: "Publiés" },
  { cle: "brouillon", libelle: "Brouillons" },
] as const;

type Filtre = (typeof FILTRES)[number]["cle"];

/** Tableau des messages, filtré par statut. Les lignes arrivent déjà préparées par le serveur. */
export function FiltresMessages({ lignes }: { lignes: { publie: boolean; ligne: ReactNode }[] }) {
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const visibles = lignes.filter((l) => filtre === "tous" || l.publie === (filtre === "publie"));

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer les messages">
        {FILTRES.map((f) => (
          <button
            key={f.cle}
            type="button"
            onClick={() => setFiltre(f.cle)}
            aria-pressed={filtre === f.cle}
            className={`inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold ${
              filtre === f.cle ? "etat-lilas" : "bouton-contour text-sm"
            }`}
          >
            {f.libelle}
          </button>
        ))}
      </div>
      <div className="accueil-carte carte-bordee p-3 sm:p-5">
        {visibles.length === 0 ? (
          <p className="p-2 text-doux">Aucun message dans cette catégorie.</p>
        ) : (
          <table className="w-full text-left">
            <thead className="hidden sm:table-header-group">
              <tr className="bg-black/5 text-sm text-doux">
                {["Objet", "Date", "Statut"].map((c) => (
                  <th key={c} scope="col" className="px-4 py-4 font-normal">
                    {c}
                  </th>
                ))}
                <th scope="col" className="px-4 py-4">
                  <span className="sr-only">Ouvrir</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/10">{visibles.map((l) => l.ligne)}</tbody>
          </table>
        )}
      </div>
    </>
  );
}
