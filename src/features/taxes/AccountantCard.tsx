import type { AccountantView, AccountantWork } from '@/application/accountantView';
import type { GameCommand } from '@/domain/commands';
import { formatMoneyExact } from '@/domain/money';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { DetailLine } from '@/ui/DetailLine';
import { Disclosure } from '@/ui/Disclosure';
import { AppText } from '@/ui/Typography';

function workText(work: AccountantWork): string {
  if (work.status === 'idle') return 'Nothing to file. They will report the next return in full.';
  if (work.status === 'filing_soon')
    return `Files return ${work.returnId} at the next Business day.`;
  return `Waiting for ${formatMoneyExact(work.missingCents)} more cash to file return ${work.returnId}. You can also file it yourself.`;
}

export function AccountantCard({
  view,
  review,
}: {
  view: AccountantView | undefined;
  review: (command: GameCommand) => void;
}) {
  if (view === undefined) return null;
  const hired = view.status === 'hired';
  return (
    <Card>
      <AppText variant="heading">{hired ? `${view.name}, accountant` : 'Accountant'}</AppText>
      <AppText muted>
        {hired
          ? workText(view.work)
          : `${view.name} can pay and file every return for you, also while you are away.`}
      </AppText>
      <DetailLine label="Fee" value={view.feeText} />
      {view.filings.length === 0 ? null : (
        <Disclosure title="Returns they filed">
          {view.filings.map(({ returnId, taxCents, feeCents }) => (
            <DetailLine
              key={returnId}
              label={`Return ${returnId}`}
              value={`${formatMoneyExact(taxCents)} + ${formatMoneyExact(feeCents)} fee`}
            />
          ))}
        </Disclosure>
      )}
      <Button
        label={hired ? 'Dismiss accountant' : 'Hire accountant'}
        variant="secondary"
        onPress={() => review({ type: hired ? 'DismissAccountant' : 'HireAccountant' })}
      />
    </Card>
  );
}
