import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

/** Disposition de l'accueil, partagée par la page et son écran de chargement. */
export function CadreAccueil({ salutation, session, aCote }: { salutation: React.ReactNode; session: React.ReactNode; aCote: React.ReactNode }) {
  return (
    <div className="page-douce flex flex-col gap-5 sm:gap-7">
      {salutation}
      <div className="accueil-zone flex flex-col gap-4 p-3 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h2 className="titre-simple text-lg">Votre espace de formation</h2>
          <Link href="/sessions" className="bouton-contour gap-1.5">
            Toutes les sessions
            <ArrowUpRight aria-hidden className="size-4" />
          </Link>
        </div>
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,23rem)]">
          {session}
          <div className="flex flex-col gap-4">{aCote}</div>
        </div>
      </div>
    </div>
  );
}
