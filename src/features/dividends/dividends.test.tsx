import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION, getContent } from '@/content';
import { freshGameState, type GameState } from '@/domain/gameState';
import { dollars, quantityMicrounits } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const SHARE = 1_000_000n;
const HALF_HOUR_MS = 1_800_000;

const [first, second] = getContent().stocks.filter(
  (stock) => stock.dividendCentsPerSharePerHour > 0n,
);

const held = (instrumentId: string, shares: bigint) => ({
  instrumentId,
  quantity: quantityMicrounits(shares * SHARE),
  remainingBasisCents: dollars('1000'),
  realizedProfitCents: dollars('0'),
});

async function open(initialUrl: string, overrides: Partial<GameState> = {}) {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'payers', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    clock: { simulationMs: HALF_HOUR_MS, lastWallCheckpointMs: 0 },
    businesses: [ownedBusiness('vending')],
    ...overrides,
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
}

describe('the Dividends page (STK07)', () => {
  it('ranks payers by income and opens the stock', async () => {
    await open('/markets/dividends', {
      positions: [held(first!.id, 1n), held(second!.id, 100_000n)],
      income: {
        ...freshGameState({ saveId: 'x', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 })
          .income,
        dividendEarningsCents: dollars('75'),
      },
    });
    expect(screen.getByLabelText('Paid so far, $75.00')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^Next payout, .* in 30 market minutes$/)).toBeOnTheScreen();
    const payers = screen.getAllByRole('button', { name: /% of total$/ });
    expect(payers[0]).toHaveAccessibleName(new RegExp(`^${second!.name}, 100,000 shares`));
    expect(payers).toHaveLength(2);
    await fireEvent.press(payers[0]!);
    expect(screen).toHavePathname(`/markets/${second!.id}`);
  });

  it('points at paying stocks when the player holds none', async () => {
    await open('/markets/dividends');
    expect(screen.getByText('No dividends yet')).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: /% an hour$/ })).toHaveLength(3);
  });

  it('opens from Markets', async () => {
    await open('/markets', { positions: [held(first!.id, 100n)] });
    await fireEvent.press(screen.getByRole('button', { name: /^Dividends, Next payout/ }));
    expect(screen).toHavePathname('/markets/dividends');
  });

  it('opens from Profile', async () => {
    await open('/portfolio');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Dividends, Stocks that pay you cash, →' }),
    );
    expect(screen).toHavePathname('/markets/dividends');
  });
});
