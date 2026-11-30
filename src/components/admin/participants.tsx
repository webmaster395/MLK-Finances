import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronLeft, ChevronRight, UserRound } from "lucide-react";
import { EtatVide } from "@/components/coquille/etat-vide";
import { TitreDoux } from "@/components/coquille/titre-doux";
import { changerRole } from "@/lib/admin/actions";
import { nettoyerRecherche } from "@/lib/admin/validation";
import { CIVILITES, TRANCHES_AGE, civiliteValide, trancheAgeValide } from "@/lib/auth/profil";
import { initiales } from "@/lib/auth/initiales";
import { lireParticipant, lireParticipants, PARTICIPANTS_PAR_PAGE, type FiltresParticipants } from "@/lib/donnees/admin";
import { formaterJourComplet } from "@/lib/format";
import { FiltresParticipants as Filtres } from "./filtres-participants";
import { FormulaireAction } from "./formulaire-action";

const libelleCivilite = (code: string | null) => CIVILITES.find((c) => c.code === code)?.libelle ?? null;
const libelleAge = (code: string | null) => TRANCHES_AGE.find((x) => x.code === code)?.libelle ?? null;

/** Repère « a écrit un témoignage » (affiché, ou en attente de validation). */
function RepereTemoignage({ etat }: { etat: "valide" | "attente" }) {
  return etat === "attente" ? <span className="etat etat-orange">À valider</span> : <span className="etat etat-lilas">A témoigné</span>;
}

function Pastille({ nom }: { nom: string }) {
  const [prenom, ...reste] = nom.split(" ");
  return (
    <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent-clair text-sm font-semibold text-noir">
      {initiales(prenom, reste.join(" "), nom)}
    </span>
  );
}

function adresse(f: FiltresParticipants, page = 1) {
  const params = new URLSearchParams();
  if (f.recherche) params.set("q", f.recherche);
  if (f.civilite) params.set("civilite", f.civilite);
  if (f.trancheAge) params.set("age", f.trancheAge);
  if (f.role) params.set("role", f.role);
  if (f.temoignage) params.set("temoignage", f.temoignage);
  if (page > 1) params.set("page", String(page));
  const texte = params.toString();
  return texte ? `/admin/participants?${texte}` : "/admin/participants";
}

const LIEN_PAGE =
  "inline-flex min-h-11 items-center gap-1.5 rounded-[0.9rem] border border-black/25 bg-white px-4 text-sm font-semibold text-noir hover:bg-black/5";

/**
 * Les personnes inscrites : titre avec les chiffres, filtres, recherche, puis un tableau (24 par page).
 * Lit l'adresse et la base : sous <Suspense>.
 */
export async function ListeParticipants({ searchParams }: { searchParams: Promise<{ [cle: string]: string | string[] | undefined }> }) {
  const parametres = await searchParams;
  const un = (cle: string) => (typeof parametres[cle] === "string" ? (parametres[cle] as string) : "");
  const role = un("role");
  const temoignage = un("temoignage");
  const filtres: FiltresParticipants = {
    recherche: nettoyerRecherche(un("q")),
    civilite: civiliteValide(un("civilite")) ? un("civilite") : "",
    trancheAge: trancheAgeValide(un("age")) ? un("age") : "",
    role: role === "admin" || role === "participant" ? role : "",
    temoignage: temoignage === "avec" || temoignage === "attente" ? temoignage : "",
  };
  const brutPage = Number(un("page"));
  const demandee = Number.isInteger(brutPage) && brutPage > 0 ? brutPage : 1;

  let resultat = await lireParticipants(filtres, demandee);
  // Page trop lointaine (ex. adresse ancienne après un filtre plus étroit) : on affiche la dernière page existante
  if (resultat.personnes.length === 0 && demandee > 1) {
    const premiere = await lireParticipants(filtres, 1);
    resultat = premiere.pages > 1 ? await lireParticipants(filtres, premiere.pages) : premiere;
  }
  const { personnes, total, page, pages, chiffres } = resultat;
  const debut = (page - 1) * PARTICIPANTS_PAR_PAGE + 1;

  const onglets = [
    { cle: "" as const, libelle: "Tous", nombre: chiffres.inscrits },
    { cle: "avec" as const, libelle: "Ont témoigné", nombre: chiffres.ontTemoigne },
    { cle: "attente" as const, libelle: "À valider", nombre: chiffres.aValider },
  ];

  const participants = chiffres.inscrits - chiffres.admins;

  return (
    <div className="flex flex-col gap-5">
      <TitreDoux
        titre="Participants"
        sousTitre={`${chiffres.inscrits} compte${chiffres.inscrits > 1 ? "s" : ""} inscrit${chiffres.inscrits > 1 ? "s" : ""} · ${participants} participant${
          participants > 1 ? "s" : ""
        } · ${chiffres.admins} administrateur${chiffres.admins > 1 ? "s" : ""}`}
      />
      <nav aria-label="Participants" className="flex flex-wrap gap-2">
        {onglets.map((o) => (
          <Link
            key={o.cle || "tous"}
            href={adresse({ ...filtres, temoignage: o.cle })}
            aria-current={filtres.temoignage === o.cle ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-full px-5 text-sm font-semibold ${
              filtres.temoignage === o.cle ? "etat-lilas" : "bouton-contour text-sm"
            }`}
          >
            {o.libelle} ({o.nombre})
          </Link>
        ))}
      </nav>

      <Filtres
        temoignage={filtres.temoignage}
        initial={{ recherche: filtres.recherche, civilite: filtres.civilite, trancheAge: filtres.trancheAge, role: filtres.role }}
      />

      {total === 0 ? (
        <EtatVide icone={UserRound} titre="Aucun résultat" texte="Personne ne correspond à ces filtres. Modifiez la recherche ou effacez les filtres." />
      ) : (
        <>
          <p className="text-sm font-semibold text-noir" aria-live="polite">
            {total} personne{total > 1 ? "s" : ""} · affichage de {debut} à {debut + personnes.length - 1}, par ordre alphabétique
          </p>
          {/* Sur petit écran, les colonnes de détail passent sous le nom */}
          <div className="accueil-carte carte-bordee p-2 sm:p-5">
            <table className="w-full text-left">
              <thead className="hidden lg:table-header-group">
                <tr className="bg-black/5 text-sm text-doux">
                  {["Nom", "Civilité", "Âge", "Rôle", "Témoignage"].map((c) => (
                    <th key={c} scope="col" className="px-4 py-4 font-normal">
                      {c}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-4">
                    <span className="sr-only">Fiche</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10">
                {personnes.map((p) => {
                  const civilite = libelleCivilite(p.civilite);
                  const age = libelleAge(p.trancheAge);
                  const role = p.role === "admin" ? "Admin" : "Participant";
                  return (
                    <tr key={p.id}>
                      <td className="py-4 pl-2 pr-2 lg:pl-4">
                        <span className="flex items-center gap-3">
                          <Pastille nom={p.nom} />
                          <span className="min-w-0">
                            <span className="titre-simple block [overflow-wrap:anywhere]">{p.nom}</span>
                            <span className="mt-1 block text-sm text-doux lg:hidden">
                              {[civilite, age, role].filter(Boolean).join(" · ")}
                            </span>
                            {p.temoignage ? (
                              <span className="mt-1.5 block lg:hidden">
                                <RepereTemoignage etat={p.temoignage} />
                              </span>
                            ) : null}
                          </span>
                        </span>
                      </td>
                      <td className="hidden px-4 py-4 text-noir lg:table-cell">{civilite ?? "—"}</td>
                      <td className="hidden px-4 py-4 text-noir lg:table-cell">{age ?? "—"}</td>
                      <td className="hidden px-4 py-4 text-noir lg:table-cell">{role}</td>
                      <td className="hidden px-4 py-4 lg:table-cell">
                        {p.temoignage ? <RepereTemoignage etat={p.temoignage} /> : <span className="text-doux">—</span>}
                      </td>
                      <td className="py-4 pr-2 text-right lg:pr-4">
                        <Link href={`/admin/participants/${p.id}`} className="bouton-contour">
                          Voir<span className="sr-only"> la fiche de {p.nom}</span>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {pages > 1 ? (
            <nav aria-label="Pages de la liste" className="flex items-center justify-between gap-3">
              {page > 1 ? (
                <Link href={adresse(filtres, page - 1)} className={LIEN_PAGE} rel="prev">
                  <ChevronLeft aria-hidden className="size-4" />
                  Précédente
                </Link>
              ) : (
                <span />
              )}
              <span className="text-sm font-semibold text-noir">
                Page {page} sur {pages}
              </span>
              {page < pages ? (
                <Link href={adresse(filtres, page + 1)} className={LIEN_PAGE} rel="next">
                  Suivante
                  <ChevronRight aria-hidden className="size-4" />
                </Link>
              ) : (
                <span />
              )}
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}

/** Fiche d'une personne : informations en lecture seule et rôle. Sous <Suspense>. */
export async function FicheParticipant({ id }: { id: string }) {
  const p = await lireParticipant(id);
  if (!p) notFound();
  const nomComplet = `${p.prenom} ${p.nom}`.trim() || "Sans nom";
  const informations = [
    ["Civilité", libelleCivilite(p.civilite)],
    ["Prénom", p.prenom],
    ["Nom", p.nom],
    ["Tranche d'âge", libelleAge(p.trancheAge)],
    ["Inscription", formaterJourComplet(p.inscritLe)],
  ];

  return (
    <div className="flex flex-col gap-4">
      <Link href="/admin/participants" className="flex w-fit items-center gap-2 text-sm font-semibold text-noir underline-offset-2 hover:underline">
        <ArrowLeft aria-hidden className="size-4" />
        Tous les participants
      </Link>

      <section className="rounded-[1.25rem] bg-[#232544] p-5 text-white shadow-md sm:p-8">
        <div className="flex items-center gap-4">
          <Pastille nom={nomComplet} />
          <div className="min-w-0">
            <h1 className="titre-charte text-3xl !leading-[1.05] !text-white sm:text-5xl [overflow-wrap:anywhere]">{nomComplet}</h1>
            <p className="mt-2 text-sm text-white/80">{p.role === "admin" ? "Administrateur" : "Participant"}</p>
          </div>
        </div>
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]">
        <section className="accueil-carte p-5 sm:p-6" aria-labelledby="titre-infos">
          <h2 id="titre-infos" className="titre-charte mb-3 text-xl sm:text-2xl">
            Informations
          </h2>
          <dl className="divide-y divide-black/10">
            {informations.map(([libelle, valeur]) => (
              <div key={libelle} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3">
                <dt className="text-sm">{libelle}</dt>
                <dd className="text-sm font-semibold text-noir [overflow-wrap:anywhere]">{valeur || "Non renseigné"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="accueil-carte p-5 sm:p-6" aria-labelledby="titre-role">
          <h2 id="titre-role" className="titre-charte mb-2 text-xl sm:text-2xl">
            Rôle
          </h2>
          {p.estMoi ? (
            <p className="text-sm">C&apos;est votre compte : vous ne pouvez pas changer votre propre rôle.</p>
          ) : p.role === "admin" ? (
            <FormulaireAction
              action={changerRole}
              bouton="Retirer le rôle d'administrateur"
              style="danger"
              confirmation={`Retirer le rôle d'administrateur à ${nomComplet} ?`}
            >
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="role" value="participant" />
              <p className="text-sm">Cette personne est administratrice : elle a accès à toute l&apos;administration.</p>
            </FormulaireAction>
          ) : (
            <FormulaireAction
              action={changerRole}
              bouton="Nommer administrateur"
              style="secondaire"
              confirmation={`Nommer ${nomComplet} administrateur ? Cette personne pourra tout gérer : contenus et participants.`}
            >
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="role" value="admin" />
              <p className="text-sm">Participant. Un administrateur peut tout gérer depuis l&apos;espace d&apos;administration.</p>
            </FormulaireAction>
          )}
        </section>
      </div>
    </div>
  );
}
