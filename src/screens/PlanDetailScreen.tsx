import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { getPlanById, difficultyMeta } from '@/data/workouts';
import { ExerciseItem } from '@/components';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type RouteProps = RouteProp<RootStackParamList, 'PlanDetail'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

export function PlanDetailScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<Nav>();
  const plan = getPlanById(route.params.planId);

  if (!plan) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Plan not found</Text>
      </View>
    );
  }

  const diff = difficultyMeta[plan.difficulty];
  const totalSets = plan.exercises.reduce((s, e) => s + e.sets, 0);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Hero banner */}
      <View style={styles.hero}>
        <LinearGradient
          colors={[`${plan.accent}40`, colors.bg]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.heroInner}>
          <View style={[styles.emojiBadge, { backgroundColor: `${plan.accent}33` }]}>
            <Text style={styles.emoji}>{plan.emoji}</Text>
          </View>
          <View style={styles.heroMeta}>
            <View style={[styles.diffPill, { backgroundColor: `${diff.color}22` }]}>
              <Text style={[styles.diffText, { color: diff.color }]}>
                {diff.label}
              </Text>
            </View>
            <View style={styles.heroStats}>
              <HeroStat icon="⏱️" value={`${plan.durationMin}m`} />
              <HeroStat icon="🔥" value={`${plan.estimatedCalories}`} />
              <HeroStat icon="📋" value={`${plan.exercises.length}`} />
            </View>
          </View>
        </View>
        <Text style={styles.planName}>{plan.name}</Text>
        <Text style={styles.description}>{plan.description}</Text>
      </View>

      {/* Overview stats */}
      <View style={styles.overviewRow}>
        <OverviewCard label="Exercises" value={String(plan.exercises.length)} icon="🏋️" />
        <OverviewCard label="Total Sets" value={String(totalSets)} icon="🔁" />
        <OverviewCard label="Est. Calories" value={`${plan.estimatedCalories}`} icon="🔥" />
      </View>

      {/* Exercise list */}
      <Text style={styles.sectionTitle}>Exercises</Text>
      <View style={styles.exerciseList}>
        {plan.exercises.map((ex, i) => (
          <View key={ex.id} style={{ marginBottom: spacing.sm }}>
            <ExerciseItem exercise={ex} index={i} />
          </View>
        ))}
      </View>

      <View style={{ height: 120 }} />
      {/* Start CTA */}
      <View style={styles.ctaWrap}>
        <Pressable
          onPress={() =>
            navigation.navigate('WorkoutSession', { planId: plan.id })
          }
          style={({ pressed }) => [styles.cta, pressed && { opacity: 0.9 }]}
        >
          <LinearGradient
            colors={[plan.accent, colors.primary]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.ctaEmoji}>▶</Text>
          <Text style={styles.ctaText}>Start Workout</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function HeroStat({ icon, value }: { icon: string; value: string }) {
  return (
    <View style={styles.heroStatItem}>
      <Text style={styles.heroStatIcon}>{icon}</Text>
      <Text style={styles.heroStatVal}>{value}</Text>
    </View>
  );
}

function OverviewCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: string;
}) {
  return (
    <View style={styles.overviewCard}>
      <Text style={styles.overviewIcon}>{icon}</Text>
      <Text style={styles.overviewValue}>{value}</Text>
      <Text style={styles.overviewLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  title: { ...typography.h1, color: colors.text },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  emojiBadge: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: { fontSize: 32 },
  heroMeta: { flex: 1 },
  diffPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  diffText: { fontSize: 11, fontWeight: '800' },
  heroStats: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  heroStatItem: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  heroStatIcon: { fontSize: 13 },
  heroStatVal: { ...typography.h3, fontSize: 14, color: colors.text },
  planName: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.md,
    fontSize: 28,
  },
  description: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.xs,
    lineHeight: 22,
  },
  overviewRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  overviewCard: {
    flex: 1,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  overviewIcon: { fontSize: 18 },
  overviewValue: { ...typography.h2, fontSize: 20, color: colors.text, marginTop: 4 },
  overviewLabel: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  exerciseList: {},
  ctaWrap: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.lg },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 4,
    overflow: 'hidden',
  },
  ctaEmoji: { color: colors.white, fontSize: 16, fontWeight: '800' },
  ctaText: { color: colors.white, ...typography.h3, fontSize: 17 },
});
