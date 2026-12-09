import { useObjectivesContext } from "../../hooks/useObjectivesContext";
import { useTasks } from "../../hooks/useTasks";
import { selectFocusObjectives } from "../../utils/objectiveFocus";
import { calculateObjectiveProgress } from "../../utils/objectiveProgress";

import ObjectiveProgressCard from "./ObjectiveProgressCard";

type HomeDashboardProps = {
  onViewObjectives: () => void;
};

function HomeDashboard({ onViewObjectives }: HomeDashboardProps) {
  const {
    objectives,
    isLoading: isLoadingObjectives,
    error: objectivesError,
  } = useObjectivesContext();

  const { tasks, isLoading: isLoadingTasks, error: tasksError } = useTasks();

  const isLoading = isLoadingObjectives || isLoadingTasks;
  const error = objectivesError ?? tasksError;

  const focusObjectives = selectFocusObjectives(objectives, tasks);

  const objectivesToReview = objectives.filter((objective) => {
    if (objective.status !== "in_progress") {
      return false;
    }

    const { totalTasks, completedTasks } = calculateObjectiveProgress(
      objective.id,
      tasks,
    );

    return totalTasks > 0 && completedTasks === totalTasks;
  });

  return (
    <main className="flex flex-1 justify-center py-10">
      <div className="w-full space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-zinc-50">
              Tu progreso
            </h1>

            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Cada tarea completada te acerca a tus objetivos.
            </p>
          </div>

          <button
            type="button"
            onClick={onViewObjectives}
            className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
          >
            Ver todos los objetivos
          </button>
        </div>

        {isLoading ? (
          <p role="status" className="text-sm text-zinc-400">
            Cargando tu progreso...
          </p>
        ) : error ? (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200"
          >
            {error}
          </p>
        ) : objectives.length === 0 ? (
          <p className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-sm text-zinc-400">
            Todavía no creaste objetivos. Entrá en Objetivos para agregar tu
            primera meta.
          </p>
        ) : (
          <>
            <section aria-labelledby="focus-objectives-title">
              <h2
                id="focus-objectives-title"
                className="text-2xl font-semibold text-zinc-50"
              >
                Objetivos en foco
              </h2>

              <p className="mt-2 text-sm text-zinc-400">
                Hasta tres objetivos activos, priorizados por su avance.
              </p>

              {focusObjectives.length === 0 ? (
                <p className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-sm text-zinc-400">
                  {objectivesToReview.length > 0
                    ? "Tus objetivos con todas sus tareas completadas aparecen más abajo."
                    : "No tenés objetivos pendientes para mostrar en foco."}
                </p>
              ) : (
                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {focusObjectives.map((objective) => (
                    <ObjectiveProgressCard
                      key={objective.id}
                      objective={objective}
                      tasks={tasks}
                    />
                  ))}
                </div>
              )}
            </section>

            {objectivesToReview.length > 0 ? (
              <section aria-labelledby="review-objectives-title">
                <h2
                  id="review-objectives-title"
                  className="text-2xl font-semibold text-zinc-50"
                >
                  Tareas completadas
                </h2>

                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Completaste todas las tareas asociadas a estos objetivos. Su
                  logro todavía no está confirmado.
                </p>

                <ul className="mt-5 space-y-3">
                  {objectivesToReview.map((objective) => (
                    <li
                      key={objective.id}
                      className="rounded-xl border border-emerald-400/20 bg-emerald-400/5 p-5"
                    >
                      <h3 className="font-semibold text-zinc-50">
                        {objective.title}
                      </h3>

                      <p className="mt-2 text-sm text-zinc-300">
                        Criterio de éxito: {objective.successCriterion}
                      </p>

                      <p className="mt-3 text-sm font-medium text-emerald-300">
                        100% de las tareas completadas
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        )}
      </div>
    </main>
  );
}

export default HomeDashboard;
