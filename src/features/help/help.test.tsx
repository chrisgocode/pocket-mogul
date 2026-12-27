import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OpenedGame } from '@/application/game';
import { startTestGame } from '@/application/testGame';

let mockGame: Promise<OpenedGame>;
jest.mock('@/bootstrap/deviceGame', () => ({ loadDeviceGame: () => mockGame }));

async function open(initialUrl: string) {
  const { game } = await startTestGame();
  mockGame = Promise.resolve({ status: 'ready', game });
  await renderRouter('src/app', { initialUrl });
}

describe('How to play (UX06)', () => {
  it('opens from Profile and shows a topic', async () => {
    await open('/portfolio');
    await fireEvent.press(screen.getByRole('button', { name: 'How to play' }));
    expect(screen).toHavePathname('/help');
    await fireEvent.press(
      screen.getByRole('button', { name: 'Treasury and payout, Where profit goes' }),
    );
    expect(screen).toHavePathname('/help/treasury');
    expect(screen.getByText('Deposit or withdraw at any time.')).toBeOnTheScreen();
  });

  it('opens from Settings', async () => {
    await open('/settings');
    await fireEvent.press(screen.getByRole('button', { name: 'How to play' }));
    expect(screen).toHavePathname('/help');
  });

  it('says so when a topic does not exist', async () => {
    await open('/help/nothing');
    expect(screen.getByText('No such topic')).toBeOnTheScreen();
  });
});
