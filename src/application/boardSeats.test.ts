import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState, type GameState } from '@/domain/gameState';
import {
  dollars,
  moneyCents,
  quantityMicrounits,
  units,
  type QuantityMicrounits,
} from '@/domain/money';

import { selectBoardSeats, selectBoardStake, selectSeatChange } from './boardSeatView';
import { encodeSave } from './saveFormat';
import { currentState, startTestGameFrom, type TestGame } from './testGame';
import { presetQuantity, selectTradeTicket } from './tradeTicket';

const content = getContent();
const HOUR_MS = 3_600_000;
const TICK_MS = 60_000;
const stock = content.stocks.find(({ id }) => id === 'zapcar')!;
const SHARES = units(String(content.boardSeats.sharesByStock['zapcar']));
const percentOf = (percent: bigint) => quantityMicrounits((SHARES * percent) / 100n);

const holder = (quantity: QuantityMicrounits, cash = '0'): GameState => ({
  ...freshGameState({ saveId: 'board', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
  tradingUnlocked: true,
  cashCents: dollars(cash),
  positions: [
    {
      instrumentId: stock.id,
      quantity,
      remainingBasisCents: dollars('1000'),
      realizedProfitCents: moneyCents(0),
    },
  ],
});
const taxedPools = (session: TestGame) => {
  const { tax } = stateOf(session);
  return 'pools' in tax ? tax.pools : {};
};
const stateOf = ({ game }: TestGame) => game.getSnapshot().state;

async function stayOpen(session: TestGame, ticks: number): Promise<void> {
  if (ticks === 0) return;
  session.clock.advance(TICK_MS);
  await session.game.checkpoint();
  await stayOpen(session, ticks - 1);
}

describe('board seats in a game (STK09)', () => {
  it('has a share count for every stock', () => {
    expect(new Set(Object.keys(content.boardSeats.sharesByStock))).toEqual(
      new Set(content.stocks.map(({ id }) => id)),
    );
  });

  it('pays the salary by the hour, the same open and closed', async () => {
    const start = holder(percentOf(10n));
    const open = await startTestGameFrom(start);
    await stayOpen(open, HOUR_MS / TICK_MS);
    const back = await (await startTestGameFrom(start)).restart({ awayMs: HOUR_MS });
    const { perHourCents } = selectBoardSeats(open.game.getSnapshot(), content);
    expect(perHourCents).toBe(dollars('180'));
    expect(stateOf(open).cashCents).toBe(perHourCents);
    expect(stateOf(back).cashCents).toBe(perHourCents);
    expect(Object.keys(taxedPools(back))).toContain('board');
  });

  it('pays nothing below the first seat', async () => {
    const session = await startTestGameFrom(holder(percentOf(9n)));
    await stayOpen(session, 5);
    expect(stateOf(session).cashCents).toBe(0n);
    expect(selectBoardStake(session.game.getSnapshot(), { stock, content })).toMatchObject({
      stakeBps: 900,
      seat: undefined,
      next: { title: 'Board member', sharesToGo: percentOf(1n) },
    });
  });

  it('keeps the remainder through the save', () => {
    const saved = { ...holder(percentOf(10n)), boardRemainders: { zapcar: 41 } };
    expect(currentState(encodeSave(saved)).boardRemainders).toEqual({ zapcar: 41 });
  });
});

const ticketFor = (session: TestGame, quantity: QuantityMicrounits) =>
  selectTradeTicket(session.game.getSnapshot(), {
    assetId: stock.id,
    side: 'buy',
    order: { status: 'quantity', quantity },
    content,
  });

describe('the share count (STK09)', () => {
  it('cannot be bought past, and the presets stop at it', async () => {
    const session = await startTestGameFrom(holder(percentOf(99n), '100000000'));
    expect(ticketFor(session, quantityMicrounits(percentOf(1n) + 1n))).toMatchObject({
      status: 'invalid',
      error: 'NOT_ENOUGH_SHARES',
    });
    expect(ticketFor(session, percentOf(1n)).status).toBe('ready');
    expect(
      presetQuantity(session.game.getSnapshot(), {
        assetId: stock.id,
        side: 'buy',
        percent: 100,
        content,
      }),
    ).toBe(percentOf(1n));
  });

  it('leaves a larger old holding alone, which can still be sold', async () => {
    const session = await startTestGameFrom(holder(percentOf(300n), '100000'));
    expect(ticketFor(session, units('1'))).toMatchObject({ error: 'NOT_ENOUGH_SHARES' });
    await stayOpen(session, 1);
    expect(stateOf(session).positions[0]?.quantity).toBe(percentOf(300n));
    const sale = selectTradeTicket(session.game.getSnapshot(), {
      assetId: stock.id,
      side: 'sell',
      order: { status: 'quantity', quantity: percentOf(295n) },
      content,
    });
    expect(sale).toMatchObject({ status: 'ready' });
    expect(
      selectSeatChange(session.game.getSnapshot(), {
        assetId: stock.id,
        content,
        quote: (sale as Extract<typeof sale, { status: 'ready' }>).quote,
      }),
    ).toMatchObject({ before: { title: 'President' }, after: undefined });
  });
});
