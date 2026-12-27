import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/ui/Typography';
import { colors, radius, spacing } from '@/ui/tokens';

import { usePriceAlertNews } from './usePriceAlertNews';

export function PriceAlertNews() {
  const router = useRouter();
  const { message, dismiss } = usePriceAlertNews();
  if (message === undefined) return null;
  const open = () => {
    dismiss();
    router.push('/markets/alerts');
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${message}. Open price alerts`}
      accessibilityLiveRegion="polite"
      onPress={open}
      style={styles.banner}
    >
      <AppText variant="heading" style={styles.text} numberOfLines={2}>
        {message}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: { padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.text },
  text: { color: colors.textOnAccent },
});
