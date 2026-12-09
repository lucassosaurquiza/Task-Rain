import { createContext, useContext } from "react";
import type { useObjectives } from "./useObjectives";

export type ObjectivesContextValue = ReturnType<typeof useObjectives>;

export const ObjectivesContext = createContext<ObjectivesContextValue | null>(
  null,
);

export function useObjectivesContext(): ObjectivesContextValue {
  const context = useContext(ObjectivesContext);

  if (context === null) {
    throw new Error(
      "useObjectivesContext debe utilizarse dentro de ObjectivesProvider.",
    );
  }

  return context;
}
