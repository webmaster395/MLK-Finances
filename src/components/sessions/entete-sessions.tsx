/** Fil d'Ariane et grand titre de la page Sessions, avec un bouton facultatif à droite. */
export function EnteteSessions({ action }: { action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm text-doux">Mon parcours / Sessions</p>
        <h1 className="titre-simple mt-1 text-3xl sm:text-4xl">Mes sessions</h1>
        <p className="mt-2 text-doux">Retrouvez vos rendez-vous et préparez chaque étape de votre parcours.</p>
      </div>
      {action}
    </div>
  );
}
