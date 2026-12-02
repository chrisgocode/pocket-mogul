import { useSyncExternalStore } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { StartupStep } from '@/application/game';
import { readStartupStep, subscribeToStartupStep } from '@/bootstrap/startupProgress';
import { LoadingBar } from '@/ui/LoadingBar';
import { useHideSplashScreen } from '@/ui/effects/useHideSplashScreen';
import { AppText } from '@/ui/Typography';
import { colors, size, spacing, splashContentTop } from '@/ui/tokens';

import splashIcon from './splash-icon.png';

const SLOW_OPENING_MS = 400;

const STEPS: Record<StartupStep, { caption: string; from: number; to: number }> = {
  database: { caption: 'Opening the vault', from: 0.05, to: 0.25 },
  save: { caption: 'Loading your save', from: 0.25, to: 0.45 },
  purchases: { caption: 'Checking your purchases', from: 0.45, to: 0.7 },
  earnings: { caption: 'Counting what you earned while away', from: 0.7, to: 0.95 },
};

export function OpeningSaveScreen() {
  useHideSplashScreen(SLOW_OPENING_MS);
  const step = STEPS[useSyncExternalStore(subscribeToStartupStep, readStartupStep)];
  return (
    <View style={styles.screen}>
      <Image source={splashIcon} style={styles.icon} />
      <View style={styles.below}>
        <AppText variant="title" accessibilityRole="header">
          Pocket Fortune
        </AppText>
        <LoadingBar from={step.from} to={step.to} label="Opening your save" />
        <AppText variant="caption" muted>
          {step.caption}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  icon: { width: size.splashIcon, height: size.splashIcon },
  below: {
    position: 'absolute',
    top: '50%',
    marginTop: splashContentTop,
    width: size.splashContentWidth,
    alignItems: 'center',
    gap: spacing.md,
  },
});
