import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { OnboardingView } from '../components/Onboarding/OnboardingView';
import { RoutineStepCard } from '../components/RoutineStep/RoutineStepCard';
import { RoutineCustomizer } from '../components/Settings/RoutineCustomizer';
import { QuickTrackWidgets } from '../components/Widgets/QuickTrackWidgets';
import {
  DEFAULT_SCHEDULE_CONFIG,
  DEFAULT_TIME_WINDOWS,
  DEFAULT_TRACKING_PREFERENCES,
} from '../data/routineSchedule';
import { TodayPage } from '../pages/Today/TodayPage';
import type { Product, RoutineStepDefinition } from '../types/routine';
import type { AppSettings } from '../types/tracking';

describe('UI Components: Onboarding, Date Switcher, Customizer & Custom Guides', () => {
  it('renders OnboardingView with toggleable lifestyle tracking preferences', () => {
    const html = renderToString(
      createElement(OnboardingView, {
        initialPreferences: {
          ...DEFAULT_TRACKING_PREFERENCES,
          smoking: false,
          alcohol: false,
        },
        onComplete: vi.fn(),
      })
    );
    expect(html).toContain('Lifestyle Check-in Options');
    expect(html).toContain('Appearance');
    expect(html).toContain('Night');
    expect(html).toContain('Water Intake');
    expect(html).toContain('Smoking');
    expect(html).toContain('Alcohol');
    expect(html).toContain('aria-checked="false"');
    expect(html).toContain('Start using Follow Along');
    expect(html).toContain('Customize skincare products &amp; steps');
  });

  it('renders TodayPage with date switcher and hides disabled lifestyle questions', () => {
    const settings: AppSettings = {
      timeWindows: DEFAULT_TIME_WINDOWS,
      scheduleConfig: DEFAULT_SCHEDULE_CONFIG,
      hasCompletedOnboarding: true,
      trackingPreferences: {
        water: true,
        smoking: false,
        alcohol: false,
        exercise: true,
        sleep: true,
        wellbeing: false,
        masturbation: false,
      },
    };
    const now = new Date(2026, 11, 9, 20, 0, 0); // Wednesday 8:00 PM
    const html = renderToString(
      createElement(TodayPage, {
        now,
        todayKey: '2026-12-09',
        settings,
        records: {},
        dailyEntries: {},
        earliestTrackedDateKey: null,
        onToggleStep: vi.fn(),
        onSkipRoutine: vi.fn(),
        onUndoSkip: vi.fn(),
        onSaveDaily: vi.fn(),
        onDeleteDaily: vi.fn(),
      })
    );

    // Date switcher controls & time windows
    expect(html).toContain('aria-label="Previous day"');
    expect(html).toContain('aria-label="Next day"');
    expect(html).toContain('December 9, 2026');
    expect(html).toContain('5:00 AM');
    expect(html).toContain('6:00 PM');

    // Enabled lifestyle items appear, disabled ones do not
    expect(html).toContain('How many hours did you sleep?');
    expect(html).toContain('Did you exercise today?');
    expect(html).not.toContain('How many cigarettes did you smoke today?');
    expect(html).not.toContain('Did you consume alcohol today?');
    expect(html).not.toContain('How was your day?');
  });

  it('renders custom product Application guide on RoutineStepCard and supports readOnly preview', () => {
    const customStep: RoutineStepDefinition = {
      id: 'custom-vitc',
      stepNumber: 2,
      title: 'Apply Serum',
      productId: 'vit-c',
      productName: 'Minimalist Vitamin C 10%',
      instruction: 'Apply evenly to dry skin.',
      category: 'treatment',
    };
    const customProduct: Product = {
      id: 'vit-c',
      name: 'Minimalist Vitamin C 10%',
      category: 'treatment',
      activeInRoutine: true,
      guide: {
        amountSummary: '2-3 drops',
        howMuch: ['Use 2-3 drops for the whole face.'],
        whereToApply: ['Cheeks and forehead.'],
        avoidAreas: ['Eyelids.'],
        extraTip: 'Follow with moisturizer.',
      },
    };

    const editableHtml = renderToString(
      createElement(RoutineStepCard, {
        step: customStep,
        isCompleted: false,
        isCurrent: true,
        customProduct,
        onToggle: vi.fn(),
      })
    );
    expect(editableHtml).toContain('Application guide');
    expect(editableHtml).toContain('2-3 drops');
    expect(editableHtml).toContain('Mark as completed');

    const readOnlyHtml = renderToString(
      createElement(RoutineStepCard, {
        step: customStep,
        isCompleted: false,
        isCurrent: false,
        readOnly: true,
        customProduct,
        onToggle: vi.fn(),
      })
    );
    expect(readOnlyHtml).toContain('Application guide');
    expect(readOnlyHtml).toContain('2-3 drops');
    expect(readOnlyHtml).not.toContain('Mark as completed');
  });

  it('renders RoutineCustomizer with template tabs, step actions, and Product List toggle', () => {
    const html = renderToString(
      createElement(RoutineCustomizer, {
        activeProducts: [],
        onChangeCustomTemplates: vi.fn(),
        onChangeCustomProducts: vi.fn(),
      })
    );
    expect(html).toContain('AM Basic');
    expect(html).toContain('AM Treatment');
    expect(html).toContain('PM Basic');
    expect(html).toContain('PM Treatment');
    expect(html).toContain('Add step');
    expect(html).toContain('Product List');
  });

  it('renders Material-style QuickTrackWidgets for water and smokes', () => {
    const html = renderToString(
      createElement(QuickTrackWidgets, {
        dateKey: '2026-12-27',
        waterGoalMl: 2500,
        existingEntry: {
          dateKey: '2026-12-27',
          cigarettesCount: 2,
          masturbation: null,
          sleepHours: null,
          wellbeingRating: null,
          waterMl: 1250,
          createdAt: '2026-12-27T10:00:00Z',
          updatedAt: '2026-12-27T10:00:00Z',
        },
        onSaveDaily: vi.fn(),
      })
    );
    expect(html).toContain('Water Intake');
    expect(html).toContain('50%');
    expect(html).toContain('250 ml');
    expect(html).toContain('500 ml');
    expect(html).toContain('Smokes Today');
  });
});
