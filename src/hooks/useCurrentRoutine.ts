import { useEffect, useState } from 'react';

export function useCurrentTime(refreshIntervalMs: number = 30000): Date {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const updateNow = () => setNow(new Date());

    const intervalId = window.setInterval(updateNow, refreshIntervalMs);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        updateNow();
      }
    };

    window.addEventListener('focus', updateNow);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', updateNow);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshIntervalMs]);

  return now;
}
