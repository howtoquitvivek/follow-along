import { useState } from 'react';
import { Check, SlidersHorizontal, Sparkles } from 'lucide-react';
import { DEFAULT_TRACKING_PREFERENCES } from '../../data/routineSchedule';
import type { LifestyleTrackingPreferences } from '../../types/tracking';
import { BrandLogo } from '../Brand/BrandLogo';

interface OnboardingViewProps {
  initialPreferences?: LifestyleTrackingPreferences;
  onComplete: (
    preferences: LifestyleTrackingPreferences,
    openCustomizeSettings?: boolean
  ) => void;
}

const LIFESTYLE_TOGGLE_ITEMS: {
  key: keyof LifestyleTrackingPreferences;
  label: string;
  description: string;
}[] = [
  {
    key: 'sleep',
    label: 'Sleep',
    description: 'Track hours slept and derive weekly sleep consistency.',
  },
  {
    key: 'wellbeing',
    label: 'Mood & Wellbeing',
    description: 'Rate how your day went and view weekly wellbeing.',
  },
  {
    key: 'exercise',
    label: 'Exercise',
    description: 'Log whether you exercised each day.',
  },
  {
    key: 'alcohol',
    label: 'Alcohol',
    description: 'Log alcohol consumption in your daily check-in.',
  },
  {
    key: 'smoking',
    label: 'Smoking',
    description: 'Track daily cigarette count and weekly/monthly totals.',
  },
  {
    key: 'masturbation',
    label: 'Private Personal Tracking',
    description: 'Optional private daily entry stored only on your device.',
  },
];

export function OnboardingView({
  initialPreferences,
  onComplete,
}: OnboardingViewProps) {
  const [prefs, setPrefs] = useState<LifestyleTrackingPreferences>(() => ({
    ...DEFAULT_TRACKING_PREFERENCES,
    ...(initialPreferences ?? {}),
  }));

  const togglePref = (key: keyof LifestyleTrackingPreferences) => {
    setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827]">
      <main className="mx-auto max-w-lg px-4 py-8 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] space-y-6">
        <header className="space-y-3">
          <div className="flex items-center gap-3">
            <BrandLogo size="lg" />
            <div>
              <h1 className="font-display text-[26px] font-semibold tracking-tight text-[#263D5A]">
                Follow Along
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5563]">
                Skin · Lifestyle · Progress
              </p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            Choose what you want to track each day. You can change these
            anytime in Settings, and all data stays private on your device.
          </p>
        </header>

        {/* Core skincare card */}
        <section className="rounded-2xl border border-[#B5CBBF] bg-[#EAF1ED] p-4 space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2E5A44]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Included</span>
          </div>
          <p className="text-[15px] font-semibold text-[#111827]">
            Daily Skincare Routine
          </p>
          <p className="text-xs leading-relaxed text-[#4B5563]">
            Starts with the default morning &amp; night routine. You can keep
            it or customize your products and steps anytime.
          </p>
        </section>

        {/* Lifestyle preferences */}
        <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-3 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
          <div>
            <h2 className="text-lg font-semibold text-[#111827]">
              Lifestyle Check-in Options
            </h2>
            <p className="mt-0.5 text-sm text-[#4B5563]">
              Turn off anything that doesn&apos;t apply to you.
            </p>
          </div>

          <div className="space-y-2">
            {LIFESTYLE_TOGGLE_ITEMS.map(({ key, label, description }) => {
              const enabled = prefs[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => togglePref(key)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                    enabled
                      ? 'border-[#587A9B] bg-[#EBF2F8]/60'
                      : 'border-[#D1D5DB] bg-[#F7F8FA]'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111827]">
                      {label}
                    </p>
                    <p className="text-xs text-[#4B5563]">{description}</p>
                  </div>
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                      enabled
                        ? 'border-[#263D5A] bg-[#263D5A] text-white'
                        : 'border-[#D1D5DB] bg-white text-transparent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() => onComplete(prefs, false)}
            className="min-h-[48px] w-full rounded-xl bg-[#263D5A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1E3149]"
          >
            Start using Follow Along
          </button>
          <button
            type="button"
            onClick={() => onComplete(prefs, true)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#263D5A] hover:bg-[#EBF1F6]"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Customize skincare products &amp; steps
          </button>
        </div>
      </main>
    </div>
  );
}
