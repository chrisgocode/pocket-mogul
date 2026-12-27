import { selectAccountant } from '@/application/accountantView';
import { selectTaxes, orderedTaxReturns } from '@/application/taxesView';
import { getContent } from '@/content';
import type { GameCommand } from '@/domain/commands';
import { useGameSnapshot } from '@/features/game/GameContext';
import { ActionSheet } from '@/features/game/ActionSheet';
import { useGameAction } from '@/features/game/useGameAction';
import { Screen } from '@/ui/Screen';
import { Disclosure } from '@/ui/Disclosure';
import { AppText } from '@/ui/Typography';

import { AccountantCard } from './AccountantCard';
import { TaxCurrentSection } from './TaxCurrentSection';
import { TaxDebtCard } from './TaxDebtCard';
import { TaxExemptionOffer } from './TaxExemptionOffer';
import { TaxReturnCard } from './TaxReturnCard';
import { accountantActionText } from './accountantActionText';
import { taxActionText } from './taxActionText';

const commandIdentity = (command: GameCommand) => command;

export function TaxesScreen() {
  const snapshot = useGameSnapshot();
  const content = getContent();
  const view = selectTaxes(snapshot, content);
  const accountant = selectAccountant(snapshot, content);
  const action = useGameAction(commandIdentity);
  return (
    <Screen>
      {view.debtCents > 0n ? <TaxDebtCard view={view} review={action.review} /> : null}
      {orderedTaxReturns(view.returns).map((statement) => (
        <TaxReturnCard
          key={statement.id}
          statement={statement}
          view={view}
          review={action.review}
        />
      ))}
      <TaxCurrentSection view={view} />
      <AccountantCard view={accountant} review={action.review} />
      {view.debtCents === 0n ? <TaxDebtCard view={view} review={action.review} /> : null}
      {view.status === 'exempt' ? null : <TaxExemptionOffer />}
      <Disclosure title="Tax rules">
        <AppText muted>
          Taps and Tap Boost are exempt. Returns close every six credited hours. The first $10,000
          of wealth is protected when blending the profit-tax rate. Ordinary tax is paid at filing.
          Debt collects 25% of eligible credits. No interest, repeated fines or forced sales.
        </AppText>
      </Disclosure>
      <ActionSheet
        confirmation={action.confirmation}
        describe={(command) =>
          accountantActionText(command, accountant) ?? taxActionText(command, view)
        }
        onConfirm={() => void action.confirm()}
        onCancel={action.close}
      />
    </Screen>
  );
}
