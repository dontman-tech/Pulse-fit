import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';
import type {
  WorkoutSessionRecord,
  DailyStats,
  HealthSummary,
  WorkoutPlan,
} from '@/types';
import * as storage from '@/services/storage';
import {
  getTodayHealthSummary,
  requestHealthPermissions,
  healthAvailable,
} from '@/services/health';

// ============================================================================
// Pulse Fit — Global App Store
// ============================================================================

function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

interface AppState {
  ready: boolean;
  sessions: WorkoutSessionRecord[];
  goals: { steps: number; calories: number; activeMinutes: number };
  dailyStats: Record<string, DailyStats>;
  health: HealthSummary;
  healthConnected: boolean;

  // actions
  completeWorkout: (plan: WorkoutPlan, durationSec: number, calories: number) => void;
  syncHealth: () => Promise<void>;
  connectHealth: () => Promise<boolean>;
  updateGoals: (g: { steps: number; calories: number; activeMinutes: number }) => void;
  today: DailyStats;
}

const AppContext = createContext<AppState | null>(null);

const initialHealth: HealthSummary = {
  steps: 0,
  calories: 0,
  activeMinutes: 0,
  distanceMeters: 0,
  source: 'unavailable',
  connected: false,
};

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [sessions, setSessions] = useState<WorkoutSessionRecord[]>([]);
  const [goals, setGoals] = useState(storage.defaultGoals);
  const [dailyStats, setDailyStats] = useState<Record<string, DailyStats>>({});
  const [health, setHealth] = useState<HealthSummary>(initialHealth);
  const [healthConnected, setHealthConnected] = useState(false);

  // ---- bootstrap ----
  useEffect(() => {
    (async () => {
      const [s, g, ds, connected] = await Promise.all([
        storage.loadSessions(),
        storage.loadGoals(),
        storage.loadDailyStats(),
        storage.getHealthConnected(),
      ]);
      setSessions(s);
      setGoals(g);
      setDailyStats(ds);
      setHealthConnected(connected);
      setReady(true);
    })();
  }, []);

  // ---- refresh health summary whenever connection toggles ----
  const syncHealth = useCallback(async () => {
    const summary = await getTodayHealthSummary();
    setHealth(summary);
  }, [healthConnected]);

  useEffect(() => {
    if (ready && healthConnected) {
      syncHealth();
      const interval = setInterval(syncHealth, 60000); // refresh every minute
      return () => clearInterval(interval);
    }
  }, [ready, healthConnected, syncHealth]);

  const connectHealth = useCallback(async () => {
    const granted = await requestHealthPermissions();
    if (granted) {
      await storage.setHealthConnected(true);
      setHealthConnected(true);
      const summary = await getTodayHealthSummary();
      setHealth(summary);
    }
    return granted;
  }, []);

  // ---- build today's aggregate stats (merges health + workouts) ----
  const today: DailyStats = useMemo(() => {
    const key = todayKey();
    const stored = dailyStats[key];
    const todaySessions = sessions.filter((s) => s.date.slice(0, 10) === key);
    const workoutCals = todaySessions.reduce((sum, s) => sum + s.caloriesBurned, 0);
    const workoutMin = todaySessions.reduce((sum, s) => sum + Math.round(s.durationSec / 60), 0);

    const steps = healthConnected ? health.steps : stored?.steps ?? 0;
    const caloriesBurned =
      (healthConnected ? health.calories : stored?.caloriesBurned ?? 0) + workoutCals;
    const activeMinutes =
      (healthConnected ? health.activeMinutes : stored?.activeMinutes ?? 0) + workoutMin;

    return {
      date: key,
      steps,
      caloriesBurned,
      activeMinutes,
      workouts: todaySessions.length,
      goals,
    };
  }, [dailyStats, sessions, health, healthConnected, goals]);

  const completeWorkout = useCallback(
    (plan: WorkoutPlan, durationSec: number, calories: number) => {
      const now = new Date();
      const record: WorkoutSessionRecord = {
        id: `${plan.id}-${now.getTime()}`,
        planId: plan.id,
        planName: plan.name,
        date: now.toISOString(),
        durationSec,
        caloriesBurned: calories,
        completedExercises: plan.exercises.length,
        totalExercises: plan.exercises.length,
      };
      const updated = [record, ...sessions];
      setSessions(updated);
      storage.saveSession(record);

      // also bump daily stats (workouts count + minutes + cals for non-connected users)
      const key = todayKey();
      setDailyStats((prev) => {
        const existing = prev[key] ?? {
          date: key,
          steps: 0,
          caloriesBurned: 0,
          activeMinutes: 0,
          workouts: 0,
          goals,
        };
        const next: DailyStats = {
          ...existing,
          workouts: existing.workouts + 1,
          activeMinutes: existing.activeMinutes + Math.round(durationSec / 60),
          caloriesBurned: existing.caloriesBurned + calories,
        };
        const all = { ...prev, [key]: next };
        storage.saveDailyStats(all);
        return all;
      });
    },
    [sessions, goals],
  );

  const updateGoals = useCallback((g: { steps: number; calories: number; activeMinutes: number }) => {
    setGoals(g);
    storage.saveGoals(g);
  }, []);

  const value: AppState = {
    ready,
    sessions,
    goals,
    dailyStats,
    health,
    healthConnected,
    completeWorkout,
    syncHealth,
    connectHealth,
    updateGoals,
    today,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

export { healthAvailable };
