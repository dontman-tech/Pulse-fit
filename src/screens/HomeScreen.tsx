import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type {
  CompositeNavigationProp,
} from '@react-navigation/native';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '@/store/AppContext';
import {
  ProgressRing,
  ActivityRings,
  AnimatedCounter,
  StatCard,
  WorkoutCard,
  PulseDot,
} from '@/components';
import { workoutPlans } from '@/data/workouts';
import { colors, radius, spacing, typography } from '@/theme';
import { formatNumber, greeting } from '@/utils/helpers';
import type { RootStackParamList, TabParamList } from '@/navigation/RootNavigator';

type Nav = CompositeNavigationProp<
  BottomTabNavigationProp<TabParamList>,
  NativeStackNavigationProp<RootStackParamList>
>;

export function HomeScreen() {
  const { today, health, healthConnected, sessions, syncHealth } = useApp();
  const navigation = useNavigation<Nav>();
  const [refreshing, setRefreshing] = React.useState(false);

  const movePct = Math.min(today.caloriesBurned / today.goals.calories, 1);
  const exercisePct = Math.min(today.activeMinutes / today.goals.activeMinutes, 1);
  const standPct = Math.min(today.workouts / 3, 1); // 3 workouts = full stand ring
  const stepsPct = Math.min(today.steps / today.goals.steps, 1);

  const featured = workoutPlans.slice(0, 1)[0];
  const recent = sessions.slice(0, 3);

  const onRefresh = async () => {
    setRefreshing(true);
    await syncHealth();
    setRefreshing(false);
  };

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
        }
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.greeting}>{greeting()} 👋</Text>
            <Text style={styles.date}>{todayLabel}</Text>
          </View>
          {healthConnected && (
            <View style={styles.liveBadge}>
              <PulseDot color={colors.secondary} />
              <Text style={styles.liveText}>SYNCED</Text>
            </View>
          )}
        </View>

        {/* Hero progress ring */}
        <View style={styles.heroCard}>
          <LinearGradient
            colors={[`${colors.primary}33`, `${colors.accent}11`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <View style={styles.heroContent}>
              <ProgressRing
                progress={stepsPct}
                size={168}
                stroke={14}
                color={colors.primary}
                color2={colors.accent}
              >
                <View style={styles.ringInner}>
                  <Text style={styles.ringLabel}>STEPS</Text>
                  <AnimatedCounter
                    value={today.steps}
                    formatter={(n) => formatNumber(Math.round(n))}
                    style={styles.ringValue}
                  />
                  <Text style={styles.ringGoal}>
                    of {formatNumber(today.goals.steps)}
                  </Text>
                </View>
              </ProgressRing>

              <View style={styles.heroRight}>
                <Text style={styles.heroTitle}>Activity Rings</Text>
                <Text style={styles.heroSub}>Today's movement</Text>
                <ActivityRings
                  move={movePct}
                  exercise={exercisePct}
                  stand={standPct}
                  size={104}
                />
                <View style={styles.ringLegend}>
                  <Legend color={colors.ringMove} label="Move" />
                  <Legend color={colors.ringExercise} label="Exercise" />
                  <Legend color={colors.ringStand} label="Workouts" />
                </View>
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* Stat cards */}
        <View style={styles.statRow}>
          <StatCard
            icon="🔥"
            label="Calories"
            value={Math.round(today.caloriesBurned).toString()}
            sub={`Goal ${today.goals.calories}`}
            color={colors.warning}
          />
          <View style={{ width: spacing.md }} />
          <StatCard
            icon="⚡"
            label="Active min"
            value={String(today.activeMinutes)}
            sub={`Goal ${today.goals.activeMinutes}`}
            color={colors.secondary}
          />
        </View>
        <View style={[styles.statRow, { marginTop: spacing.md }]}>
          <StatCard
            icon="🏋️"
            label="Workouts"
            value={String(today.workouts)}
            sub={today.workouts > 0 ? 'Great job!' : 'Start one'}
            color={colors.accent}
          />
          <View style={{ width: spacing.md }} />
          <StatCard
            icon={healthConnected ? '💚' : '📡'}
            label="Health"
            value={healthConnected ? 'ON' : 'OFF'}
            sub={healthConnected ? `${Math.round(today.steps / 1000)}k steps` : 'Not synced'}
            color={colors.ringStand}
          />
        </View>

        {/* Featured workout */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Quick Start</Text>
          <Pressable onPress={() => navigation.navigate('Plans')}>
            <Text style={styles.seeAll}>See all</Text>
          </Pressable>
        </View>

        {featured && (
          <WorkoutCard
            plan={featured}
            onPress={() =>
              navigation.navigate('PlanDetail', { planId: featured.id })
            }
          />
        )}

        {/* Recent activity */}
        <View style={[styles.sectionHeader, { marginTop: spacing.xl }]}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
        </View>

        {recent.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🏁</Text>
            <Text style={styles.emptyTitle}>No workouts yet</Text>
            <Text style={styles.emptyText}>
              Complete your first session to see it here.
            </Text>
          </View>
        ) : (
          <View style={styles.recentList}>
            {recent.map((s) => {
              const plan = workoutPlans.find((p) => p.id === s.planId);
              return (
                <View key={s.id} style={styles.recentRow}>
                  <View
                    style={[
                      styles.recentIcon,
                      { backgroundColor: `${plan?.accent ?? colors.primary}33` },
                    ]}
                  >
                    <Text style={styles.recentEmoji}>{plan?.emoji ?? '💪'}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.recentName}>{s.planName}</Text>
                    <Text style={styles.recentMeta}>
                      {s.completedExercises}/{s.totalExercises} exercises ·{' '}
                      {Math.round(s.durationSec / 60)} min
                    </Text>
                  </View>
                  <View style={styles.recentCal}>
                    <Text style={styles.recentCalVal}>{s.caloriesBurned}</Text>
                    <Text style={styles.recentCalUnit}>kcal</Text>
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

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.legendDot, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { padding: spacing.lg },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.lg,
  },
  greeting: { ...typography.title, color: colors.text },
  date: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${colors.secondary}1A`,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  liveText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.secondary,
    letterSpacing: 0.8,
  },
  heroCard: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  heroGradient: {
    borderRadius: radius.xl,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  ringInner: { alignItems: 'center' },
  ringLabel: {
    ...typography.small,
    color: colors.textMuted,
    fontWeight: '800',
    letterSpacing: 1,
  },
  ringValue: { ...typography.stat, color: colors.text, marginVertical: 2 },
  ringGoal: { ...typography.small, color: colors.textSecondary },
  heroRight: { alignItems: 'center', flex: 1 },
  heroTitle: { ...typography.h3, color: colors.text, fontSize: 14 },
  heroSub: { ...typography.small, color: colors.textMuted, marginBottom: spacing.sm },
  ringLegend: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.md,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendText: { ...typography.small, color: colors.textSecondary, fontSize: 10 },
  statRow: { flexDirection: 'row' },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
    marginTop: spacing.xs,
  },
  sectionTitle: { ...typography.h2, color: colors.text },
  seeAll: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  emptyState: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyEmoji: { fontSize: 40 },
  emptyTitle: { ...typography.h3, color: colors.text, marginTop: spacing.sm },
  emptyText: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  recentList: { gap: spacing.sm },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  recentIcon: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recentEmoji: { fontSize: 20 },
  recentName: { ...typography.h3, fontSize: 14, color: colors.text },
  recentMeta: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  recentCal: { alignItems: 'center' },
  recentCalVal: { ...typography.h2, fontSize: 16, color: colors.warning },
  recentCalUnit: { ...typography.small, color: colors.textMuted, fontSize: 9 },
});
