import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { AuthView } from './components/Auth/AuthView';
import { BottomNav, type AppTab } from './components/Navigation/BottomNav';
import { OnboardingView } from './components/Onboarding/OnboardingView';
import { useAndroidBridge } from './hooks/useAndroidBridge';
import { useCurrentTime } from './hooks/useCurrentRoutine';
import { useLifestyle } from './hooks/useLifestyle';
import { useRoutineProgress } from './hooks/useRoutineProgress';
import { useSkinProgress } from './hooks/useSkinProgress';
import { useTheme } from './hooks/useTheme';
import { HistoryPage } from './pages/History/HistoryPage';
import { LifestylePage } from './pages/Lifestyle/LifestylePage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { TodayPage } from './pages/Today/TodayPage';
import { signOutUser, subscribeAuthState } from './services/authService';
import { shouldRequireAuth } from './services/firebaseClient';
import {
  mergeWithFirestore,
  syncUserProfile,
} from './services/firestoreSyncService';
import { computePersonalInsights } from './services/insightsService';
import { syncScheduledNotifications } from './services/notificationService';

export function App() {
  const nativeAndroid = shouldRequireAuth();
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(nativeAndroid);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const syncedUidRef = useRef<string | null>(null);

  const activeUid =
    nativeAndroid && authUser?.emailVerified ? authUser.uid : null;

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
    replaceAllRecords,
    replaceAllSettings,
  } = useRoutineProgress(now, activeUid);

  const {
    dailyEntries,
    weeklyEntries,
    dashboard: lifestyleDashboard,
    saveDaily,
    removeDaily,
    replaceAllDailyEntries,
  } = useLifestyle(now, activeUid);

  const {
    entries: skinEntries,
    photoUrls: skinPhotoUrls,
    saveEntry: saveSkinEntry,
    deleteEntry: deleteSkinEntry,
    replaceAllEntries: replaceAllSkinEntries,
  } = useSkinProgress(activeUid);

  useTheme(settings.theme ?? 'light');

  useEffect(() => {
    if (settings.notifications) {
      void syncScheduledNotifications(settings.notifications).catch(() => {});
    }
  }, [settings.notifications]);

  useEffect(() => {
    if (!nativeAndroid) return;
    const unsubscribe = subscribeAuthState((user) => {
      setAuthUser(user);
      setAuthLoading(false);
    });
    return unsubscribe;
  }, [nativeAndroid]);

  useEffect(() => {
    if (!nativeAndroid || !authUser || !authUser.emailVerified) return;
    if (syncedUidRef.current === authUser.uid) return;
    syncedUidRef.current = authUser.uid;

    void (async () => {
      try {
        await syncUserProfile(
          authUser.uid,
          authUser.email,
          authUser.displayName
        );
        const merged = await mergeWithFirestore(authUser.uid, {
          settings,
          records,
          dailyLifestyle: dailyEntries,
          skinEntries,
        });
        if (merged.settings) replaceAllSettings(merged.settings);
        replaceAllRecords(merged.records);
        replaceAllDailyEntries(merged.dailyLifestyle);
        replaceAllSkinEntries(merged.skinEntries);
        setLastSyncedAt(new Date().toISOString());
      } catch {
        // Offline or network unavailable — local cache continues working seamlessly
      }
    })();
  }, [
    nativeAndroid,
    authUser,
    settings,
    records,
    dailyEntries,
    skinEntries,
    replaceAllSettings,
    replaceAllRecords,
    replaceAllDailyEntries,
    replaceAllSkinEntries,
  ]);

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

  if (nativeAndroid && authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] text-sm font-medium text-[#4B5563]">
        Loading account...
      </div>
    );
  }

  if (nativeAndroid && (!authUser || !authUser.emailVerified)) {
    return (
      <AuthView
        unverifiedUser={authUser}
        onAuthReady={(user) => {
          setAuthUser(user);
        }}
      />
    );
  }

  if (!settings.hasCompletedOnboarding) {
    return (
      <OnboardingView
        initialPreferences={settings.trackingPreferences}
        initialTheme={settings.theme}
        onThemePreview={(theme) =>
          updateSettings({
            ...settings,
            theme,
          })
        }
        onComplete={(trackingPreferences, theme, openCustomizeSettings) => {
          updateSettings({
            ...settings,
            hasCompletedOnboarding: true,
            trackingPreferences,
            theme,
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
            authUser={nativeAndroid ? authUser : null}
            lastSyncedAt={lastSyncedAt}
            onSyncNow={
              nativeAndroid && authUser?.emailVerified
                ? async () => {
                    await syncUserProfile(
                      authUser.uid,
                      authUser.email,
                      authUser.displayName
                    );
                    const merged = await mergeWithFirestore(authUser.uid, {
                      settings,
                      records,
                      dailyLifestyle: dailyEntries,
                      skinEntries,
                    });
                    if (merged.settings) replaceAllSettings(merged.settings);
                    replaceAllRecords(merged.records);
                    replaceAllDailyEntries(merged.dailyLifestyle);
                    replaceAllSkinEntries(merged.skinEntries);
                    setLastSyncedAt(new Date().toISOString());
                  }
                : undefined
            }
            onSignOut={
              nativeAndroid
                ? () => {
                    syncedUidRef.current = null;
                    setLastSyncedAt(null);
                    void signOutUser();
                  }
                : undefined
            }
            onUpdateSettings={updateSettings}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}

export default App;
