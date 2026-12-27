# Follow Along

**Skin · Lifestyle · Progress**

Follow Along is a mobile-first personal routine, lifestyle, and skin-progress companion built with React, TypeScript, Vite, Tailwind CSS, and Capacitor for Android.

## Features

### Today (Follow-Along Routine & Daily Check-in)
- **Date Switcher:** Browse today, past days (editable), and future days (viewable preview).
- **Time-Aware Morning & Night Routines:** Displays configured routine time windows (defaulting to **5:00 AM – 1:00 PM** and **6:00 PM – 1:00 AM next day**), keeps past/elapsed routines unlocked for editing, and tracks step-by-step completion, undo, and skips.
- **Compact Daily Overview:** Shows skincare step progress, lifestyle check-in status, sleep, and mood at a glance.
- **Inline Daily Lifestyle Check-in:** Optional daily check-in right below the Night routine (Sleep, Mood/Wellbeing, Exercise, Alcohol, Smoking, and private personal tracking—customizable per user).

### Routine (Calendar, Insights & Skin Progress)
- **Calendar & History:** Color-coded monthly calendar (`Completed`, `Partial`, `Missed`, `Upcoming`) with detailed morning/night step inspection and consistency streaks.
- **Personal Insights:** Weekly sleep average & daily hours, smoking totals, exercise days, skincare completion %, and wellbeing ratings derived from existing records.
- **Skin Progress Tracker:** Log dated entries with condition ratings (`Acne`, `Dark spots`, `Irritation`, `Dryness`), notes, and optional face photos with side-by-side comparison. Photos are stored offline in `IndexedDB` by default, with optional automatic backup to your private Google Drive `appDataFolder` on Android.

### Lifestyle
- **Summary & Derived Weekly Stats:** Smoking totals/averages, sleep history with auto-derived schedule consistency, weekly alcohol & exercise totals, and derived weekly wellbeing—all calculated from daily inputs.
- **History & Details:** Monthly lifestyle calendar with per-day inspection and deletion.

### Settings & Onboarding
- **New-User Onboarding:** Lets first-time users choose which lifestyle metrics to track.
- **Products & Routine Steps:** Reorder, edit, add, or remove AM/PM steps, manage your Product List (including optional expandable application guides), and restore defaults anytime.
- **Time Windows & Schedule Frequency:** Configure morning/night windows, routine start date, and weekly treatment frequency.
- **Data Export & Reset:** Export routine/lifestyle/settings as JSON, or clear lifestyle, skin progress, or all local data separately.

### Cloud Sync (Android)
- **Web:** Runs auth-free for local development and testing.
- **Android:** Firebase Auth (Email/Password with verification & password reset, plus Google Sign-In) with offline-first Cloud Firestore sync under `users/{uid}/...`. Local data is preserved on sign-out.

## Tech Stack

- React 19, TypeScript, Vite, Tailwind CSS, Lucide Icons
- Vitest & Oxlint
- LocalStorage & IndexedDB (offline-first local cache)
- Capacitor 9 (Android)
- Firebase Auth & Cloud Firestore + Google Drive `appDataFolder` (optional photo backup)

## Local Development

```bash
npm install
cp .env.example .env
# Fill in VITE_FIREBASE_* values in .env if building for Android with Firebase sync

./scripts/run.sh web    # Start local Vite dev server
./scripts/run.sh test   # Run Vitest unit/component tests, oxlint, tsc, and Vite build
```

## Android Build

1. Place your Firebase `google-services.json` at `android/app/google-services.json` (gitignored).
2. Configure `android/keystore.properties` for release signing (gitignored).
3. Build debug or release APKs:

```bash
./scripts/run.sh android   # Build web app, sync Capacitor, assembleDebug (+ adb install if connected)
./scripts/run.sh release   # Run tests/lint/build, sync Capacitor, assembleRelease
```

## Disclaimer

This application is a personal routine and lifestyle tracking tool. It does not provide medical advice, diagnoses, or treatment recommendations.
