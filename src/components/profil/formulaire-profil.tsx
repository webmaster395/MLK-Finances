"use client";

import { startTransition, useActionState, useState } from "react";
import { MessageFormulaire } from "@/components/auth/champ";
import { CIVILITES, TRANCHES_AGE, type SaisieProfil } from "@/lib/auth/profil";
import { modifierProfil, type EtatProfil } from "@/lib/profil-actions";

const etatInitial: EtatProfil = {};
const LIGNE = "grid items-center gap-1 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]";
const CHAMP =
  "min-h-11 w-full rounded-xl border border-transparent bg-transparent px-3 text-base text-noir hover:border-black/15 focus:border-black/25";

/**
 * Mes informations : on clique sur une valeur pour la modifier. « Enregistrer » ne s'active qu'après un
 * changement. L'adresse e-mail ne se modifie pas ici.
 */
export function FormulaireProfil({ valeurs, email }: { valeurs: SaisieProfil; email: string }) {
  const [saisie, setSaisie] = useState(valeurs);
  const [etat, envoyer, enCours] = useActionState(modifierProfil, etatInitial);
  const modifie = (Object.keys(valeurs) as (keyof SaisieProfil)[]).some((c) => saisie[c].trim() !== valeurs[c]);
  const changer = (champ: keyof SaisieProfil) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setSaisie({ ...saisie, [champ]: e.target.value });

  const liste = (champ: "civilite" | "tranche_age", libelle: string, choix: readonly { code: string; libelle: string }[]) => (
    <div className={LIGNE}>
      <label htmlFor={champ} className="text-doux">
        {libelle}
      </label>
      <select id={champ} name={champ} value={saisie[champ]} onChange={changer(champ)} className={CHAMP}>
        {saisie[champ] ? null : <option value="">Non renseignée</option>}
        {choix.map((c) => (
          <option key={c.code} value={c.code}>
            {c.libelle}
          </option>
        ))}
      </select>
    </div>
  );

  const texte = (champ: "prenom" | "nom", libelle: string, completion: string) => (
    <div className={LIGNE}>
      <label htmlFor={champ} className="text-doux">
        {libelle}
      </label>
      <input
        id={champ}
        name={champ}
        value={saisie[champ]}
        onChange={changer(champ)}
        autoComplete={completion}
        maxLength={100}
        required
        className={CHAMP}
      />
    </div>
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const donnees = new FormData(e.currentTarget);
        startTransition(() => envoyer(donnees));
      }}
      noValidate
      className="flex flex-col gap-4"
    >
      <div className="divide-y divide-black/10 border-b border-black/10">
        {liste("civilite", "Civilité", CIVILITES)}
        {texte("prenom", "Prénom", "given-name")}
        {texte("nom", "Nom", "family-name")}
        {liste("tranche_age", "Tranche d'âge", TRANCHES_AGE)}
        <dl className={LIGNE}>
          <dt className="text-doux">Adresse e-mail</dt>
          <dd className="flex min-h-11 items-center px-3 text-noir [overflow-wrap:anywhere]">{email}</dd>
        </dl>
      </div>
      {/* Un message de réussite disparaît dès qu'on recommence à modifier */}
      {etat.ok && modifie ? null : <MessageFormulaire ok={etat.ok} message={etat.message} />}
      <div className="flex flex-wrap justify-end gap-3">
        <button type="button" onClick={() => setSaisie(valeurs)} disabled={!modifie || enCours} className="bouton-contour disabled:opacity-50">
          Annuler
        </button>
        <button type="submit" disabled={!modifie || enCours} className="btn btn-principal disabled:opacity-50">
          {enCours ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
