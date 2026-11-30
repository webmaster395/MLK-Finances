import { Megaphone } from "lucide-react";
import { EtatVide } from "@/components/coquille/etat-vide";
import { lireMessages } from "@/lib/donnees/annonces";
import { formaterJourComplet, partiesDate } from "@/lib/format";
import { BoiteMessages } from "./boite-messages";

/** Les messages de l'équipe (du plus récent au plus ancien). Lit la base : sous <Suspense>. */
export async function ListeMessages() {
  const messages = await lireMessages();

  if (messages.length === 0) {
    return (
      <EtatVide
        icone={Megaphone}
        titre="Aucun message pour le moment"
        texte="Les annonces et informations importantes de l'équipe apparaîtront ici dès qu'elles seront publiées."
      />
    );
  }

  return (
    <BoiteMessages
      messages={messages.map((m) => {
        const { jour, mois } = partiesDate(m.cree_le);
        return { id: m.id, titre: m.titre, message: m.message, jour: formaterJourComplet(m.cree_le), jourCourt: `${jour} ${mois}` };
      })}
    />
  );
}

/** Squelette pendant le chargement des messages. */
export function ListeMessagesChargement() {
  return (
    <div className="accueil-zone grid gap-4 p-3 sm:p-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]" role="status" aria-live="polite">
      <span className="sr-only">Chargement des messages…</span>
      <div className="h-64 rounded-[1.5rem] bg-black/10 motion-safe:animate-pulse" />
      <div className="h-96 rounded-[1.5rem] bg-black/10 motion-safe:animate-pulse" />
    </div>
  );
}
