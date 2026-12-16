import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { formatMoneyExact, type MoneyCents } from '@/domain/money';
import { TapFloater } from '@/ui/TapFloater';
import { AppText } from '@/ui/Typography';
import { colors, motion, radius, size, spacing } from '@/ui/tokens';
import { useTapPop } from '@/ui/useTapPop';

import { WalletDrawing } from './WalletDrawing';
import type { WalletArtwork } from './walletArtwork';

type TapCardProps = {
  perTapCents: MoneyCents;
  boosted: boolean;
  artwork: WalletArtwork;
  highlight: 'tutorial' | 'none';
  onTap: () => void;
};
export function TapCard({ perTapCents, boosted, artwork, highlight, onTap }: TapCardProps) {
  const payout = formatMoneyExact(perTapCents);
  const { progress, pop } = useTapPop();
  const tap = () => {
    pop();
    onTap();
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Tap card, ${artwork.name}, earns ${payout} per tap${boosted ? ', boosted' : ''}`}
      onPress={tap}
      style={styles.card}
    >
      <Animated.View
        style={[styles.art, { transform: [{ scale: progress.interpolate(motion.tapPulse) }] }]}
      >
        <WalletDrawing artwork={artwork} />
      </Animated.View>
      <TapFloater progress={progress} text={`+${payout}`} />
      <View style={[styles.payout, highlight === 'tutorial' && styles.highlighted]}>
        <AppText variant="title" style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
          +{payout}
        </AppText>
        <AppText variant="label">{boosted ? 'per tap · boosted' : 'per tap'}</AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  art: { width: '100%', aspectRatio: size.walletRatio, maxWidth: size.walletStage },
  payout: {
    alignItems: 'center',
    backgroundColor: colors.glass,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  highlighted: { borderColor: colors.highlight },
  value: { color: colors.highlight },
});
