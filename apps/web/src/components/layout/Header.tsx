import { useObjectivesContext } from "../../hooks/useObjectivesContext";
import HeaderRankSummary from "./HeaderRankSummary";

type AppView = "home" | "tasks" | "objectives" | "today";

type NavItem = {
  label: string;
  view: AppView;
};

type HeaderProps = {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
};

const navItems: NavItem[] = [
  {
    label: "Inicio",
    view: "home",
  },
  {
    label: "Tareas",
    view: "tasks",
  },
  {
    label: "Objetivos",
    view: "objectives",
  },
  {
    label: "Hoy",
    view: "today",
  },
];

function Header({ activeView, onChangeView }: HeaderProps) {
  const { objectives, isLoading, error } = useObjectivesContext();

  const completedObjectives = objectives.filter(
    (objective) => objective.status === "achieved",
  ).length;

  return (
    <header className="flex items-center justify-between gap-4 border-b border-zinc-800 pb-5">
      <div className="flex items-center gap-2">
        <img className="h-10 w-10" src="./task-rain-favicon.png" alt="" />

        <h1 className="text-xl font-semibold tracking-tight text-zinc-50">
          Task Rain
        </h1>
      </div>

      <nav className="flex items-center gap-2">
        {navItems.map((item) => {
          const isActive = activeView === item.view;

          return (
            <button
              key={item.view}
              type="button"
              onClick={() => onChangeView(item.view)}
              className={
                isActive
                  ? "rounded-md bg-emerald-400 px-3 py-2 text-sm font-semibold text-zinc-950"
                  : "rounded-md px-3 py-2 text-sm font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-50"
              }
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {isLoading ? (
        <div
          className="rounded-xl border border-zinc-700 bg-zinc-900 px-4 py-3 text-xs text-zinc-400"
          role="status"
        >
          Cargando rango...
        </div>
      ) : error ? (
        <div
          className="rounded-xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-xs text-rose-200"
          title={error}
        >
          Rango no disponible
        </div>
      ) : (
        <HeaderRankSummary completedObjectives={completedObjectives} />
      )}
    </header>
  );
}

export default Header;
