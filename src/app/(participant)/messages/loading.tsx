import { EnteteMessages } from "@/components/messages/entete-messages";
import { ListeMessagesChargement } from "@/components/messages/liste-messages";

export default function Loading() {
  return (
    <div className="page-douce flex flex-col gap-5">
      <EnteteMessages />
      <ListeMessagesChargement />
    </div>
  );
}
