import type { ReturnSummaryView } from '@/application/returnSummaryView';
import { formatMoneyExact } from '@/domain/money';
import { DetailLine } from '@/ui/DetailLine';
import { Disclosure } from '@/ui/Disclosure';
import { AppText } from '@/ui/Typography';

import { ReturnTaxLines } from './ReturnTaxLines';

export function ReturnDetails({ summary }: { summary: ReturnSummaryView }) {
  const others = summary.stories.slice(1);
  const title =
    others.length === 0 ? 'Where it came from' : `Details · ${others.length} more to read`;
  return (
    <Disclosure title={title}>
      <DetailLine label="Time away" value={summary.awayLabel} />
      <DetailLine label="Credited" value={summary.creditedLabel} />
      {summary.earnings.map((line) => (
        <DetailLine key={line.label} label={line.label} value={formatMoneyExact(line.cents)} />
      ))}
      <ReturnTaxLines taxes={summary.taxes} />
      {others.map((story) => (
        <AppText key={story.key} muted>
          {`${story.title}. ${story.detail}.`}
        </AppText>
      ))}
    </Disclosure>
  );
}
