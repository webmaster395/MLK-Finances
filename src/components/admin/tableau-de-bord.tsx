import Link from "next/link";
import { ArrowUpRight, Plus } from "lucide-react";
import { TitreDoux } from "@/components/coquille/titre-doux";
import { lireTableauDeBord } from "@/lib/donnees/admin";
import { obtenirPersonne } from "@/lib/auth/personne";
import { formaterHoraires, formaterJourComplet, partiesDate } from "@/lib/format";

const CARTE = "accueil-carte carte-bordee p-5 sm:p-6";
const jourSemaine = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Europe/Paris" });

function Chiffre({ libelle, valeur, detail, href }: { libelle: string; valeur: string; detail: string; href: string }) {
  return (
    <Link href={href} className={`${CARTE} carte-survol flex h-full flex-col`}>
      <span className="flex items-center gap-1.5 text-doux">
        {libelle}
        <ArrowUpRight aria-hidden className="size-4 shrink-0" />
      </span>
      <span className="titre-simple mt-5 text-4xl sm:text-5xl">{valeur}</span>
      <span className="mt-2 text-sm text-doux">{detail}</span>
    </Link>
  );
}

function Etat({ ok, oui, non }: { ok: boolean; oui: string; non: string }) {
  return <span className={`etat ${ok ? "etat-vert" : "etat-orange"}`}>{ok ? oui : non}</span>;
}

/** Anneau « femmes / hommes » avec les nombres et pourcentages ; chaque ligne ouvre la liste filtrée. */
function Repartition({ femmes, hommes, nonRenseigne }: { femmes: number; hommes: number; nonRenseigne: number }) {
  const total = femmes + hommes + nonRenseigne;
  if (total === 0) return <p className="mt-3 text-sm font-semibold">Aucun participant inscrit pour l&apos;instant.</p>;

  const parts = [
    { libelle: "Femmes", nombre: femmes, trait: "stroke-accent", point: "bg-accent", href: "/admin/participants?civilite=madame&role=participant" },
    { libelle: "Hommes", nombre: hommes, trait: "stroke-[#a9b1f8]", point: "bg-[#a9b1f8]", href: "/admin/participants?civilite=monsieur&role=participant" },
    ...(nonRenseigne > 0 ? [{ libelle: "Non renseigné", nombre: nonRenseigne, trait: "stroke-black/15", point: "bg-black/15", href: "" }] : []),
  ];
  const pourcent = (n: number) => Math.round((n / total) * 100);

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-6">
      <div className="relative size-40 shrink-0">
        {/* L'anneau est décoratif : les nombres sont écrits à côté */}
        <svg viewBox="0 0 36 36" className="size-full -rotate-90" aria-hidden>
          {parts.map((part, i) => {
            const avant = parts.slice(0, i).reduce((somme, x) => somme + x.nombre, 0);
            return (
              <circle
                key={part.libelle}
                cx="18"
                cy="18"
                r="15.5"
                fill="none"
                strokeWidth="5"
                pathLength={total}
                strokeDasharray={`${part.nombre} ${total - part.nombre}`}
                strokeDashoffset={-avant}
                className={part.trait}
              />
            );
          })}
        </svg>
        <p className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="titre-simple text-4xl">{total}</span>
          <span className="text-xs font-semibold">participant{total > 1 ? "s" : ""}</span>
        </p>
      </div>
      <ul className="flex min-w-44 flex-1 flex-col gap-1">
        {parts.map((part) => {
          const contenu = (
            <>
              <span aria-hidden className={`size-3.5 shrink-0 rounded-full ${part.point}`} />
              <span className="flex-1 text-sm font-semibold text-noir">{part.libelle}</span>
              <span className="text-sm font-semibold text-noir">{part.nombre}</span>
              <span className="w-11 text-right text-xs">{pourcent(part.nombre)} %</span>
            </>
          );
          return (
            <li key={part.libelle}>
              {part.href ? (
                <Link href={part.href} className="flex min-h-11 items-center gap-3 rounded-[0.7rem] px-2 hover:bg-black/5">
                  {contenu}
                </Link>
              ) : (
                <p className="flex min-h-11 items-center gap-3 px-2">{contenu}</p>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Tableau de bord de l'administrateur. Lit les données de tous les participants : sous <Suspense>. */
export async function TableauDeBordAdmin() {
  const [t, personne] = await Promise.all([lireTableauDeBord(), obtenirPersonne()]);
  const p = t.prochaine;
  const comptes = t.participants + t.administrateurs;
  const realisees = t.seancesTotal - t.seancesAVenir;

  return (
    <div className="flex flex-col gap-5">
      <TitreDoux
        titre={`Bonjour ${personne.prenom || personne.email}`}
        sousTitre="Voici les informations essentielles de votre parcours."
        action={
          <Link href="/admin/messages" className="btn btn-principal w-full gap-2 sm:w-auto">
            <Plus aria-hidden className="size-4" />
            Nouvelle communication
          </Link>
        }
      />

      <ul className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        <li>
          <Chiffre
            libelle="Participants"
            valeur={String(t.participants)}
            detail={`${comptes} compte${comptes > 1 ? "s" : ""} dont ${t.administrateurs} admin`}
            href="/admin/participants"
          />
        </li>
        <li>
          <Chiffre
            libelle="Sessions réalisées"
            valeur={`${realisees} / ${t.seancesTotal}`}
            detail={`${t.seancesAVenir} à venir`}
            href="/admin/seances"
          />
        </li>
        <li>
          <Chiffre libelle="À valider" valeur={String(t.temoignagesAValider)} detail="Témoignages en attente" href="/admin/temoignages" />
        </li>
        <li>
          <Chiffre
            libelle="Témoignages publiés"
            valeur={String(t.temoignagesAffiches)}
            detail="Partagés aux participants"
            href="/admin/temoignages?onglet=affiches"
          />
        </li>
      </ul>

      <div className="grid items-start gap-5 xl:grid-cols-2">
        <section className={CARTE} aria-labelledby="titre-prochaine">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="titre-prochaine" className="titre-simple text-xl">
              Prochaine session
            </h2>
            {p ? (
              <span className="etat etat-lilas">
                Session {p.numero} sur {t.seancesTotal}
              </span>
            ) : null}
          </div>
          {p ? (
            <>
              <Link href={`/admin/seances/${p.id}`} className="accueil-zone mt-5 flex items-center gap-4 p-4 sm:p-5">
                <span className="etat-lilas flex w-20 shrink-0 flex-col items-center rounded-2xl py-3">
                  <span className="text-sm first-letter:uppercase">{partiesDate(p.debut).mois}</span>
                  <span className="text-4xl font-medium leading-tight">{partiesDate(p.debut).jour.padStart(2, "0")}</span>
                  <span className="text-xs first-letter:uppercase">{jourSemaine.format(new Date(p.debut))}</span>
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-doux">{formaterJourComplet(p.debut)}</span>
                  <span className="titre-simple mt-1 block text-xl [overflow-wrap:anywhere]">{p.titre}</span>
                  <span className="mt-1 block text-doux">{formaterHoraires(p.debut, p.fin)} · En visioconférence</span>
                </span>
              </Link>
              <h3 className="mt-6 text-sm font-semibold text-doux">État de préparation</h3>
              <dl className="mt-1 divide-y divide-black/10">
                {[
                  ["Lien de visioconférence", <Etat key="l" ok={p.avecLien} oui="Disponible" non="À ajouter" />],
                  [
                    "Documents",
                    <span key="d" className="font-semibold text-noir">
                      {p.documents} document{p.documents > 1 ? "s" : ""}
                    </span>,
                  ],
                  ["Travail préparatoire", <Etat key="t" ok={p.avecTravail} oui="Renseigné" non="À renseigner" />],
                  ["Visibilité de la session", <Etat key="v" ok={p.publie} oui="Visible par les participants" non="Non publiée" />],
                ].map(([libelle, valeur]) => (
                  <div key={String(libelle)} className="flex flex-wrap items-center justify-between gap-2 py-4">
                    <dt className="text-noir">{libelle}</dt>
                    <dd>{valeur}</dd>
                  </div>
                ))}
              </dl>
            </>
          ) : (
            <p className="mt-4 text-doux">Aucune session à venir.</p>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <section className={CARTE} aria-labelledby="titre-actions">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="titre-actions" className="titre-simple text-xl">
                Actions prioritaires
              </h2>
              {t.temoignagesAValider > 0 ? <span className="etat etat-orange">{t.temoignagesAValider} à traiter</span> : null}
            </div>
            <ul className="mt-2 divide-y divide-black/10">
              {[
                {
                  titre: "Relire les témoignages",
                  detail: t.temoignagesAValider > 0 ? "Vérifier avant publication" : "Aucun témoignage en attente",
                  href: "/admin/temoignages",
                  bouton: "Traiter",
                },
                { titre: "Vérifier les prochaines sessions", detail: "Contenus et liens de visioconférence", href: "/admin/seances", bouton: "Voir" },
              ].map((x) => (
                <li key={x.href} className="flex items-center justify-between gap-3 py-4">
                  <div className="min-w-0">
                    <p className="titre-simple">{x.titre}</p>
                    <p className="mt-1 text-sm text-doux">{x.detail}</p>
                  </div>
                  <Link href={x.href} className="bouton-contour shrink-0">
                    {x.bouton}
                  </Link>
                </li>
              ))}
            </ul>
            {t.seancesTotal > 0 && realisees === 0 ? (
              <p className="etat-lilas mt-3 rounded-2xl p-4">Le parcours n&apos;a pas encore commencé.</p>
            ) : null}
          </section>

          <section className={CARTE} aria-labelledby="titre-repartition">
            <h2 id="titre-repartition" className="titre-simple text-xl">
              Femmes et hommes
            </h2>
            <Repartition {...t.repartition} />
          </section>
        </div>
      </div>
    </div>
  );
}

/** Squelette du tableau de bord (mêmes blocs, en gris). */
export function TableauDeBordChargement() {
  return (
    <div className="flex flex-col gap-5" role="status" aria-live="polite">
      <span className="sr-only">Chargement du tableau de bord…</span>
      <div className="h-20 w-72 max-w-full rounded-2xl bg-black/10 motion-safe:animate-pulse" />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-40 rounded-[1.5rem] bg-black/10 motion-safe:animate-pulse" />
        ))}
      </div>
      <div className="h-96 rounded-[1.5rem] bg-black/10 motion-safe:animate-pulse" />
    </div>
  );
}
