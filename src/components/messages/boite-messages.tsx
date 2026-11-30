"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ChevronRight, Check, Megaphone } from "lucide-react";
import { useMessagesLus } from "./messages-lus";

export type MessageAffiche = { id: string; titre: string; message: string; jour: string; jourCourt: string };

const PASTILLE = "min-h-11 rounded-full px-5 text-sm font-semibold transition";

/** Les annonces : la liste à gauche (toutes ou non lues), le message choisi à droite. */
export function BoiteMessages({ messages }: { messages: MessageAffiche[] }) {
  const { estNonLu, marquerLu } = useMessagesLus();
  const [filtre, setFiltre] = useState<"tous" | "non-lus">("tous");
  const [choisi, setChoisi] = useState(messages[0].id);
  const detail = useRef<HTMLElement>(null);

  const nonLus = messages.filter((m) => estNonLu(m.id));
  const visibles = filtre === "tous" ? messages : nonLus;
  const message = messages.find((m) => m.id === choisi) ?? messages[0];

  return (
    <div className="accueil-zone grid items-start gap-4 p-3 sm:p-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <section className="accueil-carte p-4 sm:p-6" aria-labelledby="titre-annonces">
        <div className="flex items-baseline justify-between gap-3">
          <h2 id="titre-annonces" className="titre-simple text-xl">
            Annonces
          </h2>
          <p className="text-sm text-doux" aria-live="polite">
            {nonLus.length} non lu{nonLus.length > 1 ? "s" : ""}
          </p>
        </div>
        <div className="mt-4 flex gap-2" role="group" aria-label="Filtrer les annonces">
          {(
            [
              ["tous", "Tous"],
              ["non-lus", "Non lus"],
            ] as const
          ).map(([cle, libelle]) => (
            <button
              key={cle}
              type="button"
              onClick={() => setFiltre(cle)}
              aria-pressed={filtre === cle}
              className={`${PASTILLE} ${filtre === cle ? "bg-accent text-white" : "bg-black/5 text-noir hover:bg-black/10"}`}
            >
              {libelle}
            </button>
          ))}
        </div>

        {visibles.length === 0 ? (
          <p className="mt-4 text-sm text-doux">Vous avez tout lu.</p>
        ) : (
          <ul className="mt-4 flex flex-col gap-2">
            {visibles.map((m) => (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => {
                    setChoisi(m.id);
                    // Sur téléphone, le message est sous la liste : on l'amène à l'écran
                    requestAnimationFrame(() => detail.current?.scrollIntoView({ block: "nearest" }));
                  }}
                  aria-current={m.id === message.id ? "true" : undefined}
                  className={`flex w-full items-center gap-3 rounded-2xl border p-4 text-left ${
                    m.id === message.id ? "border-accent/40 bg-accent/10" : "border-black/10 hover:bg-black/5"
                  }`}
                >
                  <span className="flex min-w-0 flex-1 flex-col items-start gap-2">
                  <span className="flex items-center gap-2 text-sm text-doux">
                    {estNonLu(m.id) ? (
                      <>
                        <span aria-hidden className="size-2 rounded-full bg-accent" />
                        <span className="sr-only">Non lu.</span>
                      </>
                    ) : null}
                    Équipe MLK · {m.jourCourt}
                  </span>
                  <span className="titre-simple [overflow-wrap:anywhere]">{m.titre || m.message.slice(0, 80)}</span>
                  </span>
                  <span aria-hidden className="fleche-ouvrir">
                    <ChevronRight className="size-5" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <article ref={detail} className="accueil-carte p-5 sm:p-7">
        <div className="flex items-center gap-4 border-b border-black/10 pb-5">
          <span aria-hidden className="pastille-icone shrink-0 bg-accent-clair text-accent">
            <Megaphone className="size-6" strokeWidth={1.5} />
          </span>
          <div className="min-w-0">
            <p className="titre-simple">Équipe Parcours Finances</p>
            <p className="mt-1 text-sm text-doux">{message.jour}</p>
          </div>
        </div>
        {message.titre ? <h2 className="titre-simple mt-6 text-2xl sm:text-3xl [overflow-wrap:anywhere]">{message.titre}</h2> : null}
        <p className="mt-4 whitespace-pre-line leading-8 text-doux [overflow-wrap:anywhere]">{message.message}</p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/10 pt-5">
          <Link href="/sessions" className="bouton-contour">
            Voir les sessions →
          </Link>
          {estNonLu(message.id) ? (
            <button type="button" onClick={() => marquerLu(message.id)} className="min-h-11 text-sm font-semibold text-accent">
              Marquer comme lu
            </button>
          ) : (
            <p className="flex items-center gap-1.5 text-sm text-doux">
              <Check aria-hidden className="size-4" />
              Lu
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
