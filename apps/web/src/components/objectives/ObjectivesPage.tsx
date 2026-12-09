import { useObjectivesContext } from "../../hooks/useObjectivesContext";
import { useTasks } from "../../hooks/useTasks";

import ObjectiveForm from "../dashboard/ObjectiveForm";
import ObjectiveProgressCard from "../dashboard/ObjectiveProgressCard";

function ObjectivesPage() {
  const { objectives, isLoading, error, addObjective } = useObjectivesContext();

  const { tasks, isLoading: isLoadingTasks, error: tasksError } = useTasks();

  const isLoadingProgress = isLoading || isLoadingTasks;
  const progressError = error ?? tasksError;

  return (
    <main className="flex flex-1 justify-center py-10">
      <section className="w-full max-w-6xl rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 md:p-8">
        <div>
          <h1 className="text-3xl font-semibold text-zinc-50">Objetivos</h1>

          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Creá, revisá y administrá todas las metas que querés alcanzar.
          </p>
        </div>

        {!isLoading && !error ? (
          <ObjectiveForm onCreateObjective={addObjective} />
        ) : null}

        <section className="mt-10" aria-labelledby="all-objectives-title">
          <div>
            <h2
              id="all-objectives-title"
              className="text-2xl font-semibold text-zinc-50"
            >
              Todos tus objetivos
            </h2>

            <p className="mt-2 text-sm text-zinc-400">
              El progreso se calcula según las tareas asociadas que completaste.
            </p>
          </div>

          {isLoadingProgress ? (
            <p role="status" className="mt-6 text-sm text-zinc-400">
              Cargando objetivos y tareas...
            </p>
          ) : progressError ? (
            <p
              role="alert"
              className="mt-6 rounded-xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200"
            >
              {progressError}
            </p>
          ) : objectives.length === 0 ? (
            <p className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5 text-sm text-zinc-400">
              Todavía no agregaste objetivos.
            </p>
          ) : (
            <div className="mt-6 grid gap-4 lg:grid-cols-2">
              {objectives.map((objective) => (
                <ObjectiveProgressCard
                  key={objective.id}
                  objective={objective}
                  tasks={tasks}
                />
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default ObjectivesPage;
