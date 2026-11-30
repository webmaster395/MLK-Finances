"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { ContexteSessions, type ChoixSessions } from "./choix-sessions";
import { EnteteTemoignages } from "./entete-temoignages";
import { ContexteFiltreSession } from "./filtre-session";
import { FormulaireTemoignage } from "./formulaire-temoignage";

type Onglet = "journal" | "partages";

/**
 * Titre de la page, puis une zone avec les deux sous-onglets et le filtre par session, puis le contenu choisi.
 * Les deux vues restent montées : on ne perd rien (même un texte commencé) en changeant de sous-onglet.
 */
export function OngletsTemoignages({
  prenom,
  nombreJournal,
  nombrePartages,
  journal,
  partages,
  choixSessions,
  filtres,
}: {
  choixSessions: ChoixSessions;
  prenom: string;
  nombreJournal: number;
  nombrePartages: number;
  journal: React.ReactNode;
  partages: React.ReactNode;
  /** Sessions qui ont au moins un témoignage partagé */
  filtres: { cle: string; libelle: string }[];
}) {
  const [actif, setActif] = useState<Onglet>("partages");
  const [ecriture, setEcriture] = useState(false);
  const [session, setSession] = useState("tous");
  const formulaireVisible = ecriture && actif === "journal";

  const onglets = [
    { cle: "partages" as const, libelle: `Partagés par tous (${nombrePartages})` },
    { cle: "journal" as const, libelle: `Mon journal (${nombreJournal})` },
  ];

  function basculerEcriture() {
    setEcriture(!formulaireVisible);
    setActif("journal");
  }

  return (
    <ContexteSessions value={choixSessions}>
    <ContexteFiltreSession value={session}>
    <div className="flex flex-col gap-5">
      <EnteteTemoignages
        action={
          <button type="button" onClick={basculerEcriture} aria-expanded={formulaireVisible} className="btn btn-principal w-full gap-2 sm:w-auto">
            {formulaireVisible ? <X aria-hidden className="size-4" /> : <Plus aria-hidden className="size-4" />}
            {formulaireVisible ? "Fermer" : "Écrire un témoignage"}
          </button>
        }
      />

      <div className="accueil-zone flex flex-col gap-4 p-3 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div role="tablist" aria-label="Témoignages" className="flex flex-wrap gap-2">
            {onglets.map((o) => (
              <button
                key={o.cle}
                type="button"
                role="tab"
                id={`onglet-${o.cle}`}
                aria-selected={actif === o.cle}
                aria-controls={`panneau-${o.cle}`}
                onClick={() => setActif(o.cle)}
                className={`min-h-11 rounded-full px-5 text-sm font-semibold transition ${
                  actif === o.cle ? "bg-accent text-white" : "text-noir hover:bg-black/5"
                }`}
              >
                {o.libelle}
              </button>
            ))}
          </div>
          {actif === "partages" && filtres.length > 1 ? (
            <label className="w-full sm:w-auto">
              <span className="sr-only">Filtrer par session</span>
              <select
                value={session}
                onChange={(e) => setSession(e.target.value)}
                className="min-h-11 w-full rounded-full border border-black/15 bg-carte px-4 text-sm font-semibold text-noir sm:w-auto sm:max-w-xs"
              >
                <option value="tous">Toutes les sessions</option>
                {filtres.map((f) => (
                  <option key={f.cle} value={f.cle}>
                    {f.libelle}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
        </div>

      <div role="tabpanel" id="panneau-journal" aria-labelledby="onglet-journal" hidden={actif !== "journal"}>
        <div className="flex flex-col gap-4">
          <section hidden={!ecriture} className="accueil-carte p-5 sm:p-6" aria-label="Écrire un témoignage">
            <p className="mb-3 text-sm">
              <span className="font-semibold text-noir">Qu&apos;est-ce qui vous a parlé, {prenom} ?</span> Gardez-le comme une note, ou
              partagez-le. S&apos;il est partagé et validé, il apparaît sous votre prénom, avec sa date.
            </p>
            <FormulaireTemoignage />
          </section>
          {journal}
        </div>
      </div>

      <div role="tabpanel" id="panneau-partages" aria-labelledby="onglet-partages" hidden={actif !== "partages"}>
        {partages}
      </div>
      </div>
    </div>
    </ContexteFiltreSession>
    </ContexteSessions>
  );
}
