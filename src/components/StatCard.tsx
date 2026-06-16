import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, radius, spacing, typography } from '@/theme';

interface StatCardProps {
  icon: string;
  label: string;
  value: string;
  sub?: string;
  color?: string;
}

export function StatCard({
  icon,
  label,
  value,
  sub,
  color = colors.primary,
}: StatCardProps) {
  return (
    <LinearGradient
      colors={[colors.bgCard, colors.bgElevated]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <View style={[styles.iconBadge, { backgroundColor: `${color}22` }]}>
        <Text style={[styles.icon, { color }]}>{icon}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
      {sub ? <Text style={[styles.sub, { color }]}>{sub}</Text> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 110,
    borderWidth: 1,
    borderColor: colors.border,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  icon: {
    fontSize: 18,
  },
  value: {
    ...typography.h1,
    color: colors.text,
    fontSize: 24,
  },
  label: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  sub: {
    ...typography.small,
    marginTop: spacing.xs,
    fontWeight: '700',
  },
});
