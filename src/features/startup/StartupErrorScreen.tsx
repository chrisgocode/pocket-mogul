import type { ErrorBoundaryProps } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/ui/Button';
import { useHideSplashScreen } from '@/ui/effects/useHideSplashScreen';
import { AppText } from '@/ui/Typography';
import { colors, spacing } from '@/ui/tokens';

export function StartupErrorScreen({ retry }: ErrorBoundaryProps) {
  useHideSplashScreen();
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <AppText variant="title" accessibilityRole="header">
          Pocket Fortune hit a problem
        </AppText>
        <AppText muted>
          The game couldn't keep running. Progress that was already saved is safe. If this keeps
          happening, check that your device has free storage, then try again.
        </AppText>
        <Button label="Try again" onPress={() => void retry()} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
});
