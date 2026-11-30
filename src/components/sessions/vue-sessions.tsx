import Link from "next/link";
import { CalendarPlus, ChevronRight, ClipboardList } from "lucide-react";
import { fichierAgenda } from "@/lib/agenda";
import { formaterHoraires, formaterJourIso, partiesDate } from "@/lib/format";
import { aujourdhuiParis, lireProchaineSession, lireSeances, type Seance } from "@/lib/donnees/sessions";
import { CalendrierMois } from "./calendrier-mois";
import { EnteteSessions } from "./entete-sessions";

const jourSemaine = new Intl.DateTimeFormat("fr-FR", { weekday: "long", timeZone: "Europe/Paris" });

/** « Session 1 — Faire le point » devient « Faire le point » : le numéro est déjà écrit à côté. */
const sansNumero = (titre: string) => titre.replace(/^Session \d+\s*[—–-]\s*/i, "");
const numero = (n: number) => String(n).padStart(2, "0");

function TuileDate({ debut }: { debut: string }) {
  const { jour, mois } = partiesDate(debut);
  return (
    <p className="flex w-20 shrink-0 flex-col items-center rounded-2xl border border-black/10 bg-carte py-3 sm:w-24">
      <span className="text-xs uppercase text-doux">{mois}</span>
      <span className="titre-simple text-4xl">{jour.padStart(2, "0")}</span>
      <span className="text-xs text-doux first-letter:uppercase">{jourSemaine.format(new Date(debut))}</span>
    </p>
  );
}

function LigneSession({ s, rang }: { s: Seance; rang: number }) {
  return (
    <li>
      <Link href={`/sessions/${s.id}`} className="accueil-carte carte-survol flex items-center gap-4 border border-black/10 p-4">
        <TuileDate debut={s.debut} />
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-doux">Session {numero(rang)}</span>
          <span className="titre-simple mt-1 block text-lg [overflow-wrap:anywhere]">{sansNumero(s.titre)}</span>
          <span className="mt-1 block text-sm text-doux">{formaterHoraires(s.debut, s.fin)} · En visioconférence</span>
        </span>
        <span aria-hidden className="fleche-ouvrir">
          <ChevronRight className="size-5" />
        </span>
      </Link>
    </li>
  );
}

/** La page Sessions : avancement, prochaine session, suite du parcours et calendrier. Lit la base : sous <Suspense>. */
export async function VueSessions({ searchParams }: { searchParams: PageProps<"/sessions">["searchParams"] }) {
  const [seances, prochaine, parametres] = await Promise.all([lireSeances(), lireProchaineSession(), searchParams]);
  const aujourdhui = aujourdhuiParis();
  const total = seances.length;
  const terminees = seances.filter((s) => s.passee).length;
  const rang = (s: { id: string }) => seances.findIndex((x) => x.id === s.id) + 1;
  const suivantes = seances.filter((s) => !s.passee && s.id !== prochaine?.session.id);
  const passees = seances.filter((s) => s.passee);
  const session = prochaine?.session;

  // Mois affiché au départ : celui de l'adresse (?jour=2026-12-05), sinon la prochaine session, sinon aujourd'hui
  const demande = typeof parametres.jour === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parametres.jour) ? parametres.jour : null;

  return (
    <>
      <EnteteSessions
        action={
          total > 0 ? (
            <a
              href={`data:text/calendar;charset=utf-8,${encodeURIComponent(fichierAgenda(seances))}`}
              download="parcours-finances.ics"
              className="bouton-contour gap-2"
            >
              <CalendarPlus aria-hidden className="size-5" />
              Ajouter à mon agenda
            </a>
          ) : null
        }
      />

      {total > 0 ? (
        <section className="accueil-zone flex flex-wrap items-center gap-x-6 gap-y-3 p-5" aria-label="Avancement du parcours">
          <div>
            <p className="text-sm text-doux">Votre parcours</p>
            <p className="titre-simple">
              {terminees} sur {total} sessions terminées
            </p>
          </div>
          <div aria-hidden className="flex min-w-[12rem] flex-1 gap-1.5">
            {seances.map((s) => (
              <span key={s.id} className={`h-1.5 flex-1 rounded-full ${s.passee ? "bg-accent" : "bg-accent/20"}`} />
            ))}
          </div>
          <p className="text-doux">{Math.round((terminees / total) * 100)} %</p>
        </section>
      ) : null}

      {/* Sur téléphone : prochaine session, calendrier, puis la suite. Sur ordinateur, le calendrier est à droite. */}
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-rows-[auto_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="titre-simple text-xl">À venir</h2>
            <p className="text-sm text-doux">{total} sessions au total</p>
          </div>

          {session ? (
            <article className="accueil-zone flex flex-col gap-5 border border-black/10 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <p className="flex items-center gap-2 text-accent">
                  <span aria-hidden className="size-2 rounded-full bg-accent" />
                  Prochaine session
                </p>
                <p className="text-doux">
                  Session {numero(rang(session))} / {numero(total)}
                </p>
              </div>
              <div className="flex items-center gap-4 sm:gap-5">
                <TuileDate debut={session.debut} />
                <div className="min-w-0">
                  <h3 className="titre-simple text-xl sm:text-2xl [overflow-wrap:anywhere]">{sansNumero(session.titre)}</h3>
                  <p className="mt-2 text-doux">{formaterHoraires(session.debut, session.fin)} · En visioconférence</p>
                </div>
              </div>
              {session.travauxAvant.trim() ? (
                <div className="accueil-carte flex items-start gap-3 p-4">
                  <ClipboardList aria-hidden className="mt-0.5 size-5 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="titre-simple">À préparer avant le {formaterJourIso(session.jour).replace(/^\S+ /, "")}</p>
                    <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-doux [overflow-wrap:anywhere]">{session.travauxAvant}</p>
                  </div>
                </div>
              ) : null}
              <div className="flex flex-wrap gap-3">
                <Link href={`/sessions/${session.id}`} className="btn btn-principal w-full sm:w-auto">
                  Voir la session →
                </Link>
                {session.lienVisio ? (
                  <a href={session.lienVisio} target="_blank" rel="noopener noreferrer" className="bouton-contour w-full justify-center sm:w-auto">
                    Rejoindre la visio
                    <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
                  </a>
                ) : null}
              </div>
            </article>
          ) : (
            <p className="accueil-zone p-5 text-doux">Aucune session à venir.</p>
          )}

        </div>

        <div className="min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <CalendrierMois
            aujourdhui={aujourdhui}
            jourInitial={demande ?? session?.jour ?? aujourdhui}
            prochainJour={session?.jour ?? null}
            seances={seances.map((s) => ({ id: s.id, titre: sansNumero(s.titre), jour: s.jour }))}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {suivantes.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {suivantes.map((s) => (
                <LigneSession key={s.id} s={s} rang={rang(s)} />
              ))}
            </ul>
          ) : null}

          {passees.length > 0 ? (
            <>
              <h2 className="titre-simple mt-2 text-xl">Terminées</h2>
              <ul className="flex flex-col gap-3">
                {passees.map((s) => (
                  <LigneSession key={s.id} s={s} rang={rang(s)} />
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </div>
    </>
  );
}
