import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BarChart, ProgressRing, StatCard } from '@/components';
import { useApp } from '@/store/AppContext';
import { workoutPlans } from '@/data/workouts';
import { colors, radius, spacing, typography } from '@/theme';
import {
  formatNumber,
  formatDate,
  lastNDays,
  dayLabel,
} from '@/utils/helpers';
import type { DailyStats } from '@/types';

export function ProgressScreen() {
  const { sessions, dailyStats, goals, today } = useApp();

  // ---- build last 7 days of data ----
  const weekKeys = lastNDays(7);
  const week = weekKeys.map((key) => {
    const ds = dailyStats[key];
    const daySessions = sessions.filter((s) => s.date.slice(0, 10) === key);
    const workoutCals = daySessions.reduce((sum, s) => sum + s.caloriesBurned, 0);
    return {
      key,
      label: dayLabel(6 - weekKeys.indexOf(key)),
      calories: (ds?.caloriesBurned ?? 0) + workoutCals,
      minutes: (ds?.activeMinutes ?? 0) + daySessions.reduce((s, x) => s + Math.round(x.durationSec / 60), 0),
      workouts: daySessions.length,
    };
  });

  const weekCalTotal = week.reduce((s, d) => s + d.calories, 0);
  const weekWorkouts = sessions.filter((s) => {
    const days = (Date.now() - new Date(s.date).getTime()) / 86400000;
    return days <= 7;
  }).length;
  const maxCal = Math.max(...week.map((d) => d.calories), goals.calories);

  // ---- streak calculation ----
  const streak = React.useMemo(() => {
    let count = 0;
    for (let i = 0; i < 60; i++) {
      const key = weekKeys.includes(lastNDays(7)[6]) ? dateOffset(i) : '';
      const d = dateOffset(i);
      const hasActivity =
        sessions.some((s) => s.date.slice(0, 10) === d) ||
        (dailyStats[d]?.workouts ?? 0) > 0 ||
        (dailyStats[d]?.caloriesBurned ?? 0) > 0;
      if (i === 0 && !hasActivity) {
        // today not done yet; don't break streak for in-progress day
        continue;
      }
      if (hasActivity) count++;
      else break;
    }
    return count;
  }, [sessions, dailyStats]);

  const goalProgress = {
    steps: Math.min(today.steps / goals.steps, 1),
    calories: Math.min(today.caloriesBurned / goals.calories, 1),
    active: Math.min(today.activeMinutes / goals.activeMinutes, 1),
  };

  // all-time stats
  const totalWorkouts = sessions.length;
  const totalCalories = sessions.reduce((s, x) => s + x.caloriesBurned, 0);
  const totalMinutes = Math.round(sessions.reduce((s, x) => s + x.durationSec, 0) / 60);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Your fitness journey at a glance</Text>

        {/* Streak + highlights */}
        <View style={styles.streakRow}>
          <View style={styles.streakCard}>
            <Text style={styles.streakEmoji}>🔥</Text>
            <Text style={styles.streakValue}>{streak}</Text>
            <Text style={styles.streakLabel}>day streak</Text>
          </View>
          <View style={styles.goalRings}>
            <GoalMini label="Steps" pct={goalProgress.steps} color={colors.primary} />
            <GoalMini label="Calories" pct={goalProgress.calories} color={colors.warning} />
            <GoalMini label="Active" pct={goalProgress.active} color={colors.secondary} />
          </View>
        </View>

        {/* Weekly calories chart */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Weekly Calories</Text>
              <Text style={styles.chartSub}>Last 7 days</Text>
            </View>
            <View style={styles.chartTotalBadge}>
              <Text style={styles.chartTotalVal}>{formatNumber(weekCalTotal)}</Text>
              <Text style={styles.chartTotalUnit}>kcal</Text>
            </View>
          </View>
          <BarChart
            data={week.map((d) => ({ label: d.label, value: d.calories }))}
            maxValue={maxCal}
            color={colors.warning}
            height={150}
          />
        </View>

        {/* Weekly active minutes chart */}
        <View style={[styles.chartCard, { marginTop: spacing.md }]}>
          <View style={styles.chartHeader}>
            <View>
              <Text style={styles.chartTitle}>Active Minutes</Text>
              <Text style={styles.chartSub}>Daily activity time</Text>
            </View>
            <View style={styles.chartTotalBadge}>
              <Text style={styles.chartTotalVal}>
                {week.reduce((s, d) => s + d.minutes, 0)}
              </Text>
              <Text style={styles.chartTotalUnit}>min</Text>
            </View>
          </View>
          <BarChart
            data={week.map((d) => ({ label: d.label, value: d.minutes }))}
            maxValue={Math.max(...week.map((d) => d.minutes), goals.activeMinutes)}
            color={colors.secondary}
            height={150}
          />
        </View>

        {/* All-time stats */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
          All-Time Stats
        </Text>
        <View style={styles.statRow}>
          <StatCard icon="🏋️" label="Workouts" value={String(totalWorkouts)} color={colors.accent} />
          <View style={{ width: spacing.md }} />
          <StatCard icon="🔥" label="Calories" value={formatNumber(totalCalories)} color={colors.warning} />
        </View>
        <View style={[styles.statRow, { marginTop: spacing.md }]}>
          <StatCard icon="⏱️" label="Active min" value={String(totalMinutes)} color={colors.secondary} />
          <View style={{ width: spacing.md }} />
          <StatCard icon="📊" label="This week" value={String(weekWorkouts)} color={colors.primary} />
        </View>

        {/* History */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
          Workout History
        </Text>
        {sessions.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📈</Text>
            <Text style={styles.emptyText}>
              Your completed workouts will appear here.
            </Text>
          </View>
        ) : (
          <View style={styles.historyList}>
            {sessions.slice(0, 12).map((s) => {
              const plan = workoutPlans.find((p) => p.id === s.planId);
              return (
                <View key={s.id} style={styles.historyRow}>
                  <View style={[styles.historyIcon, { backgroundColor: `${plan?.accent ?? colors.primary}26` }]}>
                    <Text style={styles.historyEmoji}>{plan?.emoji ?? '💪'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.historyName}>{s.planName}</Text>
                    <Text style={styles.historyDate}>{formatDate(s.date)}</Text>
                  </View>
                  <View style={styles.historyStats}>
                    <Text style={styles.historyCal}>{s.caloriesBurned} kcal</Text>
                    <Text style={styles.historyMin}>{Math.round(s.durationSec / 60)} min</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function GoalMini({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <View style={styles.goalMiniItem}>
      <ProgressRing progress={pct} size={54} stroke={6} color={color} color2={color} delay={100}>
        <Text style={styles.goalMiniPct}>{Math.round(pct * 100)}%</Text>
      </ProgressRing>
      <Text style={styles.goalMiniLabel}>{label}</Text>
    </View>
  );
}

// helper to get date offset outside of memo deps
function dateOffset(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { padding: spacing.lg },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 2, marginBottom: spacing.lg },
  streakRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  streakCard: {
    width: 120,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
  },
  streakEmoji: { fontSize: 32 },
  streakValue: { ...typography.stat, fontSize: 36, color: colors.warning },
  streakLabel: { ...typography.small, color: colors.textSecondary, marginTop: 2 },
  goalRings: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.sm,
  },
  goalMiniItem: { alignItems: 'center' },
  goalMiniPct: { fontSize: 10, fontWeight: '800', color: colors.text },
  goalMiniLabel: { ...typography.small, color: colors.textMuted, marginTop: 3 },
  chartCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  chartTitle: { ...typography.h3, color: colors.text },
  chartSub: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  chartTotalBadge: { alignItems: 'flex-end' },
  chartTotalVal: { ...typography.h2, fontSize: 20, color: colors.text },
  chartTotalUnit: { ...typography.small, color: colors.textMuted },
  sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  statRow: { flexDirection: 'row' },
  empty: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyEmoji: { fontSize: 36 },
  emptyText: { ...typography.body, color: colors.textSecondary, marginTop: spacing.sm },
  historyList: { gap: spacing.sm },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  historyEmoji: { fontSize: 20 },
  historyName: { ...typography.h3, fontSize: 14, color: colors.text },
  historyDate: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  historyStats: { alignItems: 'flex-end' },
  historyCal: { ...typography.h3, fontSize: 13, color: colors.warning },
  historyMin: { ...typography.small, color: colors.textMuted, marginTop: 2 },
});
