import { Animated, StyleSheet, View } from 'react-native';

import { useCreepingProgress } from './effects/useCreepingProgress';
import { useReducedMotion } from './motion';
import { colors, radius, size } from './tokens';

export function LoadingBar({ from, to, label }: { from: number; to: number; label: string }) {
  const still = useReducedMotion();
  const progress = useCreepingProgress({ from, to, still });
  return (
    <View
      style={styles.track}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityState={{ busy: true }}
    >
      <Animated.View style={[styles.fill, { transform: [{ scaleX: progress }] }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: size.loadingBar,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: {
    width: '100%',
    height: size.loadingBar,
    borderRadius: radius.pill,
    backgroundColor: colors.gold,
    transformOrigin: 'left',
  },
});
