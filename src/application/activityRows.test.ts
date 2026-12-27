import { getContent } from '@/content';
import type { ActivityEntry } from '@/domain/activity';
import { dollars, moneyCents } from '@/domain/money';

import { activityRows } from './activityRows';

const content = getContent();
const ABSENCE_MS = 600_000;

const vandalism = (sequence: number, loss: string): ActivityEntry => ({
  kind: 'incident',
  sequence,
  simulationMs: ABSENCE_MS,
  assetId: 'vending',
  incidentId: 'vending_vandalism',
  treasuryChangeCents: moneyCents(0n - dollars(loss)),
  insured: false,
});

const dividend = (sequence: number): ActivityEntry => ({
  kind: 'dividend',
  sequence,
  simulationMs: ABSENCE_MS,
  cashChangeCents: dollars('5'),
});

describe('Activity rows', () => {
  it('folds incidents from the same moment into one row with the total loss', () => {
    const rows = activityRows(
      [vandalism(4, '280'), vandalism(3, '300'), vandalism(2, '20.50'), dividend(1)],
      content,
    );
    expect(rows.map((row) => [row.key, row.title, row.detail])).toEqual([
      ['4', 'Vending Machine: Vandalism ×3', 'Day 1, 00:10 · Cost $600.50 from its treasury'],
      ['1', 'Dividends paid', 'Day 1, 00:10'],
    ]);
  });

  it('folds across other entries from the same moment, but not across moments', () => {
    const earlier = { ...vandalism(1, '280'), simulationMs: ABSENCE_MS - 1 };
    const rows = activityRows(
      [vandalism(4, '280'), dividend(3), vandalism(2, '280'), earlier],
      content,
    );
    expect(rows.map((row) => row.title)).toEqual([
      'Vending Machine: Vandalism ×2',
      'Dividends paid',
      'Vending Machine: Vandalism',
    ]);
  });

  it('says a cash decision with its cash change alone (BUS24)', () => {
    const boughtOut: ActivityEntry = {
      kind: 'decision',
      decision: 'investor_out',
      sequence: 1,
      simulationMs: ABSENCE_MS,
      assetId: 'vending',
      treasuryChangeCents: moneyCents(0),
      cashChangeCents: dollars('-264'),
    };
    expect(activityRows([boughtOut], content)).toEqual([
      {
        key: '1',
        title: 'Bought out the investor in Vending Machine',
        detail: 'Day 1, 00:10',
        cashChangeCents: dollars('-264'),
      },
    ]);
  });
});
