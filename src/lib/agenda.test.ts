import { test } from "node:test";
import assert from "node:assert/strict";
import { fichierAgenda } from "./agenda.ts";

test("le fichier d'agenda contient les heures en temps universel et un texte protégé", () => {
  const texte = fichierAgenda([{ id: "a", titre: "Budget, épargne", debut: "2027-01-09T09:30:00+01:00", fin: null, lienVisio: null }]);
  assert.match(texte, /DTSTART:20270109T083000Z/);
  assert.match(texte, /DTEND:20270109T103000Z/);
  assert.match(texte, /SUMMARY:Budget\\, épargne/);
});
