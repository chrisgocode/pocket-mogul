import { Stack } from 'expo-router';

import { selectDividendIncome } from '@/application/dividendIncomeView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import { backLinkOptions } from '@/ui/backLinkOptions';
import { EmptyState } from '@/ui/EmptyState';
import { Screen } from '@/ui/Screen';

import { DividendHero } from './DividendHero';
import { DividendPayers } from './DividendPayers';
import { DividendPicks } from './DividendPicks';

const BACK_OPTIONS = backLinkOptions({ href: '/markets', label: 'Markets' });

export function DividendsScreen() {
  const income = selectDividendIncome(useGameSnapshot(), getContent());
  return (
    <Screen tone="markets">
      <Stack.Screen options={{ ...BACK_OPTIONS, title: 'Dividends' }} />
      <DividendHero income={income} />
      {income.payers.length === 0 ? (
        <EmptyState
          title="No dividends yet"
          message="Some stocks pay cash every market hour for as long as you hold them."
        />
      ) : (
        <DividendPayers payers={income.payers} />
      )}
      <DividendPicks picks={income.picks} />
    </Screen>
  );
}
