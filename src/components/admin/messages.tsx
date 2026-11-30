import { Megaphone, Plus } from "lucide-react";
import { Champ } from "@/components/auth/champ";
import { EtatVide } from "@/components/coquille/etat-vide";
import { TitreDoux } from "@/components/coquille/titre-doux";
import { creerAnnonce, modifierAnnonce, supprimerAnnonce } from "@/lib/admin/actions";
import { lireAnnoncesAdmin, type AnnonceAdmin } from "@/lib/donnees/admin";
import { formaterJourComplet } from "@/lib/format";
import { Fenetre } from "./fenetre";
import { FiltresMessages } from "./filtres-messages";
import { FormulaireAction } from "./formulaire-action";

const CLASSE_CHAMP = "min-h-11 w-full rounded-md border border-black/25 bg-white px-3 text-base font-semibold text-noir";

/** Champs d'un message. Les identifiants sont préfixés pour rester uniques sur la page. */
function ChampsMessage({ prefixe, annonce }: { prefixe: string; annonce?: AnnonceAdmin }) {
  return (
    <>
      <Champ id={`${prefixe}-titre`} name="titre" libelle="Titre (facultatif)" maxLength={150} defaultValue={annonce?.titre} />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${prefixe}-message`} className="text-sm font-semibold text-noir">
          Message
        </label>
        <textarea
          id={`${prefixe}-message`}
          name="message"
          rows={5}
          required
          maxLength={2000}
          defaultValue={annonce?.message}
          className={`${CLASSE_CHAMP} py-2`}
        />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold text-noir">
        <input type="checkbox" name="publie" defaultChecked={annonce?.publie ?? true} className="size-5 accent-accent" />
        Publié (visible tout de suite par les participants)
      </label>
    </>
  );
}

/** Messages de l'équipe : un tableau, et une fenêtre pour écrire, modifier, publier ou supprimer. Sous <Suspense>. */
export async function GestionMessages() {
  const annonces = await lireAnnoncesAdmin();

  return (
    <div className="flex flex-col gap-5">
      <TitreDoux
        titre="Messages"
        sousTitre="Communications de l'équipe aux participants."
        action={
          <Fenetre
            titre="Nouveau message"
            classeBouton="btn btn-principal w-full gap-2 sm:w-auto"
            bouton={
              <>
                <Plus aria-hidden className="size-4" />
                Nouveau message
              </>
            }
          >
            <FormulaireAction action={creerAnnonce} bouton="Enregistrer" viderApresSucces>
              <ChampsMessage prefixe="nouveau" />
            </FormulaireAction>
            <p className="text-sm text-doux">Un message publié apparaît sur l&apos;accueil et dans le mégaphone des participants.</p>
          </Fenetre>
        }
      />

      {annonces.length === 0 ? (
        <EtatVide icone={Megaphone} titre="Aucun message" texte="Écrivez un premier message avec le bouton « Nouveau message »." />
      ) : (
        <FiltresMessages
          lignes={annonces.map((a) => {
            const statut = <span className={`etat ${a.publie ? "etat-vert" : "etat-orange"}`}>{a.publie ? "Publié" : "Brouillon"}</span>;
            const date = formaterJourComplet(a.creeLe);
            return {
              publie: a.publie,
              ligne: (
                <tr key={a.id}>
                  <td className="py-4 pl-1 pr-2 sm:pl-4">
                    <span className="block text-sm text-doux">Équipe MLK</span>
                    <span className="titre-simple block [overflow-wrap:anywhere]">{a.titre || "Sans titre"}</span>
                    <span className="mt-2 flex flex-wrap items-center gap-2 text-sm text-doux sm:hidden">
                      {date}
                      {statut}
                    </span>
                  </td>
                  <td className="hidden px-4 py-4 text-noir sm:table-cell">{date}</td>
                  <td className="hidden px-4 py-4 sm:table-cell">{statut}</td>
                  <td className="py-4 pr-1 text-right sm:pr-4">
                    {/* La clé change après un enregistrement : le formulaire repart des valeurs enregistrées */}
                    <Fenetre key={`${a.publie}-${a.titre}-${a.message}`} titre="Modifier le message" classeBouton="bouton-contour" bouton="Ouvrir">
                      <FormulaireAction action={modifierAnnonce} bouton="Enregistrer">
                        <input type="hidden" name="id" value={a.id} />
                        <ChampsMessage prefixe={a.id} annonce={a} />
                      </FormulaireAction>
                      <div className="border-t border-black/10 pt-3">
                        <FormulaireAction
                          action={supprimerAnnonce}
                          bouton="Supprimer le message"
                          enCoursTexte="Suppression…"
                          style="danger"
                          afficherSucces={false}
                          confirmation="Supprimer définitivement ce message ?"
                        >
                          <input type="hidden" name="id" value={a.id} />
                        </FormulaireAction>
                      </div>
                    </Fenetre>
                  </td>
                </tr>
              ),
            };
          })}
        />
      )}
    </div>
  );
}
