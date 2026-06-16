import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  AppState,
  BackHandler,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import { getPlanById } from '@/data/workouts';
import { ProgressRing } from '@/components';
import { useApp } from '@/store/AppContext';
import { writeWorkoutToHealth } from '@/services/health';
import { colors, radius, spacing, typography } from '@/theme';
import { formatDuration } from '@/utils/helpers';
import type { RootStackParamList } from '@/navigation/RootNavigator';

type RouteProps = RouteProp<RootStackParamList, 'WorkoutSession'>;
type Nav = NativeStackNavigationProp<RootStackParamList>;

type Phase = 'work' | 'rest' | 'complete';

export function WorkoutSessionScreen() {
  const route = useRoute<RouteProps>();
  const navigation = useNavigation<Nav>();
  const { completeWorkout, healthConnected } = useApp();
  const plan = getPlanById(route.params.planId);

  // ---- session state ----
  const [exerciseIndex, setExerciseIndex] = React.useState(0);
  const [setNum, setSetNum] = React.useState(1);
  const [phase, setPhase] = React.useState<Phase>('work');
  const [countdown, setCountdown] = React.useState(0); // for time-based exercise or rest
  const [sessionElapsed, setSessionElapsed] = React.useState(0); // total seconds
  const [caloriesBurned, setCaloriesBurned] = React.useState(0);
  const [setsDone, setSetsDone] = React.useState(0);

  const exercise = plan?.exercises[exerciseIndex];

  // ---- initialize countdown for time-based exercises ----
  React.useEffect(() => {
    if (!exercise) return;
    if (phase === 'work' && exercise.metric === 'time') {
      setCountdown(exercise.target);
    }
  }, [exercise, phase]);

  // ---- main ticking loop ----
  React.useEffect(() => {
    const interval = setInterval(() => {
      // total session time always advances during work/rest
      setSessionElapsed((s) => s + 1);

      if (phase === 'work' && exercise?.metric === 'time') {
        setCountdown((c) => {
          if (c <= 1) {
            // time exercise finished
            handleSetComplete();
            return 0;
          }
          return c - 1;
        });
      } else if (phase === 'rest') {
        setCountdown((c) => {
          if (c <= 1) {
            advanceFromRest();
            return 0;
          }
          return c - 1;
        });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [phase, exercise]);

  // ---- handle Android back ----
  React.useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleExit();
      return true;
    });
    return () => sub.remove();
  }, []);

  // ---- keep timer accurate across app backgrounding ----
  React.useEffect(() => {
    let bgTime = 0;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && bgTime > 0) {
        const delta = Math.round((Date.now() - bgTime) / 1000);
        setSessionElapsed((s) => s + delta);
      }
      if (state === 'background' || state === 'inactive') {
        bgTime = Date.now();
      } else {
        bgTime = 0;
      }
    });
    return () => sub.remove();
  }, []);

  if (!plan || !exercise) {
    return (
      <View style={styles.center}>
        <Text style={styles.fallbackText}>Plan not found</Text>
      </View>
    );
  }

  const totalSets = plan.exercises.reduce((s, e) => s + e.sets, 0);
  const overallProgress = setsDone / totalSets;

  // ---- core flow functions ----
  function handleSetComplete() {
    if (!exercise) return;
    const cals = exercise.caloriesPerSet;
    setCaloriesBurned((c) => c + cals);
    setSetsDone((n) => n + 1);

    const isLastSet = setNum >= exercise.sets;
    const isLastExercise = exerciseIndex >= plan!.exercises.length - 1;

    if (isLastSet && isLastExercise) {
      finishWorkout();
    } else {
      setPhase('rest');
      setCountdown(exercise.rest);
    }
  }

  function advanceFromRest() {
    const isLastSet = setNum >= exercise!.sets;
    if (isLastSet) {
      setSetNum(1);
      setExerciseIndex((i) => i + 1);
    } else {
      setSetNum((n) => n + 1);
    }
    setPhase('work');
  }

  function skipRest() {
    advanceFromRest();
  }

  function finishWorkout() {
    setPhase('complete');
    completeWorkout(plan!, sessionElapsed, caloriesBurned);
    // write back to health if connected
    const startISO = new Date(Date.now() - sessionElapsed * 1000).toISOString();
    writeWorkoutToHealth({
      type:
        plan!.category === 'cardio'
          ? 'hiit'
          : plan!.category === 'flexibility'
          ? 'flexibility'
          : plan!.category === 'core'
          ? 'core'
          : 'traditional',
      startISO,
      endISO: new Date().toISOString(),
      calories: caloriesBurned,
    });
  }

  function handleExit() {
    navigation.navigate('Tabs');
  }

  // ---- skip current exercise ----
  function skipExercise() {
    if (!exercise) return;
    if (exerciseIndex < plan!.exercises.length - 1) {
      // mark remaining sets as done for progress
      setSetsDone((n) => n + (exercise.sets - setNum + 1));
      setExerciseIndex((i) => i + 1);
      setSetNum(1);
      setPhase('work');
    } else {
      finishWorkout();
    }
  }

  // ====== COMPLETE SCREEN ======
  if (phase === 'complete') {
    const minutes = Math.max(1, Math.round(sessionElapsed / 60));
    return (
      <CompleteView
        planEmoji={plan.emoji}
        planName={plan.name}
        accent={plan.accent}
        minutes={minutes}
        calories={caloriesBurned}
        exercises={plan.exercises.length}
        sets={setsDone}
        onDone={() => navigation.navigate('Tabs')}
        healthConnected={healthConnected}
      />
    );
  }

  // ====== REST PHASE ======
  if (phase === 'rest') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.phaseContainer}>
          <SessionBar
            elapsed={sessionElapsed}
            index={exerciseIndex}
            total={plan.exercises.length}
            progress={overallProgress}
          />
          <View style={styles.restCenter}>
            <Text style={styles.restEmoji}>😮‍💨</Text>
            <Text style={styles.restTitle}>Rest</Text>
            <ProgressRing
              progress={countdown / exercise.rest}
              size={220}
              stroke={18}
              color={colors.secondary}
              color2={colors.ringStand}
              key={`rest-${countdown > 0 ? Math.ceil(countdown / exercise.rest) : 0}`}
            >
              <View style={styles.countInner}>
                <Text style={styles.countNum}>{countdown}</Text>
                <Text style={styles.countLabel}>seconds</Text>
              </View>
            </ProgressRing>
            <Text style={styles.restNext}>
              Next: {exercise.name} · Set {setNum + (setNum >= exercise.sets ? 0 : 1) > exercise.sets ? 1 : Math.min(setNum + 1, exercise.sets)}
            </Text>
            <Pressable onPress={skipRest} style={styles.skipRestBtn}>
              <Text style={styles.skipRestText}>Skip Rest →</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // ====== WORK PHASE ======
  const progressFraction =
    exercise.metric === 'time' ? 1 - countdown / exercise.target : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.phaseContainer}>
        <SessionBar
          elapsed={sessionElapsed}
          index={exerciseIndex}
          total={plan.exercises.length}
          progress={overallProgress}
        />

        <View style={styles.exerciseHeader}>
          <View style={[styles.exerciseEmojiBadge, { backgroundColor: `${plan.accent}33` }]}>
            <Text style={styles.exerciseEmoji}>{exercise.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.exerciseName}>{exercise.name}</Text>
            <Text style={styles.exerciseMuscle}>{exercise.muscle}</Text>
          </View>
        </View>

        <View style={styles.setPills}>
          {Array.from({ length: exercise.sets }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.setPill,
                i + 1 < setNum && styles.setPillDone,
                i + 1 === setNum && styles.setPillActive,
              ]}
            >
              <Text
                style={[
                  styles.setPillText,
                  i + 1 < setNum && { color: colors.secondary },
                  i + 1 === setNum && { color: colors.white },
                ]}
              >
                {i + 1 < setNum ? '✓' : `Set ${i + 1}`}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.workCenter}>
          {exercise.metric === 'time' ? (
            <ProgressRing
              progress={progressFraction}
              size={240}
              stroke={20}
              color={plan.accent}
              color2={colors.accent}
              key={`work-${exerciseIndex}-${setNum}`}
            >
              <View style={styles.countInner}>
                <Text style={styles.targetLabel}>TIME LEFT</Text>
                <Text style={styles.countNumBig}>{formatDuration(countdown)}</Text>
                <Text style={styles.countLabel}>of {exercise.target}s</Text>
              </View>
            </ProgressRing>
          ) : (
            <ProgressRing
              progress={1}
              size={240}
              stroke={20}
              color={plan.accent}
              color2={colors.accent}
              key={`rep-${exerciseIndex}-${setNum}`}
            >
              <View style={styles.countInner}>
                <Text style={styles.targetLabel}>TARGET</Text>
                <Text style={styles.countNumBig}>{exercise.target}</Text>
                <Text style={styles.countLabel}>reps</Text>
              </View>
            </ProgressRing>
          )}

          {/* Instructions */}
          <View style={styles.instructions}>
            {exercise.instructions.map((step, i) => (
              <View key={i} style={styles.instructionRow}>
                <Text style={styles.instructionDot}>•</Text>
                <Text style={styles.instructionText}>{step}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Bottom controls */}
        <View style={styles.controlsRow}>
          <Pressable onPress={handleExit} style={styles.exitBtn}>
            <Text style={styles.exitText}>✕</Text>
          </Pressable>

          {exercise.metric === 'reps' ? (
            <Pressable
              onPress={handleSetComplete}
              style={({ pressed }) => [
                styles.completeBtn,
                pressed && { opacity: 0.9, transform: [{ scale: 0.97 }] },
              ]}
            >
              <LinearGradient
                colors={[plan.accent, colors.primary]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={styles.completeText}>Complete Set ✓</Text>
            </Pressable>
          ) : (
            <Pressable onPress={handleSetComplete} style={styles.doneEarlyBtn}>
              <Text style={styles.doneEarlyText}>Done Early</Text>
            </Pressable>
          )}

          <Pressable onPress={skipExercise} style={styles.skipBtn}>
            <Text style={styles.skipText}>⏭</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

// ============================================================================
// Session progress bar (top)
// ============================================================================
function SessionBar({
  elapsed,
  index,
  total,
  progress,
}: {
  elapsed: number;
  index: number;
  total: number;
  progress: number;
}) {
  return (
    <View style={styles.sessionBar}>
      <View style={styles.sessionBarTop}>
        <Text style={styles.sessionBarEx}>
          Exercise {index + 1}/{total}
        </Text>
        <Text style={styles.sessionBarTime}>⏱ {formatDuration(elapsed)}</Text>
      </View>
      <View style={styles.sessionTrack}>
        <View
          style={[styles.sessionFill, { width: `${Math.min(progress * 100, 100)}%` }]}
        />
      </View>
    </View>
  );
}

// ============================================================================
// Completion view
// ============================================================================
function CompleteView({
  planEmoji,
  planName,
  accent,
  minutes,
  calories,
  exercises,
  sets,
  onDone,
  healthConnected,
}: {
  planEmoji: string;
  planName: string;
  accent: string;
  minutes: number;
  calories: number;
  exercises: number;
  sets: number;
  onDone: () => void;
  healthConnected: boolean;
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.completeContainer}>
        <LinearGradient
          colors={[`${accent}40`, colors.bg]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={styles.completeContent}>
          <ProgressRing progress={1} size={180} stroke={14} color={accent} color2={colors.accent}>
            <View style={styles.completeRing}>
              <Text style={styles.completeEmoji}>🎉</Text>
              <Text style={styles.completeTitle}>Done!</Text>
            </View>
          </ProgressRing>

          <Text style={styles.completePlan}>
            {planEmoji} {planName}
          </Text>
          <Text style={styles.completeSub}>Workout complete — amazing work!</Text>

          <View style={styles.completeStats}>
            <CompleteStat icon="⏱️" value={`${minutes}`} unit="min" />
            <CompleteStat icon="🔥" value={`${calories}`} unit="kcal" />
            <CompleteStat icon="🎯" value={`${exercises}`} unit="ex" />
            <CompleteStat icon="🔁" value={`${sets}`} unit="sets" />
          </View>

          {healthConnected ? (
            <View style={styles.syncedNote}>
              <Text style={styles.syncedText}>💚 Synced to Apple Health / Google Fit</Text>
            </View>
          ) : null}

          <Pressable onPress={onDone} style={({ pressed }) => [styles.finishBtn, pressed && { opacity: 0.9 }]}>
            <LinearGradient
              colors={[accent, colors.primary]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
            <Text style={styles.finishText}>Finish & View Progress</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

function CompleteStat({
  icon,
  value,
  unit,
}: {
  icon: string;
  value: string;
  unit: string;
}) {
  return (
    <View style={styles.completeStatCard}>
      <Text style={styles.completeStatIcon}>{icon}</Text>
      <Text style={styles.completeStatValue}>{value}</Text>
      <Text style={styles.completeStatUnit}>{unit}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  fallbackText: { ...typography.h2, color: colors.text },
  phaseContainer: { flex: 1, padding: spacing.lg },
  sessionBar: { marginBottom: spacing.lg },
  sessionBarTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sessionBarEx: { ...typography.caption, color: colors.textSecondary, fontWeight: '700' },
  sessionBarTime: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  sessionTrack: {
    height: 6,
    backgroundColor: colors.bgElevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  sessionFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  exerciseEmojiBadge: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  exerciseEmoji: { fontSize: 28 },
  exerciseName: { ...typography.h2, color: colors.text },
  exerciseMuscle: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  setPills: { flexDirection: 'row', gap: spacing.xs, marginBottom: spacing.lg },
  setPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: colors.bgCard,
    borderWidth: 1.5,
    borderColor: colors.border,
    alignItems: 'center',
  },
  setPillDone: { borderColor: colors.secondary, backgroundColor: `${colors.secondary}18` },
  setPillActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  setPillText: { ...typography.small, color: colors.textSecondary, fontWeight: '700' },
  workCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  countInner: { alignItems: 'center' },
  targetLabel: { ...typography.small, color: colors.textMuted, fontWeight: '800', letterSpacing: 1 },
  countNum: { ...typography.stat, fontSize: 64, color: colors.text },
  countNumBig: { ...typography.stat, fontSize: 60, color: colors.text },
  countLabel: { ...typography.body, color: colors.textSecondary, marginTop: 2 },
  instructions: {
    marginTop: spacing.lg,
    width: '100%',
    maxWidth: 320,
  },
  instructionRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: 6 },
  instructionDot: { color: colors.primary, fontWeight: '800', fontSize: 16 },
  instructionText: { ...typography.body, color: colors.textSecondary, flex: 1, lineHeight: 21 },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingTop: spacing.md,
  },
  exitBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  exitText: { color: colors.textMuted, fontSize: 18, fontWeight: '800' },
  completeBtn: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md + 4,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  completeText: { color: colors.white, ...typography.h3, fontSize: 16 },
  doneEarlyBtn: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.md + 4,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  doneEarlyText: { color: colors.primary, ...typography.h3, fontSize: 15 },
  skipBtn: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    backgroundColor: colors.bgCard,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  skipText: { color: colors.textMuted, fontSize: 18 },
  // rest
  restCenter: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  restEmoji: { fontSize: 48 },
  restTitle: { ...typography.h1, color: colors.text, marginVertical: spacing.sm },
  restNext: { ...typography.body, color: colors.textSecondary, marginTop: spacing.lg },
  skipRestBtn: { marginTop: spacing.lg, padding: spacing.sm },
  skipRestText: { color: colors.primary, ...typography.h3, fontWeight: '700' },
  // complete
  completeContainer: { flex: 1 },
  completeContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  completeRing: { alignItems: 'center' },
  completeEmoji: { fontSize: 44 },
  completeTitle: { ...typography.title, fontSize: 36, color: colors.text },
  completePlan: { ...typography.h2, color: colors.text, marginTop: spacing.lg },
  completeSub: { ...typography.body, color: colors.textSecondary, marginTop: 4 },
  completeStats: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  completeStatCard: {
    width: 72,
    backgroundColor: colors.bgCard,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  completeStatIcon: { fontSize: 20 },
  completeStatValue: { ...typography.h2, fontSize: 20, color: colors.text, marginTop: 4 },
  completeStatUnit: { ...typography.small, color: colors.textMuted, marginTop: 2 },
  syncedNote: {
    marginTop: spacing.lg,
    backgroundColor: `${colors.secondary}18`,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
  },
  syncedText: { ...typography.caption, color: colors.secondary, fontWeight: '700' },
  finishBtn: {
    marginTop: spacing.xl,
    borderRadius: radius.lg,
    paddingVertical: spacing.md + 4,
    paddingHorizontal: spacing.xl,
    overflow: 'hidden',
    minWidth: 260,
  },
  finishText: { color: colors.white, ...typography.h3, textAlign: 'center' },
});
