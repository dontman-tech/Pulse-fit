import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  useAnimatedStyle,
  interpolate,
} from 'react-native-reanimated';
import { Svg, Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { colors } from '@/theme';

// ============================================================================
// ProgressRing — animated circular progress with gradient + glow
// ============================================================================

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface ProgressRingProps {
  /** 0..1 progress fraction */
  progress: number;
  size?: number;
  stroke?: number;
  color?: string;
  color2?: string;
  trackColor?: string;
  children?: React.ReactNode;
  /** delay before animating (ms) */
  delay?: number;
}

export function ProgressRing({
  progress,
  size = 200,
  stroke = 16,
  color = colors.primary,
  color2 = colors.accent,
  trackColor = colors.border,
  children,
  delay = 0,
}: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(progress, 0), 1);
  const gradientId = `grad-${color.slice(1)}-${color2.slice(1)}`;

  const animatedProgress = useSharedValue(0);

  React.useEffect(() => {
    animatedProgress.value = withDelay(
      delay,
      withTiming(clamped, {
        duration: 1400,
        easing: Easing.bezier(0.16, 1, 0.3, 1),
      }),
    );
  }, [clamped, delay]);

  const animatedProps = useAnimatedProps(() => {
    const offset = circumference * (1 - animatedProgress.value);
    return { strokeDashoffset: offset };
  });

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg width={size} height={size} style={styles.svg}>
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={color} />
            <Stop offset="1" stopColor={color2} />
          </LinearGradient>
        </Defs>
        {/* track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor}
          strokeWidth={stroke}
          fill="none"
        />
        {/* progress */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={`url(#${gradientId})`}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
        />
      </Svg>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

// ============================================================================
// ActivityRings — Apple-style concentric move/exercise/stand rings
// ============================================================================

interface RingData {
  progress: number; // 0..1+
  color: string;
}

interface ActivityRingsProps {
  move: number;
  exercise: number;
  stand: number;
  size?: number;
}

export function ActivityRings({
  move,
  exercise,
  stand,
  size = 160,
}: ActivityRingsProps) {
  const stroke = size * 0.1;
  const gap = stroke * 0.6;
  const data: RingData[] = [
    { progress: move, color: colors.ringMove },
    { progress: exercise, color: colors.ringExercise },
    { progress: stand, color: colors.ringStand },
  ];

  return (
    <View style={[styles.wrapper, { width: size, height: size }]}>
      <Svg width={size} height={size}>
        {data.map((ring, i) => {
          const r = size / 2 - stroke / 2 - i * (stroke + gap);
          const circumference = 2 * Math.PI * r;
          const dash = circumference * Math.min(ring.progress, 1);
          return (
            <Ring
              key={i}
              r={r}
              stroke={stroke}
              circumference={circumference}
              dash={dash}
              color={ring.color}
              delay={i * 200}
            />
          );
        })}
      </Svg>
    </View>
  );
}

function Ring({
  r,
  stroke,
  circumference,
  dash,
  color,
  delay,
}: {
  r: number;
  stroke: number;
  circumference: number;
  dash: number;
  color: string;
  delay: number;
}) {
  const size = (r + stroke / 2) * 2;
  const progress = useSharedValue(0);

  React.useEffect(() => {
    progress.value = withDelay(
      delay,
      withTiming(1, { duration: 1500, easing: Easing.out(Easing.cubic) }),
    );
  }, [delay]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDasharray: `${dash * progress.value} ${circumference}`,
  }));

  return (
    <>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        opacity={0.18}
        strokeWidth={stroke}
        fill="none"
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        rotation={-90}
        origin={`${size / 2}, ${size / 2}`}
        animatedProps={animatedProps}
      />
    </>
  );
}

// ============================================================================
// AnimatedCounter — counts up from 0 to `value`
// ============================================================================

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (n: number) => string;
  style?: any;
}

export function AnimatedCounter({
  value,
  duration = 1200,
  formatter = (n) => Math.round(n).toString(),
  style,
}: AnimatedCounterProps) {
  const display = useSharedValue(0);
  const animatedStyle = useAnimatedStyle(() => ({
    // we render text via a workaround: store as opacity target
    opacity: 1,
  }));

  // Reanimated can't directly drive Text children; we use a state-driven approach.
  const [text, setText] = React.useState(formatter(0));

  React.useEffect(() => {
    display.value = 0;
    const start = Date.now();
    const tick = () => {
      const t = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setText(formatter(value * eased));
      if (t < 1) requestAnimationFrame(tick);
    };
    const handle = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(handle);
  }, [value]);

  return <Animated.Text style={[style, animatedStyle]}>{text}</Animated.Text>;
}

// ============================================================================
// BarChart — animated weekly bar chart
// ============================================================================

interface BarChartProps {
  data: { label: string; value: number }[];
  maxValue: number;
  color?: string;
  height?: number;
}

export function BarChart({
  data,
  maxValue,
  color = colors.primary,
  height = 140,
}: BarChartProps) {
  return (
    <View style={[styles.chartRow, { height }]}>
      {data.map((d, i) => (
        <Bar
          key={i}
          value={d.value}
          max={maxValue}
          color={color}
          label={d.label}
          delay={i * 80}
        />
      ))}
    </View>
  );
}

function Bar({
  value,
  max,
  color,
  label,
  delay,
}: {
  value: number;
  max: number;
  color: string;
  label: string;
  delay: number;
}) {
  const fraction = max > 0 ? Math.min(value / max, 1) : 0;
  const height = useSharedValue(0);

  React.useEffect(() => {
    height.value = withDelay(
      delay,
      withTiming(fraction, { duration: 900, easing: Easing.out(Easing.cubic) }),
    );
  }, [fraction, delay]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: interpolate(height.value, [0, 1], [0.001, 1]) }],
    opacity: interpolate(height.value, [0, 0.1, 1], [0.3, 1, 1]),
  }));

  const isMax = fraction >= 0.999;

  return (
    <View style={styles.barCol}>
      <View style={styles.barTrack}>
        <Animated.View
          style={[
            styles.barFill,
            { backgroundColor: color },
            isMax && { shadowColor: color, shadowOpacity: 0.6, shadowRadius: 8, elevation: 4 },
            animatedStyle,
          ]}
        />
      </View>
      <Animated.Text style={[styles.barLabel, { color: colors.textSecondary }]}>
        {label}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  svg: {
    transform: [{ rotate: '-90deg' }],
  },
  content: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    width: '100%',
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
  },
  barTrack: {
    width: 14,
    height: '82%',
    backgroundColor: colors.bgElevated,
    borderRadius: 7,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    height: '100%',
    borderRadius: 7,
    transformOrigin: 'bottom',
  },
  barLabel: {
    fontSize: 11,
    marginTop: 6,
    fontWeight: '600',
  },
});

// Re-export a pulsing dot used in "live" badges
export function PulseDot({ color = colors.secondary }: { color?: string }) {
  const scale = useSharedValue(1);

  React.useEffect(() => {
    scale.value = withRepeat(
      withSequence(
        withTiming(1.6, { duration: 700 }),
        withTiming(1, { duration: 700 }),
      ),
      -1,
      true,
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: interpolate(scale.value, [1, 1.6], [1, 0]),
  }));

  return (
    <View style={{ width: 10, height: 10 }}>
      <View
        style={{
          position: 'absolute',
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: color,
        }}
      />
      <Animated.View
        style={[
          {
            position: 'absolute',
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: color,
          },
          style,
        ]}
      />
    </View>
  );
}
