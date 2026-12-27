import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import { freshGameState } from '@/domain/gameState';
import { dollars, moneyCents, units } from '@/domain/money';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

async function open(initialUrl: string, shares: string) {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'board', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    tradingUnlocked: true,
    cashCents: dollars('1000000'),
    positions: [
      {
        instrumentId: 'zapcar',
        quantity: units(shares),
        remainingBasisCents: dollars('1000'),
        realizedProfitCents: moneyCents(0),
      },
    ],
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
}

describe('board seats (STK09)', () => {
  it('lists the seats held, opened from Markets', async () => {
    await open('/markets', '100000');
    await fireEvent.press(screen.getByRole('button', { name: /^Board seats, 1 seat held/ }));
    expect(screen).toHavePathname('/markets/board');
    expect(screen.getByLabelText('Salaries every market hour, $180.00')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: /^Zapcar Rentals, Board member/ }));
    expect(screen).toHavePathname('/markets/zapcar');
  });

  it('shows the stake and the next seat on the stock page', async () => {
    await open('/markets/zapcar', '250000');
    expect(screen.getByText('Your seat: Board member')).toBeOnTheScreen();
    expect(screen.getByLabelText('Your stake in 1,000,000 shares, 25%')).toBeOnTheScreen();
    expect(screen.getByLabelText('Chair at 50%, $1,170.00/hr')).toBeOnTheScreen();
    expect(screen.getByLabelText(/^250,000 shares to go, About/)).toBeOnTheScreen();
  });

  it('warns that a sale would lose the seat', async () => {
    await open('/markets/zapcar', '100000');
    await fireEvent.press(screen.getByRole('button', { name: /^Sell/ }));
    await fireEvent.changeText(screen.getByLabelText('Shares to sell'), '1000');
    expect(screen.getByLabelText('Board seat, None after this trade')).toBeOnTheScreen();
  });

  it('points at the closest seats when none is held', async () => {
    await open('/markets/board', '0');
    expect(screen.getByText('No seats yet')).toBeOnTheScreen();
    expect(screen.getAllByRole('button', { name: /to 10%$/ })).toHaveLength(3);
  });
});
