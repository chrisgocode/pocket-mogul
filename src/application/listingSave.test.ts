import { readFileSync } from 'node:fs';

import { ownedBusiness } from '@/domain/testRules';
import { units } from '@/domain/money';

import { currentState } from './testGame';
import { encodeSave } from './saveFormat';

const baseline = readFileSync(new URL('fixtures/save-baseline.json', import.meta.url), 'utf8');

describe('additive listing save fields', () => {
  it('loads the baseline as private without invented progress', () => {
    const state = currentState(baseline);
    expect(state.businesses[0]?.listing).toEqual({ status: 'private' });
    expect(state.shareholderPayouts).toEqual([]);
    expect(currentState(encodeSave(state))).toEqual(state);
  });
});

describe('listed payout remainders', () => {
  it('keeps the remainder across a save and loads an older listed save with none', () => {
    const state = currentState(baseline);
    const listed = {
      ...state,
      businesses: [
        ownedBusiness('coffee_kiosk', {
          stage: 4,
          listing: {
            status: 'listed',
            ticker: 'BEAN',
            sharesHeld: units('700000'),
            payoutShareRemainder: 123_456,
          },
        }),
      ],
    } as const;
    expect(currentState(encodeSave(listed)).businesses[0]?.listing).toMatchObject({
      payoutShareRemainder: 123_456,
    });
    const older = JSON.parse(encodeSave(listed)) as Record<string, unknown>;
    delete older['listedPayoutRemainders'];
    expect(currentState(JSON.stringify(older)).businesses[0]?.listing).toEqual({
      status: 'listed',
      ticker: 'BEAN',
      sharesHeld: units('700000'),
      payoutShareRemainder: 0,
    });
  });
});
