/** Fichier d'agenda (format iCalendar) : une entrée par session, à ouvrir dans Google, Apple ou Outlook. */
export type EvenementAgenda = { id: string; titre: string; debut: string; fin: string | null; lienVisio: string | null };

const DEUX_HEURES = 2 * 60 * 60 * 1000;

const dateUtc = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const echapper = (t: string) => t.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");

export function fichierAgenda(evenements: EvenementAgenda[]): string {
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//MLK Parcours Finances//FR"];
  for (const e of evenements) {
    const debut = new Date(e.debut);
    const fin = e.fin ? new Date(e.fin) : new Date(debut.getTime() + DEUX_HEURES);
    lignes.push(
      "BEGIN:VEVENT",
      `UID:${e.id}@mlk-parcours-finances`,
      `DTSTAMP:${dateUtc(debut)}`,
      `DTSTART:${dateUtc(debut)}`,
      `DTEND:${dateUtc(fin)}`,
      `SUMMARY:${echapper(e.titre)}`,
      `DESCRIPTION:${echapper(e.lienVisio ? `Visioconférence : ${e.lienVisio}` : "En visioconférence")}`,
      "END:VEVENT",
    );
  }
  lignes.push("END:VCALENDAR");
  return `${lignes.join("\r\n")}\r\n`;
}
