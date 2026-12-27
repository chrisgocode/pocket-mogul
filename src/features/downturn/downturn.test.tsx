import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import type { Downturn } from '@/domain/downturnRules';
import { freshGameState } from '@/domain/gameState';
import { dollars } from '@/domain/money';
import { ownedBusiness } from '@/domain/testRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

const DAY_MS = 600_000;

const SLUMP: Downturn = {
  status: 'slump',
  startDay: 300,
  endsDay: 313,
  investCents: dollars('200'),
  answer: 'none',
  recoveryDays: 0,
};

async function open(initialUrl: string, downturn: Downturn, cash = '1000') {
  const session = await startTestGameFrom({
    ...freshGameState({ saveId: 'slump', economyVersion: CURRENT_ECONOMY_VERSION, wallMs: 0 }),
    clock: { simulationMs: 301 * DAY_MS, lastWallCheckpointMs: 1_800_000_000_000 },
    cashCents: dollars(cash),
    businesses: [ownedBusiness('vending', { climateBps: 7500 })],
    downturn,
  });
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
  return session;
}

describe('the downturn page (BUS25)', () => {
  it('opens from Earn, which shows the time left', async () => {
    await open('/home', SLUMP);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Downturn, Business profit -25%, 2h left' }),
    );
    expect(screen).toHavePathname('/businesses/downturn');
    expect(screen.getByText('What will you do?')).toBeOnTheScreen();
    expect(
      screen.getByText('Costs nothing · During: profit -25% · After: back to normal'),
    ).toBeOnTheScreen();
  });

  it('invests after a confirmation that states the cost and the effect', async () => {
    const session = await open('/businesses/downturn', SLUMP);
    await fireEvent.press(screen.getByRole('button', { name: 'Invest' }));
    expect(screen.getByText('Profit +25% for 18 days')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Confirm decision' }));
    expect(await screen.findByText(/^You invested/)).toBeOnTheScreen();
    expect(session.game.getSnapshot().state).toMatchObject({
      cashCents: dollars('800'),
      downturn: { status: 'slump', answer: 'invest', recoveryDays: 18 },
    });
  });

  it('keeps the free answers open to a player who cannot pay', async () => {
    await open('/businesses/downturn', SLUMP, '20');
    expect(screen.getByRole('button', { name: 'Invest' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cut costs' })).toBeEnabled();
  });

  it('says business as usual when none is running', async () => {
    await open('/businesses/downturn', { status: 'calm', endedDay: null });
    expect(screen.getByText('Business as usual')).toBeOnTheScreen();
  });
});
