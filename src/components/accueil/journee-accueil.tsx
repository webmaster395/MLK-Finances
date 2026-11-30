import Link from "next/link";
import { CalendarDays, Video } from "lucide-react";
import { formaterHoraires, formaterJourIso } from "@/lib/format";
import { lireProchaineSession, lireSeances, type Seance } from "@/lib/donnees/sessions";

const CADRE = "accueil-carte p-5 sm:p-8";
const SURTITRE = "text-sm text-doux";
const TITRE = "titre-simple mt-2 max-w-3xl text-xl sm:text-2xl [overflow-wrap:anywhere]";

function Icone() {
  return (
    <span aria-hidden className="pastille-icone bg-accent-clair text-accent">
      <CalendarDays className="size-6" strokeWidth={1.5} />
    </span>
  );
}

/** Où en est le parcours : un segment par session (terminées en plein, la prochaine à moitié). */
function Progression({ seances, prochaineId }: { seances: Seance[]; prochaineId?: string }) {
  const total = seances.length;
  if (total === 0) return null;
  const terminees = seances.filter((s) => s.passee).length;
  const rang = seances.findIndex((s) => s.id === prochaineId) + 1;
  const legende =
    rang === 0
      ? "Toutes les sessions sont terminées."
      : terminees === 0
        ? `Votre parcours commence le ${formaterJourIso(seances[rang - 1].jour)}.`
        : `Prochaine étape : la session ${rang} sur ${total}.`;

  return (
    <div className="mt-6 border-t border-black/10 pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="titre-simple">Votre progression</p>
        <p className="text-sm text-doux">
          {terminees} / {total} sessions
        </p>
      </div>
      {/* Les segments sont décoratifs : le nombre et la phrase disent la même chose */}
      <div aria-hidden className="mt-3 flex gap-1.5">
        {seances.map((s) => (
          <span
            key={s.id}
            className={`h-2 flex-1 rounded-full ${s.passee ? "bg-accent" : s.id === prochaineId ? "bg-accent/50" : "bg-black/10"}`}
          />
        ))}
      </div>
      <p className="mt-3 text-sm text-doux">{legende}</p>
    </div>
  );
}

/** Carte principale de l'accueil : la prochaine session (date, visioconférence). Lit les données de la personne : sous <Suspense>. */
export async function JourneeAccueil() {
  const [prochaine, seances] = await Promise.all([lireProchaineSession(), lireSeances()]);

  if (!prochaine) {
    return (
      <section className={CADRE} aria-labelledby="titre-journee">
        <Icone />
        <p className={`${SURTITRE} mt-6`}>Prochaine session</p>
        <h2 id="titre-journee" className={TITRE}>
          Aucune session à venir
        </h2>
        <p className="mt-3 max-w-md leading-7 text-doux">Elle apparaîtra ici dès qu&apos;elle sera planifiée.</p>
        <Progression seances={seances} />
      </section>
    );
  }

  const { session, joursRestants: reste } = prochaine;

  return (
    <section className={CADRE} aria-labelledby="titre-journee">
      <div className="flex items-start justify-between gap-4">
        <Icone />
        <span className="shrink-0 rounded-full bg-black/5 px-3.5 py-1.5 text-sm text-doux">
          {reste <= 0 ? "Aujourd'hui" : `J-${reste}`}
        </span>
      </div>
      <p className={`${SURTITRE} mt-6`}>Prochaine session</p>
      <h2 id="titre-journee" className={TITRE}>
        {session.titre}
      </h2>

      <div className="mt-4 leading-7 text-doux">
        <p className="first-letter:uppercase">{formaterJourIso(session.jour)}</p>
        <p>{formaterHoraires(session.debut, session.fin)} · En visioconférence</p>
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        {session.lienVisio ? (
          <a href={session.lienVisio} target="_blank" rel="noopener noreferrer" className="btn btn-principal w-full gap-2 sm:w-auto">
            <Video aria-hidden className="size-5" />
            Rejoindre la visioconférence
            <span className="sr-only"> (s&apos;ouvre dans un nouvel onglet)</span>
          </a>
        ) : null}
        <Link href={`/sessions/${session.id}`} className="bouton-contour w-full justify-center sm:w-auto">
          Voir la session →
        </Link>
      </div>
      <Progression seances={seances} prochaineId={session.id} />
    </section>
  );
}

/** Pendant le chargement : la carte avec des lignes grisées. */
export function JourneeAccueilChargement() {
  return (
    <section className={CADRE} role="status" aria-live="polite">
      <span className="sr-only">Chargement de la prochaine session…</span>
      <Icone />
      <p className={`${SURTITRE} mt-6`}>Prochaine session</p>
      <div className="mt-3 flex flex-col gap-4 motion-safe:animate-pulse">
        <div className="h-9 w-3/4 rounded bg-black/10" />
        <div className="h-5 w-1/2 rounded bg-black/10" />
        <div className="h-11 w-60 max-w-full rounded-full bg-black/10" />
      </div>
    </section>
  );
}
