import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGameFrom } from '@/application/testGame';
import { CURRENT_ECONOMY_VERSION } from '@/content';
import { freshGameState } from '@/domain/gameState';
import { dollarPrice } from '@/domain/money';
import { NO_PRICE_ALERTS, type PriceAlerts } from '@/domain/priceAlertRules';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

async function open(initialUrl: string, alerts: Partial<PriceAlerts> = {}) {
  const session = await startTestGameFrom(
    {
      ...freshGameState({
        saveId: 'alerts',
        economyVersion: CURRENT_ECONOMY_VERSION,
        wallMs: 1_800_000_000_000,
      }),
      priceAlerts: { ...NO_PRICE_ALERTS, ...alerts },
    },
    {
      notifications: {
        requestPermission: () => Promise.resolve('denied'),
        replaceScheduled: () => Promise.resolve(),
      },
    },
  );
  mockGame = Promise.resolve({ status: 'ready', game: session.game });
  await renderRouter('src/app', { initialUrl });
  return session;
}

describe('price alerts (STK08)', () => {
  it('sets an alert from a stock page and removes it again', async () => {
    const { game } = await open('/markets/prism');
    await fireEvent.press(screen.getByRole('button', { name: 'Set a price alert' }));
    await fireEvent.changeText(screen.getByLabelText('Tell me at this price'), '30');
    expect(screen.getByText('Tells you once when Prism Labs rises to $30.00.')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Set alert' }));
    await fireEvent.press(
      await screen.findByRole('button', {
        name: 'Remove the alert for Prism Labs, At or above $30.00',
      }),
    );
    expect(game.getSnapshot().state.priceAlerts.waiting).toEqual([]);
  });

  it('fills in a price from a preset', async () => {
    await open('/markets/prism');
    await fireEvent.press(screen.getByRole('button', { name: 'Set a price alert' }));
    await fireEvent.press(screen.getByRole('button', { name: '10% below the price now' }));
    expect(screen.getByText('Tells you once when Prism Labs falls to $22.50.')).toBeOnTheScreen();
  });

  it('announces a reached alert and opens the page', async () => {
    await open('/home', {
      reached: [
        {
          assetId: 'prism',
          direction: 'above',
          price: dollarPrice('30'),
          tick: 3,
          standing: 'new',
        },
      ],
    });
    await fireEvent.press(
      screen.getByRole('button', { name: 'Prism Labs rose to $30.00. Open price alerts' }),
    );
    expect(screen).toHavePathname('/markets/alerts');
    expect(screen.getByText('At or above $30.00')).toBeOnTheScreen();
  });

  it('says so when the phone blocks notifications', async () => {
    const { game } = await open('/markets/alerts');
    expect(screen.getByText('No alerts waiting')).toBeOnTheScreen();
    await fireEvent(screen.getByRole('switch', { name: 'Notifications' }), 'valueChange', true);
    expect(await screen.findByText(/^Your phone is blocking notifications/)).toBeOnTheScreen();
    expect(game.getSnapshot().state.priceAlerts.notifications).toBe('off');
  });
});
