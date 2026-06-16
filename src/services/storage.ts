import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WorkoutSessionRecord, DailyStats } from '@/types';

// ============================================================================
// Pulse Fit — Local Storage Service
// ============================================================================

const KEYS = {
  sessions: '@pulsefit/sessions',
  stats: '@pulsefit/stats',
  goals: '@pulsefit/goals',
  onboarded: '@pulsefit/onboarded',
  healthConnected: '@pulsefit/health_connected',
} as const;

export const defaultGoals = {
  steps: 10000,
  calories: 500,
  activeMinutes: 30,
};

// ---- Sessions ----
export async function loadSessions(): Promise<WorkoutSessionRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.sessions);
    return raw ? (JSON.parse(raw) as WorkoutSessionRecord[]) : [];
  } catch {
    return [];
  }
}

export async function saveSession(
  record: WorkoutSessionRecord,
): Promise<WorkoutSessionRecord[]> {
  const existing = await loadSessions();
  const updated = [record, ...existing];
  await AsyncStorage.setItem(KEYS.sessions, JSON.stringify(updated));
  return updated;
}

export async function clearSessions(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.sessions);
}

// ---- Goals ----
export async function loadGoals() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.goals);
    return raw ? JSON.parse(raw) : defaultGoals;
  } catch {
    return defaultGoals;
  }
}

export async function saveGoals(goals: typeof defaultGoals) {
  await AsyncStorage.setItem(KEYS.goals, JSON.stringify(goals));
}

// ---- Daily Stats ----
export async function loadDailyStats(): Promise<Record<string, DailyStats>> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.stats);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function saveDailyStats(stats: Record<string, DailyStats>) {
  await AsyncStorage.setItem(KEYS.stats, JSON.stringify(stats));
}

// ---- Onboarding ----
export async function isOnboarded(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.onboarded)) === 'true';
}

export async function setOnboarded(value = true) {
  await AsyncStorage.setItem(KEYS.onboarded, String(value));
}

// ---- Health connection ----
export async function getHealthConnected(): Promise<boolean> {
  return (await AsyncStorage.getItem(KEYS.healthConnected)) === 'true';
}

export async function setHealthConnected(value: boolean) {
  await AsyncStorage.setItem(KEYS.healthConnected, String(value));
}
