import { useState } from 'react';
import { BottomNav, type AppTab } from './components/Navigation/BottomNav';
import { useAndroidBridge } from './hooks/useAndroidBridge';
import { useCurrentTime } from './hooks/useCurrentRoutine';
import { useLifestyle } from './hooks/useLifestyle';
import { useRoutineProgress } from './hooks/useRoutineProgress';
import { HistoryPage } from './pages/History/HistoryPage';
import { LifestylePage } from './pages/Lifestyle/LifestylePage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TodayPage } from './pages/Today/TodayPage';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  useAndroidBridge(activeTab, setActiveTab);
  const now = useCurrentTime();

  const {
    records,
    settings,
    todayKey,
    todayWeekday,
    todayMorningRecord,
    todayNightRecord,
    earliestTrackedDateKey,
    statistics,
    toggleStep,
    skipRoutine,
    undoSkipRoutine,
    updateSettings,
    resetAllData,
    exportData,
  } = useRoutineProgress(now);

  const {
    dailyEntries,
    weeklyEntries,
    dashboard: lifestyleDashboard,
    saveDaily,
    removeDaily,
    saveWeekly,
    removeWeekly,
    clearAllLifestyle,
  } = useLifestyle(now);

  return (
    <div className="min-h-screen bg-[#F7F8F7] text-zinc-900">
      <main className="mx-auto max-w-lg px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-28">
        {activeTab === 'today' && (
          <TodayPage
            now={now}
            todayKey={todayKey}
            todayWeekday={todayWeekday}
            settings={settings}
            records={records}
            todayMorningRecord={todayMorningRecord}
            todayNightRecord={todayNightRecord}
            earliestTrackedDateKey={earliestTrackedDateKey}
            onToggleStep={toggleStep}
            onSkipRoutine={skipRoutine}
            onUndoSkip={undoSkipRoutine}
          />
        )}

        {activeTab === 'history' && (
          <HistoryPage
            now={now}
            todayKey={todayKey}
            records={records}
            earliestTrackedDateKey={earliestTrackedDateKey}
            statistics={statistics}
            scheduleConfig={settings.scheduleConfig}
          />
        )}

        {activeTab === 'lifestyle' && (
          <LifestylePage
            now={now}
            todayKey={todayKey}
            dailyEntries={dailyEntries}
            weeklyEntries={weeklyEntries}
            dashboard={lifestyleDashboard}
            onSaveDaily={saveDaily}
            onDeleteDaily={removeDaily}
            onSaveWeekly={saveWeekly}
            onDeleteWeekly={removeWeekly}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsPage
            todayKey={todayKey}
            settings={settings}
            onUpdateSettings={updateSettings}
            onExportData={exportData}
            onResetAllData={resetAllData}
            onResetLifestyleData={clearAllLifestyle}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
