import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import type { AppThemeMode } from '../types/tracking';

export function resolveTheme(mode: AppThemeMode = 'light'): 'light' | 'dark' {
  if (mode === 'dark') return 'dark';
  if (mode === 'light') return 'light';
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function'
  ) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }
  return 'light';
}

export function useTheme(mode: AppThemeMode = 'light'): 'light' | 'dark' {
  const [resolved, setResolved] = useState<'light' | 'dark'>(() =>
    resolveTheme(mode)
  );

  useEffect(() => {
    const update = () => {
      const next = resolveTheme(mode);
      setResolved(next);
      if (typeof document !== 'undefined') {
        document.documentElement.classList.toggle('dark', next === 'dark');
      }
      if (Capacitor.isNativePlatform()) {
        StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
        StatusBar.setStyle({
          style: next === 'dark' ? Style.Dark : Style.Light,
        }).catch(() => {});
        StatusBar.setBackgroundColor({
          color: next === 'dark' ? '#0F141B' : '#F7F8FA',
        }).catch(() => {});
      }
    };

    update();

    if (
      mode === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function'
    ) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => update();
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    return undefined;
  }, [mode]);

  return resolved;
}
