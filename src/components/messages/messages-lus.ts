"use client";

import { useSyncExternalStore } from "react";

/** Les messages lus sont retenus sur l'appareil seulement (comme le mode sombre) : rien n'est écrit dans la base. */
const CLE = "messages-lus";
const SIGNAL = "messages-lus-change";

function lire(): string {
  try {
    return localStorage.getItem(CLE) ?? "";
  } catch {
    return "";
  }
}

function suivre(rappel: () => void) {
  window.addEventListener(SIGNAL, rappel);
  window.addEventListener("storage", rappel);
  return () => {
    window.removeEventListener(SIGNAL, rappel);
    window.removeEventListener("storage", rappel);
  };
}

export function useMessagesLus() {
  // null côté serveur : on ne sait pas encore ce qui a été lu sur cet appareil
  const brut = useSyncExternalStore<string | null>(suivre, lire, () => null);
  const lus = new Set(brut ? brut.split(",") : []);

  return {
    estNonLu: (id: string) => brut !== null && !lus.has(id),
    marquerLu(id: string) {
      try {
        localStorage.setItem(CLE, [...new Set([...lus, id])].join(","));
      } catch {
        return;
      }
      window.dispatchEvent(new Event(SIGNAL));
    },
  };
}
