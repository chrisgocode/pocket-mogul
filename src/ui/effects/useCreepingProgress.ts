import { useEffect } from 'react';
import { Animated, Easing, useAnimatedValue } from 'react-native';

const CATCH_UP_MS = 350;
const CREEP_MS = 6000;

export type ProgressSpan = { from: number; to: number; still: boolean };

export function useCreepingProgress({ from, to, still }: ProgressSpan): Animated.Value {
  const progress = useAnimatedValue(from, { useNativeDriver: true });
  useEffect(() => {
    if (still) {
      progress.setValue(to);
      return undefined;
    }
    const animation = Animated.sequence([
      Animated.timing(progress, {
        toValue: from,
        duration: CATCH_UP_MS,
        easing: Easing.out((elapsed) => Easing.cubic(elapsed)),
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: to,
        duration: CREEP_MS,
        easing: Easing.out((elapsed) => Easing.quad(elapsed)),
        useNativeDriver: true,
      }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [progress, from, to, still]);
  return progress;
}
