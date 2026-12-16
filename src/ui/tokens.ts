import type { TextStyle } from 'react-native';

export const colors = {
  background: '#0B1228',
  surface: '#162342',
  surfaceMuted: '#233557',
  border: '#35496F',
  text: '#F6F9FF',
  textMuted: '#B4C4E7',
  textOnAccent: '#0B1228',
  accent: '#89C7FF',
  accentSoft: '#1C3759',
  gain: '#55E5B5',
  loss: '#FF929C',
  locked: '#91A4CB',
  highlight: '#FFCE60',
  gold: '#FFBF37',
  scrim: 'rgba(3, 7, 25, 0.76)',
  buttonHighlight: '#FFFFFF',
  buttonTopEdge: 'rgba(255, 255, 255, 0.28)',
  buttonLowerEdge: 'rgba(0, 0, 0, 0.32)',
  buttonShadow: '#000000',
  glass: 'rgba(15, 26, 55, 0.91)',
  goldShadow: '#B36318',
  gainSoft: '#143E40',
  lossSoft: '#47283F',
  transparent: 'transparent',
} as const;

export const sectionColors = {
  earn: '#FFCE60',
  businesses: '#55E5CD',
  markets: '#BDA5FF',
  properties: '#FFA780',
  profile: '#89C7FF',
} as const;

export type SectionTone = keyof typeof sectionColors;

export const trendColors = {
  gain: colors.gain,
  loss: colors.loss,
  flat: colors.textMuted,
} as const;

export type Trend = keyof typeof trendColors;

export const walletArt = {
  starter: '#488BFF',
  leather: '#C9683C',
  silver: '#A5B7D8',
  gold: '#D89C24',
  obsidian: '#33365E',
  golden: colors.gold,
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 10, md: 14, lg: 20, pill: 999 } as const;

export const minimumTouchTarget = 44;

export const highlightWidth = 2;

export const size = {
  hudAvatar: 44,
  hudRing: 3,
  tabHeight: 62,
  railButton: 48,
  railWidth: 58,
  tabCentre: 56,
  tabWallet: 36,
  tabCentreLift: -32,
  tabMarkerHeight: 30,
  badge: 20,
  pip: 6,
  pipWidth: 12,
  tabIcon: 24,
  tabCentreIcon: 26,
  tileArt: 52,
  rowBadge: 38,
  iconSmall: 16,
  iconMedium: 20,
  sheetHandleWidth: 40,
  sheetHandleHeight: 4,
  progressBar: 6,
  loadingBar: 8,
  splashIcon: 200,
  splashContentWidth: 240,
  buttonDepth: 3,
  walletStage: 268,
  walletRatio: 256 / 230,
} as const;

export const splashContentTop = size.splashIcon / 2 + spacing.xxl;

export const motion = {
  tapPopMs: 520,
  tapPulse: { inputRange: [0, 0.3, 1], outputRange: [0.92, 1.05, 1] },
  tapRise: { inputRange: [0, 1], outputRange: [0, -70] },
  tapFade: { inputRange: [0, 0.15, 1], outputRange: [0, 1, 0] },
};

export const feedback = {
  pressedScale: 0.97,
  buttonPressedScale: 0.985,
  buttonPressedOffset: 3,
  buttonHighlightOpacity: 0.15,
  pressedOpacity: 0.7,
  hapticMinIntervalMs: 100,
} as const;

const numeric: TextStyle = { fontVariant: ['tabular-nums'] };

export const type = {
  balance: { fontSize: 46, lineHeight: 56, fontWeight: '900', letterSpacing: -1, ...numeric },
  display: { fontSize: 32, lineHeight: 40, fontWeight: '900', letterSpacing: -0.6, ...numeric },
  title: { fontSize: 21, lineHeight: 27, fontWeight: '900', letterSpacing: -0.3 },
  heading: { fontSize: 16, lineHeight: 21, fontWeight: '800' },
  body: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  number: { fontSize: 15, lineHeight: 21, fontWeight: '800', ...numeric },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '800' },
  micro: { fontSize: 11, lineHeight: 15, fontWeight: '700', ...numeric },
} satisfies Record<string, TextStyle>;

export const artworkThumbnailSize = 72;

export const city = {
  night: '#203977',
  haze: '#6558BB',
  dusk: '#FA938B',
  distant: '#625BA9',
  tower: '#373D81',
  shadow: '#202D5B',
  light: '#FFE6A3',
  ice: '#98DFFF',
  neon: '#8A85F8',
} as const;

export const walletInk = {
  edge: '#0B1740',
  rim: '#D3F1FF',
  brass: '#AD5416',
  shine: '#FFF8BF',
  paper: '#93F7BB',
  bill: '#36C499',
  print: '#137A69',
} as const;
