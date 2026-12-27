import { useMemo, useState } from 'react';
import { BottomNav, type AppTab } from './components/Navigation/BottomNav';
import { OnboardingView } from './components/Onboarding/OnboardingView';
import { useAndroidBridge } from './hooks/useAndroidBridge';
import { useCurrentTime } from './hooks/useCurrentRoutine';
import { useLifestyle } from './hooks/useLifestyle';
import { useRoutineProgress } from './hooks/useRoutineProgress';
import { useSkinProgress } from './hooks/useSkinProgress';
import { HistoryPage } from './pages/History/HistoryPage';
import { LifestylePage } from './pages/Lifestyle/LifestylePage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TodayPage } from './pages/Today/TodayPage';
import { computePersonalInsights } from './services/insightsService';

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  useAndroidBridge(activeTab, setActiveTab);
  const now = useCurrentTime();

  const {
    records,
    settings,
    todayKey,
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
    clearAllLifestyle,
  } = useLifestyle(now);

  const {
    entries: skinEntries,
    photoUrls: skinPhotoUrls,
    saveEntry: saveSkinEntry,
    deleteEntry: deleteSkinEntry,
    clearAllSkinProgress,
  } = useSkinProgress();

  const insights = useMemo(
    () =>
      computePersonalInsights(
        records,
        dailyEntries,
        weeklyEntries,
        now,
        earliestTrackedDateKey
      ),
    [records, dailyEntries, weeklyEntries, now, earliestTrackedDateKey]
  );

  if (!settings.hasCompletedOnboarding) {
    return (
      <OnboardingView
        initialPreferences={settings.trackingPreferences}
        onComplete={(trackingPreferences, openCustomizeSettings) => {
          updateSettings({
            ...settings,
            hasCompletedOnboarding: true,
            trackingPreferences,
          });
          if (openCustomizeSettings) {
            setActiveTab('settings');
          }
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827]">
      <main className="mx-auto max-w-lg px-4 pt-[max(1.25rem,env(safe-area-inset-top))] pb-32">
        {activeTab === 'today' && (
          <TodayPage
            now={now}
            todayKey={todayKey}
            settings={settings}
            records={records}
            dailyEntries={dailyEntries}
            earliestTrackedDateKey={earliestTrackedDateKey}
            onToggleStep={toggleStep}
            onSkipRoutine={skipRoutine}
            onUndoSkip={undoSkipRoutine}
            onSaveDaily={saveDaily}
            onDeleteDaily={removeDaily}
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
            insights={insights}
            skinEntries={skinEntries}
            skinPhotoUrls={skinPhotoUrls}
            onSaveSkinEntry={saveSkinEntry}
            onDeleteSkinEntry={deleteSkinEntry}
          />
        )}

        {activeTab === 'lifestyle' && (
          <LifestylePage
            now={now}
            todayKey={todayKey}
            dailyEntries={dailyEntries}
            dashboard={lifestyleDashboard}
            trackingPreferences={settings.trackingPreferences}
            onDeleteDaily={removeDaily}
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
            onResetSkinProgressData={clearAllSkinProgress}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
