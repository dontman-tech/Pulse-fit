import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Alert,
  Switch,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp, healthAvailable } from '@/store/AppContext';
import { PulseDot } from '@/components';
import { colors, radius, spacing, typography } from '@/theme';

export function ProfileScreen() {
  const {
    goals,
    updateGoals,
    healthConnected,
    connectHealth,
    syncHealth,
    sessions,
  } = useApp();
  const [connecting, setConnecting] = React.useState(false);

  // editable goal fields
  const [stepInput, setStepInput] = React.useState(String(goals.steps));
  const [calInput, setCalInput] = React.useState(String(goals.calories));
  const [minInput, setMinInput] = React.useState(String(goals.activeMinutes));

  React.useEffect(() => {
    setStepInput(String(goals.steps));
    setCalInput(String(goals.calories));
    setMinInput(String(goals.activeMinutes));
  }, [goals]);

  const handleConnect = async () => {
    setConnecting(true);
    const granted = await connectHealth();
    setConnecting(false);
    if (granted) {
      Alert.alert(
        healthConnected ? 'Already Connected' : 'Connected! 🎉',
        healthAvailable
          ? 'Pulse Fit is now syncing your steps, calories, and activity from Apple Health / Google Fit.'
          : 'Health sync is enabled in simulation mode. On a real device build, this connects to Apple Health / Google Fit.',
      );
    } else {
      Alert.alert(
        'Permission Needed',
        'We couldn\'t access health data. Please enable Pulse Fit in your Health / Google Fit app settings.',
      );
    }
  };

  const saveGoals = () => {
    const steps = Math.max(500, parseInt(stepInput) || goals.steps);
    const calories = Math.max(50, parseInt(calInput) || goals.calories);
    const activeMinutes = Math.max(5, parseInt(minInput) || goals.activeMinutes);
    updateGoals({ steps, calories, activeMinutes });
    Alert.alert('Goals Updated', 'Your daily goals have been saved. 💪');
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>Profile</Text>

        {/* User card */}
        <View style={styles.userCard}>
          <LinearGradient
            colors={[`${colors.primary}33`, `${colors.accent}14`]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.userRow}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>💪</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.userName}>Athlete</Text>
              <Text style={styles.userSub}>
                {sessions.length} workouts completed
              </Text>
            </View>
            <View style={styles.levelBadge}>
              <Text style={styles.levelText}>
                {sessions.length >= 20 ? 'ELITE' : sessions.length >= 5 ? 'PRO' : 'ROOKIE'}
              </Text>
            </View>
          </View>
        </View>

        {/* Health Sync */}
        <Text style={styles.sectionTitle}>Health Sync</Text>
        <View style={styles.syncCard}>
          <View style={styles.syncIconRow}>
            <View
              style={[
                styles.syncIcon,
                { backgroundColor: healthConnected ? `${colors.secondary}26` : `${colors.primary}26` },
              ]}
            >
              <Text style={styles.syncEmoji}>{healthConnected ? '💚' : '📡'}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.syncTitleRow}>
                <Text style={styles.syncTitle}>Apple Health / Google Fit</Text>
                {healthConnected && <PulseDot color={colors.secondary} />}
              </View>
              <Text style={styles.syncDesc}>
                {healthConnected
                  ? 'Live sync active. Pull to refresh on Home.'
                  : 'Connect to sync steps, calories & activity automatically.'}
              </Text>
              {!healthAvailable && (
                <Text style={styles.syncNote}>
                  ⚠️ Native module not detected — running in simulation. Build with{' '}
                  <Text style={styles.code}>expo prebuild</Text> for live data.
                </Text>
              )}
            </View>
          </View>
          <Pressable
            onPress={handleConnect}
            disabled={connecting}
            style={({ pressed }) => [styles.syncBtn, pressed && { opacity: 0.9 }]}
          >
            <LinearGradient
              colors={
                healthConnected
                  ? [colors.bgElevated, colors.bgElevated]
                  : [colors.primary, colors.accent]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={[styles.syncBtnText, healthConnected && { color: colors.secondary }]}>
              {connecting
                ? 'Connecting...'
                : healthConnected
                ? '✓ Connected — Tap to Re-sync'
                : 'Connect Health'}
            </Text>
          </Pressable>
          {healthConnected && (
            <Pressable onPress={syncHealth} style={styles.refreshLink}>
              <Text style={styles.refreshText}>↻ Refresh now</Text>
            </Pressable>
          )}
        </View>

        {/* Goals */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>
          Daily Goals
        </Text>
        <View style={styles.goalsCard}>
          <GoalEditor
            icon="👣"
            label="Steps"
            unit="steps"
            value={stepInput}
            onChange={setStepInput}
          />
          <View style={styles.divider} />
          <GoalEditor
            icon="🔥"
            label="Calories"
            unit="kcal"
            value={calInput}
            onChange={setCalInput}
          />
          <View style={styles.divider} />
          <GoalEditor
            icon="⚡"
            label="Active Minutes"
            unit="min"
            value={minInput}
            onChange={setMinInput}
          />
        </View>
        <Pressable onPress={saveGoals} style={({ pressed }) => [styles.saveBtn, pressed && { opacity: 0.9 }]}>
          <Text style={styles.saveBtnText}>Save Goals</Text>
        </Pressable>

        {/* About */}
        <Text style={[styles.sectionTitle, { marginTop: spacing.xl }]}>About</Text>
        <View style={styles.aboutCard}>
          <AboutRow icon="📱" label="App" value="Pulse Fit v1.0.0" />
          <View style={styles.divider} />
          <AboutRow icon="🎨" label="Theme" value="Dark" />
          <View style={styles.divider} />
          <AboutRow icon="📊" label="Data stored" value="On-device only" />
        </View>
        <Text style={styles.footer}>Made with 💜 for your fitness journey</Text>
        <View style={{ height: 100 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function GoalEditor({
  icon,
  label,
  unit,
  value,
  onChange,
}: {
  icon: string;
  label: string;
  unit: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={styles.goalEditorRow}>
      <Text style={styles.goalEditorIcon}>{icon}</Text>
      <Text style={styles.goalEditorLabel}>{label}</Text>
      <View style={styles.goalInputWrap}>
        <TextInput
          style={styles.goalInput}
          value={value}
          onChangeText={onChange}
          keyboardType="numeric"
          returnKeyType="done"
          selectTextOnFocus
        />
        <Text style={styles.goalUnit}>{unit}</Text>
      </View>
    </View>
  );
}

function AboutRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <View style={styles.aboutRow}>
      <Text style={styles.aboutIcon}>{icon}</Text>
      <Text style={styles.aboutLabel}>{label}</Text>
      <Text style={styles.aboutValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  scroll: { flex: 1 },
  content: { padding: spacing.lg },
  title: { ...typography.title, color: colors.text, marginBottom: spacing.lg },
  userCard: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.lg,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    gap: spacing.md,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 28 },
  userName: { ...typography.h2, color: colors.text },
  userSub: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  levelBadge: {
    backgroundColor: `${colors.accent}22`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  levelText: { fontSize: 11, fontWeight: '800', color: colors.accent, letterSpacing: 0.5 },
  sectionTitle: { ...typography.h2, color: colors.text, marginBottom: spacing.md },
  syncCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  syncIconRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  syncIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  syncEmoji: { fontSize: 24 },
  syncTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  syncTitle: { ...typography.h3, color: colors.text },
  syncDesc: { ...typography.body, color: colors.textSecondary, marginTop: 3, lineHeight: 20 },
  syncNote: { ...typography.small, color: colors.warning, marginTop: 6, lineHeight: 16 },
  code: { fontFamily: 'monospace', color: colors.secondary, fontWeight: '700' },
  syncBtn: {
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    overflow: 'hidden',
  },
  syncBtnText: { color: colors.white, ...typography.h3, fontSize: 15 },
  refreshLink: { alignSelf: 'center', marginTop: spacing.sm, padding: spacing.xs },
  refreshText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  goalsCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  goalEditorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  goalEditorIcon: { fontSize: 20 },
  goalEditorLabel: { ...typography.h3, flex: 1, color: colors.text },
  goalInputWrap: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  goalInput: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.text,
    backgroundColor: colors.bgElevated,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.sm,
    minWidth: 70,
    textAlign: 'center',
  },
  goalUnit: { ...typography.small, color: colors.textMuted },
  divider: { height: 1, backgroundColor: colors.border },
  saveBtn: {
    marginTop: spacing.md,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  saveBtnText: { color: colors.white, ...typography.h3 },
  aboutCard: {
    backgroundColor: colors.bgCard,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  aboutIcon: { fontSize: 18 },
  aboutLabel: { ...typography.body, flex: 1, color: colors.text },
  aboutValue: { ...typography.caption, color: colors.textSecondary },
  footer: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});
