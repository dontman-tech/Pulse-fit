import React from 'react';
import { Pressable, Text, View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import type { WorkoutPlan } from '@/types';
import { colors, radius, spacing, typography } from '@/theme';
import { difficultyMeta } from '@/data/workouts';

interface WorkoutCardProps {
  plan: WorkoutPlan;
  onPress: () => void;
  compact?: boolean;
}

export function WorkoutCard({ plan, onPress, compact }: WorkoutCardProps) {
  const diff = difficultyMeta[plan.difficulty];

  return (
    <Pressable onPress={onPress}>
      {({ pressed }) => (
        <LinearGradient
          colors={[`${plan.accent}26`, colors.bgCard]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.card, pressed && styles.pressed]}
        >
          <View style={[styles.accentBar, { backgroundColor: plan.accent }]} />
          <View style={styles.header}>
            <View
              style={[styles.emojiBadge, { backgroundColor: `${plan.accent}33` }]}
            >
              <Text style={styles.emoji}>{plan.emoji}</Text>
            </View>
            <View style={styles.headerMeta}>
              <View
                style={[
                  styles.diffPill,
                  { backgroundColor: `${diff.color}22` },
                ]}
              >
                <View style={[styles.diffDot, { backgroundColor: diff.color }]} />
                <Text style={[styles.diffText, { color: diff.color }]}>
                  {diff.label}
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.title}>{plan.name}</Text>
          <Text style={styles.tagline}>{plan.tagline}</Text>

          {!compact && (
            <View style={styles.metaRow}>
              <Meta icon="⏱️" text={`${plan.durationMin} min`} />
              <Meta icon="🔥" text={`${plan.estimatedCalories} kcal`} />
              <Meta icon="📋" text={`${plan.exercises.length} ex`} />
            </View>
          )}
        </LinearGradient>
      )}
    </Pressable>
  );
}

function Meta({ icon, text }: { icon: string; text: string }) {
  return (
    <View style={styles.metaItem}>
      <Text style={styles.metaIcon}>{icon}</Text>
      <Text style={styles.metaText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.985 }],
  },
  accentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  emojiBadge: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 26,
  },
  headerMeta: {
    alignItems: 'flex-end',
  },
  diffPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    gap: 5,
  },
  diffDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  diffText: {
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    ...typography.h2,
    color: colors.text,
    marginTop: spacing.sm + 2,
  },
  tagline: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.md,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaIcon: {
    fontSize: 13,
  },
  metaText: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
