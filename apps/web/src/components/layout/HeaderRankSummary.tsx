import { getUserRank } from "../../utils/userRank";

type HeaderRankSummaryProps = {
  completedObjectives: number;
};

function HeaderRankSummary({ completedObjectives }: HeaderRankSummaryProps) {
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
    <section
      className="flex items-center gap-3 rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2"
      aria-label={`Rango actual: ${rank.label}`}
    >
      <div className="grid size-11 shrink-0 place-items-center">
        <img
          src={rank.logoPath}
          alt=""
          aria-hidden="true"
          className={`user-rank-logo user-rank-logo--${rank.id} h-10 w-10`}
        />
      </div>

      <div className="hidden w-44 sm:block">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-zinc-50">{rank.label}</p>

          <p className="text-xs text-zinc-400">{completedCount} logrados</p>
        </div>

        <div
          className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-700"
          role="progressbar"
          aria-label={
            nextRankLabel
              ? `Progreso hacia ${nextRankLabel}`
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

        <p className="mt-1 truncate text-[11px] text-zinc-500">
          {nextRankLabel
            ? `${remainingObjectives} para ${nextRankLabel}`
            : "Rango máximo alcanzado"}
        </p>
      </div>
    </section>
  );
}

export default HeaderRankSummary;
