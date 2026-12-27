import { hasPriceAlerts, selectPriceAlerts } from '@/application/priceAlertView';
import { getContent } from '@/content';
import { useGameSnapshot } from '@/features/game/GameContext';
import type { ListedAsset } from '@/features/markets/AssetOverview';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';

import { PriceAlertSheet } from './PriceAlertSheet';
import { usePriceAlertSheet } from './usePriceAlertSheet';
import { WaitingAlertRow } from './WaitingAlertRow';

export function AssetPriceAlerts({ detail }: { detail: ListedAsset }) {
  const snapshot = useGameSnapshot();
  const content = getContent();
  const sheet = usePriceAlertSheet(detail);
  if (!hasPriceAlerts(content, detail.asset.id)) return null;
  const waiting = selectPriceAlerts(snapshot, content).waiting.filter(
    ({ asset }) => asset.id === detail.asset.id,
  );
  return (
    <>
      {waiting.length === 0 ? null : (
        <Card>
          {waiting.map((line) => (
            <WaitingAlertRow key={line.alert.direction} line={line} />
          ))}
        </Card>
      )}
      <Button size="compact" label="Set a price alert" variant="secondary" onPress={sheet.start} />
      <PriceAlertSheet detail={detail} sheet={sheet} />
    </>
  );
}
