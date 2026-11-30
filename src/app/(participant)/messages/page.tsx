import type { Metadata } from "next";
import { Suspense } from "react";
import { EnteteMessages } from "@/components/messages/entete-messages";
import { ListeMessages, ListeMessagesChargement } from "@/components/messages/liste-messages";

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return (
    <div className="page-douce flex flex-col gap-5">
      <EnteteMessages />
      {/* La liste lit la base : sous <Suspense>. Le titre reste statique. */}
      <Suspense fallback={<ListeMessagesChargement />}>
        <ListeMessages />
      </Suspense>
    </div>
  );
}
