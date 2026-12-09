import type { ApiObjective } from "../../api/objectives";
import type { ApiTask } from "../../api/tasks";
import { calculateObjectiveProgress } from "../../utils/objectiveProgress";

type ObjectiveProgressCardProps = {
  objective: ApiObjective;
  tasks: readonly ApiTask[];
};

const periodLabels: Record<ApiObjective["period"], string> = {
  weekly: "Semanal",
  monthly: "Mensual",
  yearly: "Anual",
};

function ObjectiveProgressCard({
  objective,
  tasks,
}: ObjectiveProgressCardProps) {
  const { totalTasks, completedTasks, percentage } = calculateObjectiveProgress(
    objective.id,
    tasks,
  );

  const progressColor =
    percentage === 100
      ? "bg-emerald-400"
      : percentage >= 50
        ? "bg-sky-400"
        : "bg-violet-400";

  return (
    <article className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-zinc-500">
            {periodLabels[objective.period]}
          </p>

          <h3 className="mt-2 text-xl font-semibold text-zinc-50">
            {objective.title}
          </h3>
        </div>

        <span
          className="rounded-full bg-zinc-800 px-3 py-1 text-sm font-semibold text-zinc-100"
          aria-label={`${percentage}% completado`}
        >
          {percentage}%
        </span>
      </div>

      <p className="mt-4 text-sm leading-6 text-zinc-400">
        Criterio de éxito: {objective.successCriterion}
      </p>

      <div
        className="mt-6 h-3 overflow-hidden rounded-full bg-zinc-800"
        role="progressbar"
        aria-label={`Progreso del objetivo ${objective.title}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percentage}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${progressColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-zinc-400">
          {totalTasks === 0
            ? "Todavía no tiene tareas asociadas."
            : `${completedTasks} de ${totalTasks} ${
                totalTasks === 1 ? "tarea completada" : "tareas completadas"
              }.`}
        </p>

        {objective.status === "achieved" ? (
          <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            Objetivo logrado
          </span>
        ) : null}
      </div>
    </article>
  );
}

export default ObjectiveProgressCard;
