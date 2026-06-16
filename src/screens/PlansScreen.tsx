import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useApp } from '@/store/AppContext';
import { WorkoutCard } from '@/components';
import { workoutPlans, difficultyMeta } from '@/data/workouts';
import { colors, radius, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/navigation/RootNavigator';
import type { ExerciseCategory } from '@/types';

type Nav = NativeStackNavigationProp<RootStackParamList>;

const categories: { key: ExerciseCategory | 'all'; label: string; emoji: string }[] = [
  { key: 'all', label: 'All', emoji: '✨' },
  { key: 'strength', label: 'Strength', emoji: '💪' },
  { key: 'cardio', label: 'Cardio', emoji: '⚡' },
  { key: 'core', label: 'Core', emoji: '🎯' },
  { key: 'flexibility', label: 'Flexibility', emoji: '🧘' },
];

export function PlansScreen() {
  const navigation = useNavigation<Nav>();
  const { sessions } = useApp();
  const [active, setActive] = React.useState<ExerciseCategory | 'all'>('all');

  const filtered =
    active === 'all'
      ? workoutPlans
      : workoutPlans.filter((p) => p.category === active);

  // count completions per plan
  const completionCount: Record<string, number> = {};
  sessions.forEach((s) => {
    completionCount[s.planId] = (completionCount[s.planId] ?? 0) + 1;
  });

  const totalCompletions = sessions.length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Workout Plans</Text>
        <Text style={styles.subtitle}>
          {totalCompletions > 0
            ? `${totalCompletions} session${totalCompletions > 1 ? 's' : ''} completed 🔥`
            : 'Choose your next challenge'}
        </Text>
      </View>

      {/* Category chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {categories.map((cat) => {
          const isActive = active === cat.key;
          return (
            <Pressable
              key={cat.key}
              onPress={() => setActive(cat.key)}
              style={[
                styles.chip,
                isActive && { backgroundColor: colors.primary, borderColor: colors.primary },
              ]}
            >
              <Text style={styles.chipEmoji}>{cat.emoji}</Text>
              <Text
                style={[
                  styles.chipText,
                  isActive && { color: colors.white },
                ]}
              >
                {cat.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Plans list */}
      <SectionList
        sections={[{ title: '', data: filtered }]}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={{ marginBottom: spacing.md }}>
            {completionCount[item.id] ? (
              <View style={styles.countBadgeRow}>
                <Text style={styles.countBadge}>
                  ✓ Completed {completionCount[item.id]}×
                </Text>
              </View>
            ) : null}
            <WorkoutCard
              plan={item}
              onPress={() =>
                navigation.navigate('PlanDetail', { planId: item.id })
              }
            />
          </View>
        )}
        renderSectionHeader={() => <View style={{ height: spacing.xs }} />}
        ItemSeparatorComponent={() => <View style={{ height: 0 }} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: spacing.md },
  title: { ...typography.title, color: colors.text },
  subtitle: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  chipsRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.full,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipEmoji: { fontSize: 14 },
  chipText: { ...typography.caption, color: colors.textSecondary, fontWeight: '600' },
  list: { padding: spacing.lg, paddingTop: spacing.sm },
  countBadgeRow: { marginBottom: 6, marginLeft: 2 },
  countBadge: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.secondary,
  },
});
