"use client";

import { useRouter } from "next/navigation";

/** Liste déroulante des sessions : le choix est gardé dans l'adresse de la page. */
export function FiltreSessionTemoignages({ valeur, choix }: { valeur: string; choix: { cle: string; libelle: string; adresse: string }[] }) {
  const router = useRouter();

  return (
    <label className="w-full sm:w-auto">
      <span className="sr-only">Filtrer par session</span>
      <select
        value={valeur}
        onChange={(e) => router.push(choix.find((c) => c.cle === e.target.value)!.adresse, { scroll: false })}
        className="min-h-11 w-full rounded-full border border-black/15 bg-carte px-4 text-sm font-semibold text-noir sm:w-auto sm:max-w-xs"
      >
        {choix.map((c) => (
          <option key={c.cle} value={c.cle}>
            {c.libelle}
          </option>
        ))}
      </select>
    </label>
  );
}
