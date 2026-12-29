import { ComebackGift } from '@/features/comeback/ComebackGift';
import { useComeback } from '@/features/comeback/useComeback';
import { BottomSheet } from '@/ui/BottomSheet';

import { ReturnSummary } from './ReturnSummary';
import { useReturnSummary } from './useReturnSummary';

export function ReturnSummarySheet() {
  const { summary, dismiss } = useReturnSummary();
  const { comeback, claim } = useComeback();
  if (summary !== undefined)
    return (
      <BottomSheet visible onRequestClose={dismiss}>
        <ReturnSummary summary={summary} dismiss={dismiss} />
      </BottomSheet>
    );
  if (comeback === undefined) return null;
  return (
    <BottomSheet visible onRequestClose={claim}>
      <ComebackGift comeback={comeback} onClaim={claim} />
    </BottomSheet>
  );
}
