type ObjectiveProgressTask = {
  objectiveId: string | null;
  completedAt: string | null;
};

export type ObjectiveProgress = {
  totalTasks: number;
  completedTasks: number;
  percentage: number;
};

export function calculateObjectiveProgress(
  objectiveId: string,
  tasks: readonly ObjectiveProgressTask[],
): ObjectiveProgress {
  const objectiveTasks = tasks.filter(
    (task) => task.objectiveId === objectiveId,
  );

  const completedTasks = objectiveTasks.filter(
    (task) => task.completedAt !== null,
  ).length;

  const totalTasks = objectiveTasks.length;

  const percentage =
    totalTasks === 0 ? 0 : Math.floor((completedTasks / totalTasks) * 100);

  return {
    totalTasks,
    completedTasks,
    percentage,
  };
}
