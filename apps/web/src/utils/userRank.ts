export type UserRankId = "relajado" | "en_movimiento" | "determinante";

export type UserRank = {
  id: UserRankId;
  label: string;
  minimumCompletedObjectives: number;
  nextRankAt: number | null;
  logoPath: string;
};

const relaxedRank: UserRank = {
  id: "relajado",
  label: "Relajado",
  minimumCompletedObjectives: 0,
  nextRankAt: 3,
  logoPath: "/relajado.svg",
};

const movingRank: UserRank = {
  id: "en_movimiento",
  label: "En movimiento",
  minimumCompletedObjectives: 3,
  nextRankAt: 6,
  logoPath: "/en-movimiento.svg",
};

const determinedRank: UserRank = {
  id: "determinante",
  label: "Determinante",
  minimumCompletedObjectives: 6,
  nextRankAt: null,
  logoPath: "/determinante.svg",
};

export function getUserRank(completedObjectives: number): UserRank {
  const normalizedCount =
    Number.isFinite(completedObjectives) && completedObjectives > 0
      ? Math.floor(completedObjectives)
      : 0;

  if (normalizedCount >= 6) {
    return determinedRank;
  }

  if (normalizedCount >= 3) {
    return movingRank;
  }

  return relaxedRank;
}
