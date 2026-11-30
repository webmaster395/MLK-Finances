"use server";

import { revalidatePath } from "next/cache";
import { cheminPhoto, verifierProfil } from "@/lib/auth/profil";
import { creerClientServeur } from "@/lib/supabase/serveur";

export type ResultatPhoto = { ok: boolean; message?: string };

/** Le menu (photo) et la page se mettent à jour. */
function actualiser() {
  revalidatePath("/", "layout");
}

export type EtatProfil = { ok?: boolean; message?: string };

/**
 * Modifie les informations de la personne connectée, et d'elle seule : l'identifiant vient de sa session,
 * jamais du formulaire. Ni l'adresse e-mail ni le rôle ne changent ici (la base le refuse aussi).
 */
export async function modifierProfil(_: EtatProfil, formData: FormData): Promise<EtatProfil> {
  const texte = (champ: string) => String(formData.get(champ) ?? "").trim();
  const saisie = { civilite: texte("civilite"), prenom: texte("prenom"), nom: texte("nom"), tranche_age: texte("tranche_age") };
  const erreur = verifierProfil(saisie);
  if (erreur) return { message: erreur };

  const supabase = await creerClientServeur();
  const { data: utilisateur } = await supabase.auth.getUser();
  if (!utilisateur.user) return { message: "Votre session a expiré. Reconnectez-vous." };

  const { data, error } = await supabase.from("profils").update(saisie).eq("id", utilisateur.user.id).select("id");
  if (error || !data?.length) return { message: "Impossible d'enregistrer vos informations. Réessayez dans un instant." };

  actualiser();
  return { ok: true, message: "Vos informations sont enregistrées." };
}

/**
 * Enregistre la photo APRÈS son envoi vers le stockage (fait depuis le navigateur).
 * Aucun fichier ne passe par cette action ; le chemin est calculé ici.
 */
export async function enregistrerPhoto(): Promise<ResultatPhoto> {
  const supabase = await creerClientServeur();
  const { data: utilisateur } = await supabase.auth.getUser();
  if (!utilisateur.user) return { ok: false, message: "Votre session a expiré. Reconnectez-vous." };
  const id = utilisateur.user.id;

  const { data: fichiers } = await supabase.storage.from("photos").list(id, { search: "avatar" });
  if (!fichiers?.some((f) => f.name === "avatar")) return { ok: false, message: "La photo n'a pas été reçue. Réessayez." };

  const { error } = await supabase.from("profils").update({ photo_path: cheminPhoto(id) }).eq("id", id);
  if (error) return { ok: false, message: "Impossible d'enregistrer votre photo. Réessayez dans un instant." };

  actualiser();
  return { ok: true };
}

/** Supprime la photo (le fichier et la référence dans le profil). */
export async function supprimerPhoto(): Promise<ResultatPhoto> {
  const supabase = await creerClientServeur();
  const { data: utilisateur } = await supabase.auth.getUser();
  if (!utilisateur.user) return { ok: false, message: "Votre session a expiré. Reconnectez-vous." };
  const id = utilisateur.user.id;

  await supabase.storage.from("photos").remove([cheminPhoto(id)]);
  const { error } = await supabase.from("profils").update({ photo_path: null }).eq("id", id);
  if (error) return { ok: false, message: "Impossible de supprimer votre photo. Réessayez dans un instant." };

  actualiser();
  return { ok: true };
}
