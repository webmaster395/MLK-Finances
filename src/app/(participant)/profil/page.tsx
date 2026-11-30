import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { TitreDoux } from "@/components/coquille/titre-doux";
import { FormulaireProfil } from "@/components/profil/formulaire-profil";
import { PhotoProfil } from "@/components/profil/photo-profil";
import { ProfilChargement } from "@/components/profil/profil-chargement";
import { initiales } from "@/lib/auth/initiales";
import { lireProfil } from "@/lib/donnees/profil";
import { PROMOTION } from "@/lib/promotion";

export const metadata: Metadata = { title: "Mon profil" };

export default function Page() {
  return (
    <div className="page-douce flex flex-col gap-6">
      <TitreDoux titre="Mon profil" sousTitre="Vos informations et votre parcours, au même endroit." />
      {/* Le profil est propre à la personne connectée : sous <Suspense>. Le titre reste statique. */}
      <Suspense fallback={<ProfilChargement />}>
        <Contenu />
      </Suspense>
    </div>
  );
}

async function Contenu() {
  const profil = await lireProfil();
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,21rem)_minmax(0,1fr)] lg:gap-8">
      <section className="accueil-zone flex flex-col items-center p-6 text-center">
        <PhotoProfil participantId={profil.id} photoUrl={profil.photoUrl} initiales={initiales(profil.prenom, profil.nom, profil.email)} />
        <h2 className="titre-simple mt-5 text-2xl [overflow-wrap:anywhere]">{`${profil.prenom} ${profil.nom}`.trim() || "Nom à renseigner"}</h2>
        <div className="mt-6 w-full border-t border-black/10 pt-5 text-left">
          <p className="text-sm text-doux">Ma formation</p>
          <p className="titre-simple mt-2 text-lg">Parcours Finances</p>
          <p className="mt-1 text-sm text-doux first-letter:uppercase">{PROMOTION}</p>
          <Link href="/sessions" className="mt-2 inline-flex min-h-11 items-center font-semibold text-accent">
            Voir mes sessions →
          </Link>
        </div>
      </section>

      <section aria-labelledby="titre-infos">
        <h2 id="titre-infos" className="titre-simple text-2xl">
          Informations personnelles
        </h2>
        <p className="mt-2 text-doux">Cliquez sur une information pour la modifier.</p>
        <div className="mt-4">
          <FormulaireProfil
            valeurs={{ civilite: profil.civilite ?? "", prenom: profil.prenom, nom: profil.nom, tranche_age: profil.trancheAge ?? "" }}
            email={profil.email}
          />
        </div>
      </section>
    </div>
  );
}
