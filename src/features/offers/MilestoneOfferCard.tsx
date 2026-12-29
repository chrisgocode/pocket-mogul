import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { listedOffer, type reachedOffers } from '@/application/milestoneOffers';
import type { OfferId } from '@/domain/offers';
import { useGame } from '@/features/game/GameContext';
import { useStorefront } from '@/features/store/useStorefront';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { AppText } from '@/ui/Typography';
import { spacing } from '@/ui/tokens';

export function MilestoneOfferCard({ offers }: { offers: ReturnType<typeof reachedOffers> }) {
  const router = useRouter();
  const game = useGame();
  const { front } = useStorefront();
  const offer = listedOffer(offers, front);
  if (offer === undefined) return null;
  const answer = (id: OfferId) =>
    void game.dispatch({ id: game.createCommandId(), command: { type: 'AnswerOffer', offer: id } });
  return (
    <Card>
      <AppText variant="heading">{offer.title}</AppText>
      <AppText variant="caption" muted>
        {offer.body}
      </AppText>
      <View style={styles.actions}>
        <Button
          size="compact"
          variant="secondary"
          label="No thanks"
          onPress={() => answer(offer.id)}
        />
        <Button
          size="compact"
          label={`See it · ${offer.price}`}
          accessibilityLabel={`See it in the Store for ${offer.price}`}
          onPress={() => {
            answer(offer.id);
            router.push('/store');
          }}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
});
