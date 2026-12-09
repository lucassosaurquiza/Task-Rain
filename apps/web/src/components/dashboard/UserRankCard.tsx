import { getUserRank } from "../../utils/userRank";

type UserRankCardProps = {
  completedObjectives: number;
};

function UserRankCard({ completedObjectives }: UserRankCardProps) {
  const completedCount =
    Number.isFinite(completedObjectives) && completedObjectives > 0
      ? Math.floor(completedObjectives)
      : 0;

  const rank = getUserRank(completedCount);

  const nextRankLabel =
    rank.id === "relajado"
      ? "En movimiento"
      : rank.id === "en_movimiento"
        ? "Determinante"
        : null;

  const remainingObjectives =
    rank.nextRankAt === null
      ? 0
      : Math.max(rank.nextRankAt - completedCount, 0);

  const progressPercentage =
    rank.nextRankAt === null
      ? 100
      : Math.min(
          ((completedCount - rank.minimumCompletedObjectives) /
            (rank.nextRankAt - rank.minimumCompletedObjectives)) *
            100,
          100,
        );

  return (
    <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-400">
          Rango actual
        </p>

        <img
          src={rank.logoPath}
          alt={`Logo del rango ${rank.label}`}
          className={`user-rank-logo user-rank-logo--${rank.id} mt-5 h-36 w-36`}
        />

        <h2 className="mt-4 text-3xl font-semibold text-zinc-50">
          {rank.label}
        </h2>

        <p className="mt-2 text-sm text-zinc-400">
          {completedCount}{" "}
          {completedCount === 1
            ? "objetivo completado"
            : "objetivos completados"}
        </p>

        <div className="mt-6 w-full">
          <div
            className="h-2 overflow-hidden rounded-full bg-zinc-800"
            role="progressbar"
            aria-label={
              nextRankLabel
                ? `Progreso hacia el rango ${nextRankLabel}`
                : "Rango máximo alcanzado"
            }
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progressPercentage)}
          >
            <div
              className="h-full rounded-full bg-emerald-400 transition-[width] duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>

          <p className="mt-3 text-sm text-zinc-300">
            {nextRankLabel
              ? `Te faltan ${remainingObjectives} ${
                  remainingObjectives === 1 ? "objetivo" : "objetivos"
                } para llegar a ${nextRankLabel}.`
              : "Alcanzaste el rango más alto disponible."}
          </p>
        </div>
      </div>
    </article>
  );
}

export default UserRankCard;
