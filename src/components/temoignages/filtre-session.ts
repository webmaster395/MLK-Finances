"use client";

import { createContext } from "react";

/** Session choisie dans la liste déroulante (« tous » par défaut), lue par la galerie des témoignages partagés. */
export const ContexteFiltreSession = createContext("tous");
