import type { ListedAsset } from '@/features/markets/AssetOverview';
import { readAlertPrice, shiftedPrice } from '@/application/priceAlertView';
import { formatPrice } from '@/domain/money';
import { useSheetBreak } from '@/features/ads/useSheetBreak';
import { useGame } from '@/features/game/GameContext';
import { gameErrorMessage } from '@/features/game/gameErrorMessage';
import { useConfirmation } from '@/ui/state/useConfirmation';
import { useSegment } from '@/ui/state/useSegment';

export function usePriceAlertSheet({ asset, price }: ListedAsset) {
  const game = useGame();
  const { confirmation, open, close, submit } = useConfirmation<string>(useSheetBreak());
  const { selected: text, select: enter } = useSegment<string>('');
  const entered = readAlertPrice(text, price);
  const confirm = () =>
    submit(async ({ attemptId }) => {
      if (entered.status !== 'ready') return undefined;
      const outcome = await game.dispatch({
        id: attemptId,
        command: {
          type: 'SetPriceAlert',
          assetId: asset.id,
          direction: entered.direction,
          price: entered.price,
        },
      });
      return outcome.ok ? undefined : gameErrorMessage(outcome.error);
    });
  return {
    confirmation,
    close,
    confirm,
    entered,
    text,
    enter,
    preset: (percent: number) =>
      enter(formatPrice(shiftedPrice(price, percent)).replace(/[$,]/g, '')),
    start: () => {
      enter('');
      open(game.createCommandId(), asset.id);
    },
  };
}

export type PriceAlertSheetControls = ReturnType<typeof usePriceAlertSheet>;
