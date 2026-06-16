import React from 'react';
import { Text, View, StyleSheet } from 'react-native';
import type { Exercise } from '@/types';
import { colors, radius, spacing, typography } from '@/theme';

const categoryColors: Record<string, string> = {
  strength: '#FFB547',
  cardio: '#FF375F',
  core: '#00D9A6',
  flexibility: '#00D4FF',
  balance: '#A78BFA',
};

interface ExerciseItemProps {
  exercise: Exercise;
  index: number;
  active?: boolean;
  done?: boolean;
}

export function ExerciseItem({
  exercise,
  index,
  active,
  done,
}: ExerciseItemProps) {
  const catColor = categoryColors[exercise.category] ?? colors.primary;
  const targetText =
    exercise.metric === 'time'
      ? `${exercise.target}s`
      : `${exercise.target} reps`;

  return (
    <View
      style={[
        styles.row,
        active && { borderColor: catColor, backgroundColor: `${catColor}14` },
        done && styles.doneRow,
      ]}
    >
      <View style={[styles.indexBadge, { backgroundColor: `${catColor}22` }]}>
        <Text style={[styles.indexText, { color: catColor }]}>
          {done ? '✓' : index + 1}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.emoji}>{exercise.emoji}</Text>
          <Text
            style={[styles.name, done && styles.doneText]}
            numberOfLines={1}
          >
            {exercise.name}
          </Text>
        </View>
        <Text style={styles.muscle}>{exercise.muscle}</Text>
      </View>

      <View style={styles.meta}>
        <View style={[styles.pill, { borderColor: `${catColor}55` }]}>
          <Text style={[styles.pillText, { color: catColor }]}>
            {targetText}
          </Text>
        </View>
        <Text style={styles.sets}>{exercise.sets} sets</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    gap: spacing.sm + 2,
  },
  doneRow: {
    opacity: 0.55,
  },
  indexBadge: {
    width: 34,
    height: 34,
    borderRadius: radius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  indexText: {
    fontSize: 15,
    fontWeight: '800',
  },
  body: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  emoji: {
    fontSize: 15,
  },
  name: {
    ...typography.h3,
    fontSize: 15,
    color: colors.text,
  },
  doneText: {
    textDecorationLine: 'line-through',
    color: colors.textMuted,
  },
  muscle: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 2,
    marginLeft: 21,
  },
  meta: {
    alignItems: 'flex-end',
  },
  pill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
    borderWidth: 1,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sets: {
    ...typography.small,
    color: colors.textMuted,
    marginTop: 3,
  },
});
