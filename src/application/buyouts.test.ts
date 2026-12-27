import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars, moneyCents } from '@/domain/money';
import { netWorthBreakdown } from '@/domain/progression';

import { selectCashFlow } from './cashFlowView';
import { progressRules } from './economy';
import { selectRichList } from './richListView';
import { startTestGameFrom } from './testGame';

const content = getContent();
const HOUR_MS = 3_600_000;

const PLAYER: GameState = {
  ...freshGameState({ saveId: 'buyouts', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
  cashCents: dollars('6,000'),
  peakNetWorthCents: dollars('6,000'),
};

async function buyFirst() {
  const session = await startTestGameFrom(PLAYER);
  await session.game.checkpoint();
  await session.game.dispatch({
    id: session.game.createCommandId(),
    command: { type: 'BuyMogulCompany', mogulId: 'mogul_peterfee', priceCents: dollars('400') },
  });
  return session;
}

describe('mogul companies in the running game (UX03e)', () => {
  it('leaves net worth unchanged and marks the mogul as bought', async () => {
    const { game } = await buyFirst();
    const { state } = game.getSnapshot();
    expect(state.cashCents).toBe(dollars('5,600'));
    expect(netWorthBreakdown(state, progressRules(content))).toMatchObject({
      businessesCents: dollars('400'),
      netWorthCents: dollars('6,000'),
    });
    expect(selectRichList(state, content)).toMatchObject({
      rows: expect.arrayContaining([
        expect.objectContaining({
          id: 'mogul_peterfee',
          company: expect.objectContaining({ status: 'owned' }) as unknown,
        }),
        expect.objectContaining({
          id: 'mogul_tusk',
          company: expect.objectContaining({ status: 'ahead' }) as unknown,
        }),
      ]) as unknown,
    });
  });

  it('pays while the app is open and while it is closed, with tax recorded', async () => {
    const session = await buyFirst();
    const perMinute = selectCashFlow(session.game.getSnapshot(), content).grossCents;
    expect(perMinute).toBe(moneyCents(66));
    session.clock.advance(HOUR_MS);
    await session.game.checkpoint();
    const { state } = session.game.getSnapshot();
    expect(state.income.businessEarningsCents).toBe(moneyCents(perMinute * 60n));
    expect(state.tax).toMatchObject({ status: 'active' });
  });

  it('logs the purchase', async () => {
    const { game } = await buyFirst();
    expect(game.getSnapshot().state.activity.lifetime).toMatchObject({
      byKind: { purchase: 1 },
      spentCents: dollars('400'),
    });
  });
});
