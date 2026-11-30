/** Grand titre en écriture simple : fil d'Ariane facultatif, sous-titre, et une action à droite. */
export function TitreDoux({ fil, titre, sousTitre, action }: { fil?: string; titre: string; sousTitre?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        {fil ? <p className="text-sm text-doux">{fil}</p> : null}
        <h1 className="titre-simple mt-1 text-3xl sm:text-4xl [overflow-wrap:anywhere]">{titre}</h1>
        {sousTitre ? <p className="mt-2 text-doux">{sousTitre}</p> : null}
      </div>
      {action}
    </div>
  );
}
