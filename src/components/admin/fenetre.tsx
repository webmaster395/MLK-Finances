"use client";

import { useId, useRef, type ReactNode } from "react";

/** Un bouton qui ouvre un contenu dans une fenêtre par-dessus la page (fermeture : « Fermer » ou la touche Échap). */
export function Fenetre({ bouton, classeBouton, titre, children }: { bouton: ReactNode; classeBouton: string; titre: string; children: ReactNode }) {
  const fenetre = useRef<HTMLDialogElement>(null);
  const idTitre = useId();

  return (
    <>
      <button type="button" onClick={() => fenetre.current?.showModal()} aria-haspopup="dialog" className={classeBouton}>
        {bouton}
      </button>
      <dialog ref={fenetre} aria-labelledby={idTitre} className="fenetre p-5 text-left sm:p-7">
        <h2 id={idTitre} className="titre-simple mb-4 text-xl">
          {titre}
        </h2>
        <div className="flex flex-col gap-4">{children}</div>
        <button type="button" onClick={() => fenetre.current?.close()} className="bouton-contour mt-4">
          Fermer
        </button>
      </dialog>
    </>
  );
}
