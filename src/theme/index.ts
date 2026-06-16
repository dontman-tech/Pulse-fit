// ============================================================================
// Pulse Fit — Theme
// ============================================================================

export const colors = {
  // Backgrounds
  bg: '#0B0F19',
  bgElevated: '#141A2A',
  bgCard: '#1A2138',
  bgCardHover: '#222B45',

  // Brand
  primary: '#6C5CE7', // electric indigo
  primaryDim: '#4A3FB8',
  secondary: '#00D9A6', // mint / energy green
  accent: '#FF6B9D', // coral pink
  warning: '#FFB547',
  danger: '#FF5470',

  // Activity ring colors (Apple-like trio)
  ringMove: '#FF375F',
  ringExercise: '#A6FF00',
  ringStand: '#00D4FF',

  // Text
  text: '#F2F4FF',
  textSecondary: '#9AA5CE',
  textMuted: '#5E6B92',

  // Borders / overlays
  border: '#232C44',
  overlay: 'rgba(0,0,0,0.5)',
  white: '#FFFFFF',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  full: 999,
} as const;

export const typography = {
  title: { fontSize: 32, fontWeight: '800' as const, letterSpacing: -0.5 },
  h1: { fontSize: 26, fontWeight: '700' as const, letterSpacing: -0.3 },
  h2: { fontSize: 20, fontWeight: '700' as const },
  h3: { fontSize: 17, fontWeight: '600' as const },
  body: { fontSize: 15, fontWeight: '400' as const },
  caption: { fontSize: 12, fontWeight: '500' as const },
  small: { fontSize: 11, fontWeight: '500' as const },
  stat: { fontSize: 28, fontWeight: '800' as const, letterSpacing: -0.5 },
} as const;

export { colors as default };
