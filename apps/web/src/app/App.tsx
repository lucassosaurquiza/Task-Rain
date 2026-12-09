import { useState } from "react";

import AppShell from "../components/layout/AppShell";
import Header from "../components/layout/Header";
import ObjectivesPage from "../components/objectives/ObjectivesPage";
import TasksPage from "../components/tasks/TasksPage";
import HomeDashboard from "../components/dashboard/HomeDashboard";
import TodayPage from "../components/dashboard/TodayPage";
import ObjectivesProvider from "../components/providers/ObjectivesProvider";

type AppView = "home" | "tasks" | "objectives" | "today";

function App() {
  const [activeView, setActiveView] = useState<AppView>("home");

  return (
    <ObjectivesProvider>
      <AppShell>
        <Header activeView={activeView} onChangeView={setActiveView} />

        {activeView === "home" ? (
          <HomeDashboard onViewObjectives={() => setActiveView("objectives")} />
        ) : null}

        {activeView === "tasks" ? <TasksPage /> : null}

        {activeView === "objectives" ? <ObjectivesPage /> : null}

        {activeView === "today" ? <TodayPage /> : null}
      </AppShell>
    </ObjectivesProvider>
  );
}

export default App;
