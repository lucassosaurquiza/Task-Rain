import type { ReactNode } from "react";

import { useObjectives } from "../../hooks/useObjectives";
import { ObjectivesContext } from "../../hooks/useObjectivesContext";

type ObjectivesProviderProps = {
  children: ReactNode;
};

function ObjectivesProvider({ children }: ObjectivesProviderProps) {
  const objectivesState = useObjectives();

  return (
    <ObjectivesContext.Provider value={objectivesState}>
      {children}
    </ObjectivesContext.Provider>
  );
}

export default ObjectivesProvider;
