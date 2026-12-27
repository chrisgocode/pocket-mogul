import type { OpenSpecialization } from '@/application/specializationView';
import type { Business } from '@/content';
import { useMoneyFormat } from '@/features/game/useMoneyFormat';
import { Card } from '@/ui/Card';

import type { BusinessAction } from './businessAction';
import { PathRow } from './PathRow';
import { pathText } from './specializationFormat';

export function PathOptions({
  business,
  view: { current, costCents, affordable, options },
  onReview,
}: {
  business: Business;
  view: OpenSpecialization;
  onReview: (action: BusinessAction) => void;
}) {
  const format = useMoneyFormat();
  const review = (option: OpenSpecialization['options'][number]) =>
    onReview({
      kind: 'signature',
      business,
      command: {
        type: 'ChooseSpecialization',
        businessId: business.id,
        path: option.path,
        costCents,
      },
      text: pathText(option, costCents),
    });
  return (
    <Card>
      {options.map((option) => (
        <PathRow
          key={option.path}
          option={option}
          current={option.path === current}
          action={{
            label: current === 'none' ? 'Choose' : format.short(costCents),
            disabled: !affordable,
            onPress: () => review(option),
          }}
        />
      ))}
    </Card>
  );
}
