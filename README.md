# 💪 Pulse Fit

A polished **fitness tracker** built with **React Native + Expo**. Track workouts, watch your progress come alive with animated charts & rings, and sync data bidirectionally with **Apple HealthKit** and **Google Fit**.

![Pulse Fit](assets/icon.png)

---

## ✨ Features

### 🏋️ Workout Plans
- **5 curated plans** spanning strength, cardio, core & flexibility (Full Body Blast, HIIT Inferno, Core Crusher, Morning Flow, Upper Body Power).
- Per-exercise details: sets, reps/duration, rest periods, target muscles & step-by-step instructions.
- **Category filtering** + difficulty badges.
- **Live guided session** — set-by-set flow with countdown timers, rest periods, skip/exit controls, and a celebratory completion screen.

### 📊 Animated Progress
- **Animated activity rings** (Move / Exercise / Workouts) built with Reanimated + SVG.
- **Count-up progress rings** with gradient strokes and easing curves.
- **Animated weekly bar charts** for calories & active minutes.
- **Streak counter**, goal mini-rings, all-time stats & workout history.
- Smooth entrance animations, pulsing "live sync" badges, and gradient cards throughout.

### 💚 HealthKit / Google Fit Sync
- Reads **steps, calories, active energy, distance & exercise minutes** from Apple Health (iOS) / Google Fit (Android).
- **Writes completed workouts & calories burned** back to the health store.
- Graceful **simulation fallback** when no native module is present (so the UI is fully usable in Expo Go / web).

---

## 🚀 Getting Started

```bash
# install dependencies
npm install

# start the dev server (Expo Go for UI preview / simulation mode)
npx expo start
```

> ⚠️ **Health sync requires a Development Build.** Apple HealthKit & Google Fit use native modules that aren't available in Expo Go. To enable **live** health data:

```bash
# generate native iOS & Android projects
npx expo prebuild

# run on a device / simulator with the native health module linked
npx expo run:ios     # Apple Health
npx expo run:android # Google Fit
```

When launched in Expo Go (no native module), Pulse Fit automatically falls back to **simulated** health data so every screen works.

---

## 🏗️ Project Structure

```
pulse-fit/
├── App.tsx                     # Root: providers + navigation
├── app.json                    # Expo config (HealthKit usage strings, plugins)
├── index.ts                    # App entry
├── assets/                     # Icon, splash & adaptive icons
└── src/
    ├── components/
    │   ├── AnimatedVisuals.tsx # ProgressRing, ActivityRings, BarChart, AnimatedCounter, PulseDot
    │   ├── StatCard.tsx
    │   ├── WorkoutCard.tsx
    │   └── ExerciseItem.tsx
    ├── screens/
    │   ├── HomeScreen.tsx          # Dashboard: rings, stats, quick start, recent
    │   ├── PlansScreen.tsx         # Workout plan library + filters
    │   ├── PlanDetailScreen.tsx    # Plan overview + exercise breakdown
    │   ├── WorkoutSessionScreen.tsx# Guided live session (work/rest/complete)
    │   ├── ProgressScreen.tsx      # Charts, streak, history
    │   └── ProfileScreen.tsx       # Health connect, goals editor, about
    ├── navigation/
    │   ├── RootNavigator.tsx   # Stack: Tabs → PlanDetail → WorkoutSession
    │   └── Tabs.tsx            # Custom dark bottom tab bar
    ├── data/
    │   └── workouts.ts         # Plan & exercise library
    ├── services/
    │   ├── health.ts           # HealthKit/Google Fit bridge + fallback
    │   └── storage.ts          # AsyncStorage persistence
    ├── store/
    │   └── AppContext.tsx      # Global state (sessions, stats, goals, health)
    ├── theme/                  # Colors, spacing, typography
    ├── types/                  # TypeScript models
    └── utils/                  # Helpers (formatting, dates, color lerp)
```

---

## 🧠 Health Sync Architecture

`src/services/health.ts` is the single integration point:

| Function | Purpose |
|---|---|
| `requestHealthPermissions()` | Prompts HealthKit/Google Fit consent (read + write scopes). |
| `getTodayHealthSummary()` | Pulls today's steps, calories, active min & distance. |
| `writeWorkoutToHealth()` | Saves a completed workout + calories to the health store. |
| `healthAvailable` | `true` when the native module is linked. |

The `AppContext` merges **live health data + manually-completed workouts** into the daily summary, refreshing every 60 seconds when connected. Data persists locally via `AsyncStorage`, so progress survives app restarts even offline.

### Required native capabilities
- **iOS** — HealthKit entitlement + `NSHealthShareUsageDescription` / `NSHealthUpdateUsageDescription` (already in `app.json`).
- **Android** — Google Fit API + OAuth scopes (configure via `expo prebuild` + Google Cloud project).

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| Framework | React Native 0.74 · Expo SDK 51 |
| Language | TypeScript (strict) |
| Navigation | React Navigation 6 (native-stack + bottom-tabs) |
| Animation | Reanimated 3 · react-native-svg |
| Health | react-native-health (HealthKit) · Google Fit |
| Persistence | AsyncStorage |
| Styling | LinearGradient · custom dark theme |

---

## 📱 Screens Overview

| Screen | Highlights |
|---|---|
| **Home** | Hero step ring, Apple-style activity rings, animated counters, stat cards, recent activity |
| **Workouts** | Filterable plan library with completion tracking |
| **Plan Detail** | Exercise breakdown with set/rep/rest targets + start CTA |
| **Session** | Guided workout: set tracking, countdown timers, rest phases, completion summary |
| **Progress** | Weekly charts, streak, goal rings, all-time stats, history |
| **Profile** | Health connect, editable daily goals, app info |

---

Built with 💜 for your fitness journey.
