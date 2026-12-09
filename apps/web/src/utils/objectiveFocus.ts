import type { ApiObjective } from "../api/objectives";
import type { ApiTask } from "../api/tasks";
import { calculateObjectiveProgress } from "./objectiveProgress";

export function selectFocusObjectives(
  objectives: readonly ApiObjective[],
  tasks: readonly ApiTask[],
): ApiObjective[] {
  return objectives
    .filter((objective) => objective.status === "in_progress")
    .map((objective) => ({
      objective,
      progress: calculateObjectiveProgress(objective.id, tasks),
    }))
    .filter(({ progress }) => {
      const hasCompletedAllTasks =
        progress.totalTasks > 0 &&
        progress.completedTasks === progress.totalTasks;

      return !hasCompletedAllTasks;
    })
    .sort((first, second) => {
      const progressDifference =
        second.progress.percentage - first.progress.percentage;

      if (progressDifference !== 0) {
        return progressDifference;
      }

      const taskCountDifference =
        second.progress.totalTasks - first.progress.totalTasks;

      if (taskCountDifference !== 0) {
        return taskCountDifference;
      }

      return (
        Date.parse(second.objective.createdAt) -
        Date.parse(first.objective.createdAt)
      );
    })
    .slice(0, 3)
    .map(({ objective }) => objective);
}
