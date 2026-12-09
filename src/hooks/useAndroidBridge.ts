import { useEffect } from 'react';
import { App as CapApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { AppTab } from '../components/Navigation/BottomNav';

export function useAndroidBridge(
  activeTab: AppTab,
  onSelectTab: (tab: AppTab) => void
): void {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    StatusBar.setStyle({ style: Style.Light }).catch(() => {});
    StatusBar.setBackgroundColor({ color: '#F7F8F7' }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;
    const listenerPromise = CapApp.addListener('backButton', () => {
      if (activeTab !== 'today') {
        onSelectTab('today');
      } else {
        CapApp.exitApp().catch(() => {});
      }
    });

    return () => {
      cancelled = true;
      listenerPromise
        .then((handle) => {
          if (cancelled) {
            handle.remove().catch(() => {});
          }
        })
        .catch(() => {});
    };
  }, [activeTab, onSelectTab]);
}
