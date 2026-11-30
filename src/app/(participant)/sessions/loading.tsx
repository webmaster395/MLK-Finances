import { CalendrierChargement } from "@/components/sessions/calendrier-chargement";
import { EnteteSessions } from "@/components/sessions/entete-sessions";

export default function Loading() {
  return (
    <div className="page-douce flex flex-col gap-5">
      <EnteteSessions />
      <CalendrierChargement />
    </div>
  );
}
