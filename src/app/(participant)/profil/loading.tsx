import { TitreDoux } from "@/components/coquille/titre-doux";
import { ProfilChargement } from "@/components/profil/profil-chargement";

export default function Loading() {
  return (
    <div className="page-douce flex flex-col gap-6">
      <TitreDoux titre="Mon profil" sousTitre="Vos informations et votre parcours, au même endroit." />
      <ProfilChargement />
    </div>
  );
}
