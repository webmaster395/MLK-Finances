"use client";

import { useState } from "react";
import { ChevronRight, ArrowLeft, Download, ExternalLink, FileText, Folder, Link2, Search } from "lucide-react";

export type ElementBibliotheque = {
  id: string;
  titre: string;
  type: "fichier" | "lien";
  /** Adresse du lien externe (null pour un fichier : le téléchargement passe par le site). */
  url: string | null;
  sessionId: string;
};

export type SessionBibliotheque = { id: string; numero: number; titre: string };

const minuscules = (t: string) => t.toLocaleLowerCase("fr-FR");
const supports = (n: number) => `${n} support${n > 1 ? "s" : ""} disponible${n > 1 ? "s" : ""}`;

/**
 * Ressources par session : un dossier par session, qu'on ouvre pour voir ses documents ; la recherche
 * montre directement les documents trouvés. Les données arrivent déjà lues par le serveur.
 */
export function BibliothequeRessources({
  sessions,
  elements,
  erreurFichier,
}: {
  sessions: SessionBibliotheque[];
  elements: ElementBibliotheque[];
  erreurFichier: boolean;
}) {
  const [recherche, setRecherche] = useState("");
  const [ouverte, setOuverte] = useState<string | null>(null);

  const requete = minuscules(recherche.trim());
  const titres = new Map(sessions.map((s) => [s.id, s.titre]));
  const trouves = requete ? elements.filter((e) => minuscules(`${e.titre} ${titres.get(e.sessionId) ?? ""}`).includes(requete)) : [];
  const session = sessions.find((s) => s.id === ouverte);

  return (
    <div className="flex flex-col gap-5">
      {erreurFichier ? (
        <p role="alert" className="rounded-2xl bg-orange/15 px-4 py-3 font-semibold text-[#8f3306]">
          Ce fichier n&apos;est pas disponible pour le moment. Réessayez plus tard ou prévenez l&apos;équipe.
        </p>
      ) : null}

      {/* Un dossier ouvert remplace la liste : on ne voit que son contenu, avec un bouton de retour */}
      {session ? (
        <>
          <button type="button" autoFocus onClick={() => setOuverte(null)} className="bouton-contour w-fit gap-2">
            <ArrowLeft aria-hidden className="size-4" />
            Toutes les sessions
          </button>
          <section className="accueil-zone p-3 sm:p-5" aria-labelledby="titre-dossier">
            <div className="px-1 pb-4">
              <p className="text-sm text-doux">Session {session.numero}</p>
              <h2 id="titre-dossier" className="titre-simple mt-1 text-xl [overflow-wrap:anywhere]">
                {session.titre}
              </h2>
            </div>
            <Documents elements={elements.filter((e) => e.sessionId === session.id)} vide="Aucun support pour cette session pour le moment." />
          </section>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="titre-simple text-xl">Par session</h2>
            <label className="relative block w-full sm:w-80">
              <span className="sr-only">Rechercher une ressource</span>
              <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-doux" />
              <input
                type="search"
                value={recherche}
                onChange={(e) => setRecherche(e.target.value)}
                placeholder="Rechercher une ressource…"
                className="min-h-12 w-full rounded-full border border-black/15 bg-carte pl-11 pr-4 text-base text-noir placeholder:text-doux"
              />
            </label>
          </div>

          {requete ? (
            <section className="accueil-zone p-3 sm:p-5" aria-label="Résultats de la recherche">
              <p className="px-1 pb-3 text-sm text-doux" aria-live="polite">
                {trouves.length} résultat{trouves.length > 1 ? "s" : ""}
              </p>
              <Documents elements={trouves} vide="Aucune ressource trouvée. Modifiez votre recherche." />
            </section>
          ) : sessions.length === 0 ? (
            <p className="accueil-zone p-5 text-doux">Les supports apparaîtront ici dès que les sessions seront publiées.</p>
          ) : (
            <ul className="accueil-zone grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:gap-4 sm:p-5 xl:grid-cols-3">
              {sessions.map((s) => (
                <li key={s.id} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setOuverte(s.id);
                      window.scrollTo({ top: 0 });
                    }}
                    className="accueil-carte carte-bordee carte-survol flex h-full w-full items-center gap-4 p-3 text-left sm:flex-col sm:items-start sm:gap-5 sm:p-5"
                  >
                    <span aria-hidden className="pastille-icone shrink-0 bg-accent-clair text-accent">
                      <Folder className="size-6" strokeWidth={1.5} />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-sm text-doux">Session {s.numero}</span>
                      <span className="titre-simple mt-1 text-base [overflow-wrap:anywhere] sm:text-lg">{s.titre}</span>
                      <span className="mt-1 text-sm text-doux sm:mt-2">{supports(elements.filter((e) => e.sessionId === s.id).length)}</span>
                    </span>
                    <span className="ml-auto flex shrink-0 items-center gap-2 text-sm font-semibold text-accent sm:ml-0 sm:mt-auto">
                      <span className="hidden sm:inline">Ouvrir le dossier</span>
                      <span aria-hidden className="fleche-ouvrir">
                        <ChevronRight className="size-5" />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function Documents({ elements, vide }: { elements: ElementBibliotheque[]; vide: string }) {
  if (elements.length === 0) return <p className="accueil-carte p-5 text-doux">{vide}</p>;

  return (
    <ul className="flex flex-col gap-3">
      {elements.map((e) => {
        const estLien = e.type === "lien" && Boolean(e.url);
        const Icone = estLien ? Link2 : FileText;
        const Action = estLien ? ExternalLink : Download;
        return (
          <li key={e.id}>
            {/* Lien simple, sans préchargement : le téléchargement crée un lien signé de 60 secondes à chaque clic */}
            <a
              href={estLien ? e.url! : `/ressources/${e.id}/telecharger`}
              target={estLien ? "_blank" : undefined}
              rel={estLien ? "noopener noreferrer" : undefined}
              className="accueil-carte carte-bordee carte-survol flex items-center gap-4 p-4"
            >
              <span aria-hidden className="pastille-icone shrink-0 bg-accent-clair text-accent">
                <Icone className="size-6" strokeWidth={1.5} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="titre-simple block [overflow-wrap:anywhere]">{e.titre}</span>
                <span className="mt-1 block text-sm text-doux">{estLien ? "Lien (Canva…)" : "PDF à télécharger"}</span>
                {estLien ? <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span> : null}
              </span>
              <span aria-hidden className="fleche-ouvrir">
                <Action className="size-4" />
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
