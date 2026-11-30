/** Fil d'Ariane et grand titre de la page Témoignages, avec le bouton d'écriture à droite. */
export function EnteteTemoignages({ action }: { action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm text-doux">Mon parcours / Témoignages</p>
        <h1 className="titre-simple mt-1 text-3xl sm:text-4xl">Témoignages</h1>
        <p className="mt-2 text-doux">Des expériences à partager, des progrès à garder en mémoire.</p>
      </div>
      {action}
    </div>
  );
}
