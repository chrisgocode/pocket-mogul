import { selectSeatChange } from '@/application/boardSeatView';
import { getContent } from '@/content';
import type { TradeQuote } from '@/domain/tradeQuotes';
import { useGameSnapshot } from '@/features/game/GameContext';
import { DetailLine } from '@/ui/DetailLine';

import { seatChangeText } from './boardFormat';

export function SeatChangeLine({ assetId, quote }: { assetId: string; quote: TradeQuote }) {
  const change = selectSeatChange(useGameSnapshot(), { assetId, quote, content: getContent() });
  if (change === undefined) return null;
  return (
    <DetailLine
      label="Board seat"
      value={seatChangeText(change)}
      trend={quote.side === 'buy' ? 'gain' : 'loss'}
    />
  );
}
