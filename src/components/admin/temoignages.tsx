import Link from "next/link";
import { MessageCircle, Plus, Quote } from "lucide-react";
import { Champ } from "@/components/auth/champ";
import { Avatar } from "@/components/profil/avatar";
import { EtatVide } from "@/components/coquille/etat-vide";
import { TitreDoux } from "@/components/coquille/titre-doux";
import { changerValidation, creerTemoignage, modifierTemoignage, supprimerPhotoTemoignage, supprimerTemoignage } from "@/lib/admin/actions";
import { lireTemoignagesAdmin, type OngletTemoignages, type TemoignageAdmin } from "@/lib/donnees/admin";
import { formaterJourComplet, partiesDate } from "@/lib/format";
import { BoiteTemoignages } from "./boite-temoignages";
import { EnvoiPhotoTemoignage } from "./envoi-photo-temoignage";
import { Fenetre } from "./fenetre";
import { FiltreSessionTemoignages } from "./filtre-session-temoignages";
import { FormulaireAction } from "./formulaire-action";

type Sessions = { id: string; titre: string }[];

const CLASSE_CHAMP = "min-h-11 w-full rounded-md border border-black/25 bg-white px-3 text-base font-semibold text-noir";

function initiales(nom: string) {
  const mots = nom.replace(/\[[^\]]*\]/g, "").trim().split(/\s+/).filter(Boolean);
  return mots.slice(0, 2).map((m) => m[0]?.toUpperCase() ?? "").join("") || "?";
}

function ChampsTemoignage({ prefixe, sessions, t }: { prefixe: string; sessions: Sessions; t?: TemoignageAdmin }) {
  return (
    <>
      <Champ id={`${prefixe}-nom`} name="nom" libelle="Prénom affiché" required maxLength={100} defaultValue={t?.nom} placeholder="Ex. : Léa (le prénom seul)" />
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${prefixe}-session`} className="text-sm font-semibold text-noir">
          Session
        </label>
        <select id={`${prefixe}-session`} name="session_id" defaultValue={t?.sessionId ?? ""} className={CLASSE_CHAMP}>
          <option value="">En général (tout le parcours)</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.id}>
              {s.titre}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${prefixe}-texte`} className="text-sm font-semibold text-noir">
          Témoignage
        </label>
        <textarea id={`${prefixe}-texte`} name="texte" rows={5} required maxLength={1000} defaultValue={t?.texte} className={`${CLASSE_CHAMP} py-2`} />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2.5 font-semibold text-noir">
        <input type="checkbox" name="valide" defaultChecked={t?.valide ?? false} className="size-5 accent-accent" />
        Affiché aux participants
      </label>
    </>
  );
}

const courte = (titre: string | null) => titre?.split(" — ")[0] ?? "En général";

/** Une ligne de la liste : qui, quand, et le début du texte. */
function Resume({ t }: { t: TemoignageAdmin }) {
  const { jour, mois } = partiesDate(t.creeLe);

  return (
    <>
      <span className="flex items-center gap-3">
        <Avatar photoUrl={t.photoUrl} initiales={initiales(t.nom)} taille="size-11" texteTaille="text-sm" />
        <span className="min-w-0 flex-1">
          <span className="titre-simple block [overflow-wrap:anywhere]">{t.nom}</span>
          <span className="block text-sm text-doux">
            {jour} {mois} · {courte(t.session)}
          </span>
        </span>
        {t.valide ? null : (
          <>
            <span aria-hidden className="size-2.5 shrink-0 rounded-full bg-orange" />
            <span className="sr-only">À valider</span>
          </>
        )}
      </span>
      <span className="mt-2 block truncate text-doux">{t.texte}</span>
    </>
  );
}

/** Le témoignage choisi, en entier, avec ses actions. */
function Detail({ t, sessions }: { t: TemoignageAdmin; sessions: Sessions }) {
  return (
    <article className="flex flex-col gap-6" aria-label={`Témoignage de ${t.nom}`}>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar photoUrl={t.photoUrl} initiales={initiales(t.nom)} taille="size-14" texteTaille="text-base" />
        <div className="min-w-0 flex-1">
          <h2 className="titre-simple text-xl [overflow-wrap:anywhere]">{t.nom}</h2>
          <p className="mt-1 text-sm text-doux">
            {formaterJourComplet(t.creeLe)} · {courte(t.session)}
          </p>
        </div>
        <span className={`etat ${t.valide ? "etat-vert" : "etat-orange"}`}>{t.valide ? "Publié" : "À valider"}</span>
      </div>

      <div>
        <Quote aria-hidden className="size-6 text-accent" strokeWidth={1.75} />
        <p className="mt-3 whitespace-pre-line text-xl leading-9 text-noir [overflow-wrap:anywhere]">« {t.texte} »</p>
      </div>

      <div className="accueil-zone p-4 sm:p-5">
        <p className="titre-simple">{t.valide ? "Publié" : "En attente de publication"}</p>
        <p className="mt-1 text-sm text-doux">
          {t.valide ? "Ce témoignage est visible par tous les participants." : "Ce témoignage ne sera visible qu'après validation."}
        </p>
      </div>

      <div className="flex flex-wrap items-start gap-3">
        <FormulaireAction
          key={t.valide ? "retirer" : "valider"}
          action={changerValidation}
          bouton={t.valide ? "Ne plus afficher" : "Valider et publier"}
          enCoursTexte="…"
          style={t.valide ? "secondaire" : "principal"}
          afficherSucces={false}
        >
          <input type="hidden" name="id" value={t.id} />
          <input type="hidden" name="valide" value={t.valide ? "non" : "oui"} />
        </FormulaireAction>
        {/* La clé change après un enregistrement : le formulaire repart des valeurs enregistrées */}
        <Fenetre key={`${t.valide}-${t.nom}-${t.sessionId}-${t.texte}`} titre="Modifier le témoignage" classeBouton="bouton-contour" bouton="Modifier">
          <FormulaireAction action={modifierTemoignage} bouton="Enregistrer">
            <input type="hidden" name="id" value={t.id} />
            <ChampsTemoignage prefixe={t.id} sessions={sessions} t={t} />
          </FormulaireAction>
          <div className="border-t border-black/10 pt-3">
            <EnvoiPhotoTemoignage temoignageId={t.id} remplacement={Boolean(t.photoPath)} />
            {t.photoPath ? (
              <div className="mt-2">
                <FormulaireAction
                  action={supprimerPhotoTemoignage}
                  bouton="Retirer la photo"
                  enCoursTexte="…"
                  style="danger"
                  afficherSucces={false}
                  confirmation="Retirer la photo de ce témoignage ?"
                >
                  <input type="hidden" name="id" value={t.id} />
                </FormulaireAction>
              </div>
            ) : null}
          </div>
        </Fenetre>
        <FormulaireAction
          action={supprimerTemoignage}
          bouton="Supprimer"
          enCoursTexte="…"
          style="danger"
          afficherSucces={false}
          confirmation="Supprimer définitivement ce témoignage (et sa photo) ?"
          className="items-end sm:ml-auto"
        >
          <input type="hidden" name="id" value={t.id} />
        </FormulaireAction>
      </div>
    </article>
  );
}

function adresse(onglet: OngletTemoignages, filtre: string, page = 1) {
  const params = new URLSearchParams();
  if (onglet !== "a-valider") params.set("onglet", onglet);
  if (filtre) params.set("session", filtre);
  if (page > 1) params.set("page", String(page));
  const texte = params.toString();
  return texte ? `/admin/temoignages?${texte}` : "/admin/temoignages";
}

const LIEN_PAGE =
  "inline-flex min-h-11 items-center gap-1.5 rounded-[0.9rem] border border-black/25 bg-white px-4 text-sm font-semibold text-noir hover:bg-black/5";

/**
 * Administration des témoignages partagés : onglets « À valider », « Publiés » et « Tous », filtre par session,
 * liste et détail, 20 par page. Lit l'adresse et la base : sous <Suspense>.
 */
export async function GestionTemoignages({ searchParams }: { searchParams: Promise<{ [cle: string]: string | string[] | undefined }> }) {
  const parametres = await searchParams;
  const onglet: OngletTemoignages = parametres.onglet === "affiches" || parametres.onglet === "tous" ? parametres.onglet : "a-valider";
  const brutPage = typeof parametres.page === "string" ? Number(parametres.page) : 1;
  const demandee = Number.isInteger(brutPage) && brutPage > 0 ? brutPage : 1;
  const brutSession = typeof parametres.session === "string" ? parametres.session : "";
  const { temoignages, aValider, affiches, page, pages, filtre, sessions } = await lireTemoignagesAdmin(onglet, demandee, brutSession);

  const onglets = [
    { cle: "a-valider" as const, libelle: "À valider", nombre: aValider },
    { cle: "affiches" as const, libelle: "Publiés", nombre: affiches },
    { cle: "tous" as const, libelle: "Tous", nombre: aValider + affiches },
  ];
  const filtres = [
    { cle: "", libelle: "Toutes les sessions" },
    { cle: "general", libelle: "En général" },
    ...sessions.map((s) => ({ cle: s.id, libelle: s.titre.split(" — ")[0] })),
  ];

  return (
    <div className="flex flex-col gap-5">
      <TitreDoux
        titre="Témoignages"
        sousTitre="Relisez et publiez les témoignages des participants. Les notes privées ne sont jamais affichées ici."
        action={
          <Fenetre
            titre="Ajouter un témoignage"
            classeBouton="btn btn-principal w-full gap-2 sm:w-auto"
            bouton={
              <>
                <Plus aria-hidden className="size-4" />
                Ajouter un témoignage
              </>
            }
          >
            <FormulaireAction action={creerTemoignage} bouton="Ajouter" enCoursTexte="Ajout…" viderApresSucces>
              <ChampsTemoignage prefixe="nouveau" sessions={sessions} />
            </FormulaireAction>
            <p className="text-sm text-doux">La photo s&apos;ajoute une fois le témoignage enregistré (bouton « Modifier »).</p>
          </Fenetre>
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Témoignages" className="flex flex-wrap gap-2">
          {onglets.map((o) => (
            <Link
              key={o.cle}
              href={adresse(o.cle, filtre)}
              aria-current={onglet === o.cle ? "page" : undefined}
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold ${
                onglet === o.cle ? "etat-lilas" : "bouton-contour text-sm"
              }`}
            >
              {o.libelle} <span className="font-normal">{o.nombre}</span>
            </Link>
          ))}
        </nav>
        <FiltreSessionTemoignages valeur={filtre} choix={filtres.map((f) => ({ ...f, adresse: adresse(onglet, f.cle) }))} />
      </div>

      {temoignages.length === 0 ? (
        <EtatVide
          icone={MessageCircle}
          titre={onglet === "affiches" ? "Aucun témoignage publié" : onglet === "tous" ? "Aucun témoignage partagé" : "Rien à valider"}
          texte={onglet === "affiches" ? "Les témoignages validés apparaîtront ici." : "Les nouveaux témoignages partagés apparaîtront ici."}
        />
      ) : (
        <BoiteTemoignages
          key={`${onglet}-${filtre}-${page}`}
          plusieursPages={pages > 1}
          entrees={temoignages.map((t) => ({
            id: t.id,
            recherche: `${t.nom} ${t.texte}`,
            resume: <Resume t={t} />,
            detail: <Detail t={t} sessions={sessions} />,
          }))}
        />
      )}

      {pages > 1 ? (
        <nav aria-label="Pages des témoignages" className="flex items-center justify-between gap-3">
          {page > 1 ? (
            <Link href={adresse(onglet, filtre, page - 1)} className={LIEN_PAGE} rel="prev">
              Précédente
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm font-semibold text-noir">
            Page {page} sur {pages}
          </span>
          {page < pages ? (
            <Link href={adresse(onglet, filtre, page + 1)} className={LIEN_PAGE} rel="next">
              Suivante
            </Link>
          ) : (
            <span />
          )}
        </nav>
      ) : null}
    </div>
  );
}
