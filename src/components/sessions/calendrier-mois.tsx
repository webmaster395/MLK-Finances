"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formaterJourIso } from "@/lib/format";

/** Ce que le calendrier doit savoir d'une session. */
export type SeanceCalendrier = {
  id: string;
  titre: string;
  /** Jour à Paris, « AAAA-MM-JJ » */
  jour: string;
};

const JOURS_SEMAINE = [
  ["L", "lundi"],
  ["M", "mardi"],
  ["M", "mercredi"],
  ["J", "jeudi"],
  ["V", "vendredi"],
  ["S", "samedi"],
  ["D", "dimanche"],
];
const formaterMois = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });

const iso = (annee: number, mois: number, jour: number) =>
  `${annee}-${String(mois + 1).padStart(2, "0")}-${String(jour).padStart(2, "0")}`;
const enMajuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Les semaines d'un mois (lundi en premier) : null pour les cases vides avant le 1er et après le dernier jour. */
function semainesDuMois(annee: number, mois: number): (number | null)[][] {
  const decalage = (new Date(Date.UTC(annee, mois, 1)).getUTCDay() + 6) % 7;
  const nbJours = new Date(Date.UTC(annee, mois + 1, 0)).getUTCDate();
  const cases: (number | null)[] = [...Array(decalage).fill(null), ...Array.from({ length: nbJours }, (_, i) => i + 1)];
  while (cases.length % 7 !== 0) cases.push(null);
  return Array.from({ length: cases.length / 7 }, (_, i) => cases.slice(i * 7, i * 7 + 7));
}

const FLECHE = "flex size-11 items-center justify-center rounded-full border border-black/10 text-noir hover:bg-black/5";
const CASE = "mx-auto flex size-11 items-center justify-center rounded-xl text-sm";

/** Petit calendrier : les jours de session sont colorés et mènent à la session. */
export function CalendrierMois({
  seances,
  aujourdhui,
  jourInitial,
  prochainJour,
}: {
  seances: SeanceCalendrier[];
  /** Aujourd'hui à Paris, « AAAA-MM-JJ » */
  aujourdhui: string;
  /** Jour dont le mois est affiché au départ */
  jourInitial: string;
  /** Jour de la prochaine session (null s'il n'y en a plus) */
  prochainJour: string | null;
}) {
  const moisDe = (jour: string) => ({ annee: +jour.slice(0, 4), mois: +jour.slice(5, 7) - 1 });
  const [affiche, setAffiche] = useState(() => moisDe(jourInitial));

  const parJour = new Map<string, SeanceCalendrier>();
  for (const s of seances) if (!parJour.has(s.jour)) parJour.set(s.jour, s);

  function changerMois(pas: number) {
    const d = new Date(Date.UTC(affiche.annee, affiche.mois + pas, 1));
    setAffiche({ annee: d.getUTCFullYear(), mois: d.getUTCMonth() });
  }

  const titreMois = enMajuscule(formaterMois.format(new Date(Date.UTC(affiche.annee, affiche.mois, 1, 12))));

  return (
    <section className="accueil-carte border border-black/10 px-1 py-4 sm:p-6" aria-label="Calendrier">
      <div className="flex items-center justify-between gap-3 px-3 sm:px-0">
        <h2 className="titre-simple text-xl">Calendrier</h2>
        <button type="button" onClick={() => setAffiche(moisDe(aujourdhui))} className="min-h-11 text-sm font-semibold text-accent">
          Aujourd&apos;hui
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 px-3 sm:px-0">
        <button type="button" onClick={() => changerMois(-1)} aria-label="Mois précédent" className={FLECHE}>
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <p aria-live="polite" className="titre-simple">
          {titreMois}
        </p>
        <button type="button" onClick={() => changerMois(1)} aria-label="Mois suivant" className={FLECHE}>
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>

      <table className="mt-4 w-full table-fixed">
        <thead>
          <tr>
            {JOURS_SEMAINE.map(([court, long]) => (
              <th key={long} scope="col" abbr={long} className="py-2 text-xs font-normal text-doux">
                {court}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semainesDuMois(affiche.annee, affiche.mois).map((semaine, i) => (
            <tr key={i}>
              {semaine.map((jour, k) => {
                if (jour === null) return <td key={k} />;
                const date = iso(affiche.annee, affiche.mois, jour);
                const session = parJour.get(date);
                const repere = date === aujourdhui ? "ring-2 ring-accent" : "";
                return (
                  <td key={k} className="py-0.5">
                    {session ? (
                      <Link
                        href={`/sessions/${session.id}`}
                        aria-label={`${formaterJourIso(date)} : ${session.titre}`}
                        title={session.titre}
                        className={`${CASE} ${repere} ${
                          date === prochainJour ? "bg-accent text-white" : "bg-accent-clair text-noir"
                        } font-semibold hover:brightness-95`}
                      >
                        {jour}
                      </Link>
                    ) : (
                      <span aria-current={date === aujourdhui ? "date" : undefined} className={`${CASE} ${repere} text-noir`}>
                        {jour}
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 flex items-center gap-2 px-3 text-sm text-doux sm:px-0">
        <span aria-hidden className="size-2 rounded-full bg-accent" />
        Session du parcours
      </p>
    </section>
  );
}
